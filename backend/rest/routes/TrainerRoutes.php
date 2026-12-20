<?php
// Trainer routes. Every logged-in user may READ; only ADMINS may create, change or delete.
// A route reads the input, calls ONE service method and answers with JSON.

Flight::route('GET /trainers', function () {
    Flight::json(Flight::trainer_service()->get_all());
});

Flight::route('GET /trainers/@id:[0-9]+', function ($id) {
    Flight::json(Flight::trainer_service()->get_by_id((int) $id));
});

Flight::route('POST /trainers', function () {
    Flight::json(Flight::trainer_service()->add(Flight::request()->data->getData()), 201);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('PUT|PATCH /trainers/@id:[0-9]+', function ($id) {
    Flight::json(Flight::trainer_service()->update(Flight::request()->data->getData(), (int) $id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /trainers/@id:[0-9]+', function ($id) {
    Flight::trainer_service()->delete((int) $id);
    Flight::json(['message' => 'Trainer deleted']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

