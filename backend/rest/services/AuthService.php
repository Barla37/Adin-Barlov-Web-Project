<?php
use Firebase\JWT\JWT;

require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../utils/exceptions.php';
require_once __DIR__ . '/../../utils/Validator.php';
require_once __DIR__ . '/../../utils/Logger.php';
require_once __DIR__ . '/../../utils/Roles.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/UserService.php';

/**
 * Registration, login and the token. Passwords are only ever checked with password_verify()
 * against the bcrypt hash that password_hash() stored (UserService does the hashing).
 */
class AuthService
{
    private $user_dao;
    private $user_service;

    public function __construct($user_dao = null, $user_service = null)
    {
        $this->user_dao = $user_dao ?? new UserDao();
        $this->user_service = $user_service ?? new UserService();
    }

    /** Registers a new MEMBER and logs him in. Returns {user, token}. */
    public function register($data)
    {
        if (!is_array($data)) {
            throw new ValidationException('The request body must be a JSON object.');
        }
        // A client must never be able to register as an admin by sending "role": "admin"
        $data['role'] = Roles::MEMBER;
        $user = $this->user_service->add($data);          // validates, checks the e-mail, hashes the password
        Logger::info("REGISTER user={$user['id']} role={$user['role']}");
        return ['user' => $user, 'token' => $this->create_token($user)];
    }

    /** Checks e-mail and password and returns {user, token}. */
    public function login($data)
    {
        if (!is_array($data)) {
            throw new ValidationException('The request body must be a JSON object.');
        }
        Validator::required($data, ['email', 'password']);
        $email = strtolower(trim((string) $data['email']));
        $user = $this->user_dao->get_by_email($email);

        // The SAME message for "unknown e-mail" and "wrong password": an attacker learns nothing about which e-mails exist
        if (!$user || !password_verify((string) $data['password'], $user['password_hash'])) {
            Logger::error("LOGIN FAILED email=$email");
            throw new UnauthorizedException('Invalid email or password.');
        }

        unset($user['password_hash']);                   // the hash never leaves the server
        Logger::info("LOGIN user={$user['id']} role={$user['role']}");
        return ['user' => $user, 'token' => $this->create_token($user)];
    }

    /** The profile of the logged-in user. */
    public function get_me($current_user)
    {
        return $this->user_service->get_by_id($current_user['id']);
    }

    /** A member may change only his name, phone and password - never his role or e-mail. */
    public function update_me($data, $current_user)
    {
        if (!is_array($data)) {
            throw new ValidationException('The request body must be a JSON object.');
        }
        $allowed = array_intersect_key($data, array_flip(['first_name', 'last_name', 'phone', 'password']));
        if (empty($allowed)) {
            throw new ValidationException('Nothing to update.');
        }
        return $this->user_service->update($allowed, $current_user['id']);
    }

    /**
     * The token holds only what the server needs to know on every request.
     * It is signed, not encrypted: never put the password or the hash into it.
     */
    private function create_token($user)
    {
        $payload = [
            'user' => [
                'id' => (int) $user['id'],
                'email' => $user['email'],
                'first_name' => $user['first_name'],
                'last_name' => $user['last_name'],
                'role' => $user['role'],
            ],
            'iat' => time(),                                // issued at
            'exp' => time() + Config::JWT_TTL(),            // expires
        ];
        return JWT::encode($payload, Config::JWT_SECRET(), 'HS256');
    }
}
