<?php
use OpenApi\Attributes as OA;

/*
 * OpenAPI documentation of rest/routes/AuthRoutes.php (one empty method per endpoint).
 * register and login are public: security: [] removes the lock from them.
 */
class AuthPaths
{
    #[OA\Post(
        path: '/auth/register',
        tags: ['auth'],
        security: [],
        summary: 'Register a new member and log in (the role is always member)',
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/Register')),
        responses: [
            new OA\Response(response: 201, description: 'Registered: the user and a JWT token', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Invalid data or the e-mail is already registered', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function postRegister() {}

    #[OA\Post(
        path: '/auth/login',
        tags: ['auth'],
        security: [],
        summary: 'Log in; the token goes into Authorize (without the word Bearer)',
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/Login')),
        responses: [
            new OA\Response(response: 200, description: 'The user and a JWT token', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'E-mail or password missing', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Invalid email or password', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function postLogin() {}

    #[OA\Get(
        path: '/auth/me',
        tags: ['auth'],
        summary: 'The profile of the logged-in user',
        responses: [
            new OA\Response(response: 200, description: 'The user', content: new OA\JsonContent(ref: '#/components/schemas/User')),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function getMe() {}

    #[OA\Put(
        path: '/auth/me',
        tags: ['auth'],
        summary: 'Change own name, phone or password (role and e-mail cannot be changed here)',
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/ProfileInput')),
        responses: [
            new OA\Response(response: 200, description: 'The updated user', content: new OA\JsonContent(ref: '#/components/schemas/User')),
            new OA\Response(response: 400, description: 'Invalid data', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function putMe() {}
}
