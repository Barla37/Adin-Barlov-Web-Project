<?php
// Membership plan routes. Every logged-in user may READ; only ADMINS may create, change or delete.
// A route reads the input, calls ONE service method and answers with JSON.

Flight::route('GET /membership-plans', function () {
    Flight::json(Flight::membership_plan_service()->get_all());
});

Flight::route('GET /membership-plans/@id:[0-9]+', function ($id) {
    Flight::json(Flight::membership_plan_service()->get_by_id((int) $id));
});

Flight::route('POST /membership-plans', function () {
    Flight::json(Flight::membership_plan_service()->add(Flight::request()->data->getData()), 201);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('PUT|PATCH /membership-plans/@id:[0-9]+', function ($id) {
    Flight::json(Flight::membership_plan_service()->update(Flight::request()->data->getData(), (int) $id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /membership-plans/@id:[0-9]+', function ($id) {
    Flight::membership_plan_service()->delete((int) $id);
    Flight::json(['message' => 'Membership plan deleted']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

