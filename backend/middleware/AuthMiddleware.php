<?php
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Firebase\JWT\ExpiredException;

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../utils/exceptions.php';

/**
 * Authentication: who is calling? Runs BEFORE every protected route (see Flight::group in index.php).
 * No token, a changed token, a token signed with another secret or an expired token -> 401 and
 * the route never runs. On success the user from the token is available as Flight::get('user').
 */
class AuthMiddleware
{
    public function before($params = [])
    {
        $token = $this->read_token();
        if (!$token) {
            throw new UnauthorizedException('Missing authentication token.');
        }

        try {
            $decoded = JWT::decode($token, new Key(Config::JWT_SECRET(), 'HS256'));
        } catch (ExpiredException $e) {
            throw new UnauthorizedException('Your session has expired. Please log in again.');
        } catch (Exception $e) {
            throw new UnauthorizedException('Invalid authentication token.');
        }
        if (!isset($decoded->user)) {
            throw new UnauthorizedException('Invalid authentication token.');
        }

        // Id, e-mail and role of the verified user; routes and services can trust these values
        Flight::set('user', (array) $decoded->user);
    }

    /** Reads "Authorization: Bearer <token>" (Apache sometimes moves the header to REDIRECT_HTTP_AUTHORIZATION). */
    private function read_token()
    {
        $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
        if ($header === '' && function_exists('getallheaders')) {
            foreach (getallheaders() as $name => $value) {
                if (strtolower($name) === 'authorization') {
                    $header = $value;
                }
            }
        }
        if (preg_match('/^Bearer\s+(\S+)$/i', trim($header), $matches)) {
            return $matches[1];
        }
        return null;
    }
}
