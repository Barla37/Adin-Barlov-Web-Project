<?php
require_once __DIR__ . '/../utils/exceptions.php';

/**
 * Authorization: is this user's ROLE allowed to call this endpoint? (403 if not)
 * Use it on one route:   ->addMiddleware(new RoleMiddleware([Roles::ADMIN]))
 * AuthMiddleware must run first (the group in index.php guarantees it), so a request
 * without a token gets 401, not 403.
 */
class RoleMiddleware
{
    private $allowed_roles;

    public function __construct($allowed_roles)
    {
        $this->allowed_roles = $allowed_roles;
    }

    public function before($params = [])
    {
        $user = Flight::get('user');
        // Strict comparison: a missing role (null) is never in the list, so the default answer is "no"
        if (!in_array($user['role'] ?? null, $this->allowed_roles, true)) {
            throw new ForbiddenException('You do not have permission to do this.');
        }
    }
}
