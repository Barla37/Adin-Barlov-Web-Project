<?php
// Class routes. Every logged-in user may READ; only ADMINS may create, change or delete.
// A route reads the input, calls ONE service method and answers with JSON.

Flight::route('GET /classes', function () {
    Flight::json(Flight::class_service()->get_all());
});

Flight::route('GET /classes/@id:[0-9]+', function ($id) {
    Flight::json(Flight::class_service()->get_by_id((int) $id));
});

Flight::route('POST /classes', function () {
    Flight::json(Flight::class_service()->add(Flight::request()->data->getData()), 201);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('PUT|PATCH /classes/@id:[0-9]+', function ($id) {
    Flight::json(Flight::class_service()->update(Flight::request()->data->getData(), (int) $id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /classes/@id:[0-9]+', function ($id) {
    Flight::class_service()->delete((int) $id);
    Flight::json(['message' => 'Class deleted']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

// Attendee list of one class (names and e-mails of members): admins only
Flight::route('GET /classes/@id:[0-9]+/bookings', function ($id) {
    Flight::json(Flight::booking_service()->get_by_class((int) $id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));
