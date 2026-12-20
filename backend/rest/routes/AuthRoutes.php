<?php
// Authentication routes.
// /auth/register and /auth/login are PUBLIC (a user who is not logged in has no token yet).
// /auth/me needs the token: AuthMiddleware is added to each of these two routes.
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';

Flight::route('POST /auth/register', function () {
    Flight::json(Flight::auth_service()->register(Flight::request()->data->getData()), 201);
});

Flight::route('POST /auth/login', function () {
    Flight::json(Flight::auth_service()->login(Flight::request()->data->getData()));
});

Flight::route('GET /auth/me', function () {
    Flight::json(Flight::auth_service()->get_me(Flight::get('user')));
})->addMiddleware(new AuthMiddleware());

Flight::route('PUT /auth/me', function () {
    Flight::json(Flight::auth_service()->update_me(Flight::request()->data->getData(), Flight::get('user')));
})->addMiddleware(new AuthMiddleware());
