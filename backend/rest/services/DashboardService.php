<?php
require_once __DIR__ . '/../../utils/Roles.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/../dao/MembershipDao.php';
require_once __DIR__ . '/../dao/MembershipPlanDao.php';
require_once __DIR__ . '/../dao/ClassDao.php';
require_once __DIR__ . '/../dao/BookingDao.php';

/**
 * Data for the dashboard. The same URL gives different data depending on the role:
 * an admin gets gym-wide statistics, a member gets his own membership and bookings.
 */
class DashboardService
{
    private $user_dao;
    private $membership_dao;
    private $plan_dao;
    private $class_dao;
    private $booking_dao;

    public function __construct()
    {
        $this->user_dao = new UserDao();
        $this->membership_dao = new MembershipDao();
        $this->plan_dao = new MembershipPlanDao();
        $this->class_dao = new ClassDao();
        $this->booking_dao = new BookingDao();
    }

    public function get($current_user)
    {
        return $current_user['role'] === Roles::ADMIN
            ? $this->for_admin()
            : $this->for_member($current_user);
    }

    private function for_admin()
    {
        $now = date('Y-m-d H:i:s');
        $classes = $this->class_dao->get_all_with_details();
        $upcoming = array_values(array_filter($classes, fn($c) => $c['starts_at'] >= $now));

        $active = 0;
        foreach ($this->membership_dao->get_all() as $m) {
            if ($m['status'] === 'active') {
                $active++;
            }
        }
        $confirmed = 0;
        foreach ($this->booking_dao->get_all() as $b) {
            if ($b['status'] === 'confirmed') {
                $confirmed++;
            }
        }

        // The classes with most booked places first (top 5 of the upcoming ones)
        usort($upcoming, fn($a, $b) => (int) $b['booked'] <=> (int) $a['booked']);

        return [
            'role' => Roles::ADMIN,
            'stats' => [
                'members' => count($this->user_dao->get_by_role(Roles::MEMBER)),
                'active_memberships' => $active,
                'upcoming_classes' => count($upcoming),
                'confirmed_bookings' => $confirmed,
            ],
            'plans' => $this->plan_dao->get_with_active_member_count(),
            'popular_classes' => array_slice($upcoming, 0, 5),
        ];
    }

    private function for_member($current_user)
    {
        $now = date('Y-m-d H:i:s');
        $bookings = $this->booking_dao->get_by_user($current_user['id']);
        $upcoming = array_values(array_filter($bookings, fn($b) => $b['status'] === 'confirmed' && $b['starts_at'] >= $now));
        usort($upcoming, fn($a, $b) => strcmp($a['starts_at'], $b['starts_at']));
        $attended = count(array_filter($bookings, fn($b) => $b['status'] === 'attended'));

        $membership = $this->membership_dao->get_active_by_user($current_user['id']);
        if ($membership && $membership['end_date'] < date('Y-m-d')) {
            $membership = null;                                    // ended but not yet marked as expired
        }

        $next_classes = array_slice($this->class_dao->get_upcoming($now), 0, 3);

        return [
            'role' => Roles::MEMBER,
            'membership' => $membership,
            'attended_count' => $attended,
            'upcoming_bookings' => array_slice($upcoming, 0, 5),
            'next_classes' => $next_classes,
        ];
    }
}
