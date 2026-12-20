<?php
/**
 * Front controller: every request enters here (see .htaccess), FlightPHP finds the matching route.
 * What is public and what is protected is decided in this file.
 */
require __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/utils/exceptions.php';
require_once __DIR__ . '/utils/Logger.php';
require_once __DIR__ . '/utils/Roles.php';
require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';
require_once __DIR__ . '/middleware/ErrorMiddleware.php';
require_once __DIR__ . '/middleware/RequestLogMiddleware.php';

// ---- Services (one shared instance each, used as Flight::user_service() ...) ----
foreach (['User', 'Auth', 'MembershipPlan', 'Membership', 'Trainer', 'Class', 'Booking', 'Exercise', 'Dashboard'] as $name) {
    require_once __DIR__ . "/rest/services/{$name}Service.php";
}
Flight::register('user_service', 'UserService');
Flight::register('auth_service', 'AuthService');
Flight::register('membership_plan_service', 'MembershipPlanService');
Flight::register('membership_service', 'MembershipService');
Flight::register('trainer_service', 'TrainerService');
Flight::register('class_service', 'ClassService');
Flight::register('booking_service', 'BookingService');
Flight::register('exercise_service', 'ExerciseService');
Flight::register('dashboard_service', 'DashboardService');

// ---- Middleware that runs for EVERY request ----
// CORS: lets the frontend (another port, e.g. VS Code Live Server) call this API
Flight::before('start', function () {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
});
Flight::route('OPTIONS *', function () {
    Flight::halt(204);
});

// Every request is written to logs/info.log
$request_logger = new RequestLogMiddleware();
Flight::before('start', function () use ($request_logger) {
    $request_logger->before();
});

// Every exception becomes JSON (and problems go to logs/error.log); an unknown URL is a JSON 404
$error_handler = new ErrorMiddleware();
Flight::map('error', [$error_handler, 'handle']);
Flight::map('notFound', [$error_handler, 'not_found']);

// ---- Public routes: no token needed ----
Flight::route('GET /', function () {
    Flight::json(['name' => 'Barla Gym API', 'version' => '1.0', 'docs' => 'public/v1/docs/']);
});
require_once __DIR__ . '/rest/routes/AuthRoutes.php';          // register + login (and /auth/me, which adds the middleware itself)

// ---- Protected routes: AuthMiddleware runs before EVERY route in this group (401 without a valid token) ----
// The role checks (403) are added to single routes inside the route files: ->addMiddleware(new RoleMiddleware([...]))
Flight::group('', function () {
    foreach (['User', 'MembershipPlan', 'Membership', 'Trainer', 'Class', 'Booking', 'Exercise', 'Dashboard'] as $name) {
        require_once __DIR__ . "/rest/routes/{$name}Routes.php";
    }
}, [new AuthMiddleware()]);

Flight::start();
