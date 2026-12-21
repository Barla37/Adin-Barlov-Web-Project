<?php
/**
 * The roles of Barla Gym. They must match the ENUM of the column users.role.
 * Always compare with these constants, never with a typed string ('admn' would fail silently).
 */
class Roles
{
    const ADMIN = 'admin';
    const MEMBER = 'member';

    public static function all()
    {
        return [self::ADMIN, self::MEMBER];
    }
}
