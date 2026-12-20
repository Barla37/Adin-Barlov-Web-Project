<?php
// Booking routes. Members work with their OWN bookings; admins with all of them.
// The user always comes from the token (Flight::get('user')) and is passed to the service,
// which checks the ownership (403 for a booking of somebody else).

// GET /bookings                 admin: all bookings; member: only his own (a ?user_id= from a member is ignored)
// GET /bookings?user_id=2       admin only: bookings of one user
// GET /bookings?class_id=6      admin only: bookings of one class
Flight::route('GET /bookings', function () {
    $query = Flight::request()->query;
    Flight::json(Flight::booking_service()->get_for_user(
        Flight::get('user'),
        isset($query['user_id']) ? (int) $query['user_id'] : null,
        isset($query['class_id']) ? (int) $query['class_id'] : null
    ));
});

Flight::route('GET /bookings/@id:[0-9]+', function ($id) {
    Flight::json(Flight::booking_service()->get_one((int) $id, Flight::get('user')));
});

// A member books for himself (user_id of the request is overwritten); an admin may book for anybody
Flight::route('POST /bookings', function () {
    Flight::json(Flight::booking_service()->add(Flight::request()->data->getData(), Flight::get('user')), 201);
});

// Change the status (cancel, attended): the owner or an admin
Flight::route('PUT|PATCH /bookings/@id:[0-9]+', function ($id) {
    Flight::json(Flight::booking_service()->update(Flight::request()->data->getData(), (int) $id, Flight::get('user')));
});

Flight::route('DELETE /bookings/@id:[0-9]+', function ($id) {
    Flight::booking_service()->delete((int) $id);
    Flight::json(['message' => 'Booking deleted']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));
