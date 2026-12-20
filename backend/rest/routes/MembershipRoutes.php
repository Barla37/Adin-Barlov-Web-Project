<?php
// Membership routes.
// - GET /memberships: an admin gets all, a member only his own (same URL, different data)
// - POST /memberships: a member buys a plan for HIMSELF (user_id comes from the token); an admin may assign to anybody
// - PUT and DELETE: admins only

Flight::route('GET /memberships', function () {
    Flight::json(Flight::membership_service()->get_for_user(Flight::get('user')));
});

Flight::route('GET /memberships/@id:[0-9]+', function ($id) {
    Flight::json(Flight::membership_service()->get_one((int) $id, Flight::get('user')));
});

Flight::route('POST /memberships', function () {
    Flight::json(Flight::membership_service()->add(Flight::request()->data->getData(), Flight::get('user')), 201);
});

Flight::route('PUT|PATCH /memberships/@id:[0-9]+', function ($id) {
    Flight::json(Flight::membership_service()->update(Flight::request()->data->getData(), (int) $id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /memberships/@id:[0-9]+', function ($id) {
    Flight::membership_service()->delete((int) $id);
    Flight::json(['message' => 'Membership deleted']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));
