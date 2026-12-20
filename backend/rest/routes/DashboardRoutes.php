<?php
// GET /dashboard: statistics for an admin, the own membership and bookings for a member.

Flight::route('GET /dashboard', function () {
    Flight::json(Flight::dashboard_service()->get(Flight::get('user')));
});
