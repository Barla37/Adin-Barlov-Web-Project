<?php
require_once __DIR__ . '/../utils/Logger.php';

/**
 * Writes one line per request to logs/info.log:
 *     [2026-12-20 10:15:04] INFO GET /classes 200 user=2 role=member 14ms
 * The status and the user are only known at the very end of the request, so the line
 * is written by write(), which PHP calls when the script finishes (shutdown function).
 * Passwords, tokens and request bodies are never logged.
 */
class RequestLogMiddleware
{
    private $started;

    public function before($params = [])
    {
        $this->started = microtime(true);
        register_shutdown_function([$this, 'write']);
    }

    public function write()
    {
        $request = Flight::request();
        if ($request->method === 'OPTIONS') {
            return;                                     // CORS preflight is not worth a line
        }
        $user = Flight::get('user');
        $who = $user ? "user={$user['id']} role={$user['role']}" : 'user=- role=-';
        $ms = (int) ((microtime(true) - $this->started) * 1000);
        $status = http_response_code() ?: 200;
        Logger::info("{$request->method} " . strtok($request->url, '?') . " $status $who {$ms}ms");
    }
}
