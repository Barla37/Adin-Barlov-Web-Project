<?php
// User routes. Managing users is for ADMINS ONLY: every route has RoleMiddleware([Roles::ADMIN]).
// (A member edits his own profile through PUT /auth/me.)
// A route reads the input, calls ONE service method and answers with JSON.

Flight::route('GET /users', function () {
    Flight::json(Flight::user_service()->get_all());
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('GET /users/@id:[0-9]+', function ($id) {
    Flight::json(Flight::user_service()->get_by_id((int) $id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('POST /users', function () {
    Flight::json(Flight::user_service()->add(Flight::request()->data->getData()), 201);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('PUT|PATCH /users/@id:[0-9]+', function ($id) {
    Flight::json(Flight::user_service()->update(Flight::request()->data->getData(), (int) $id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /users/@id:[0-9]+', function ($id) {
    Flight::user_service()->delete((int) $id, Flight::get('user'));
    Flight::json(['message' => 'User deleted']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

// Memberships and bookings of one user: an admin may ask for any user, a member only for himself (ownership check in the service)
Flight::route('GET /users/@id:[0-9]+/memberships', function ($id) {
    Flight::json(Flight::membership_service()->get_by_user((int) $id, Flight::get('user')));
});

Flight::route('GET /users/@id:[0-9]+/bookings', function ($id) {
    Flight::json(Flight::booking_service()->get_by_user((int) $id, Flight::get('user')));
});
