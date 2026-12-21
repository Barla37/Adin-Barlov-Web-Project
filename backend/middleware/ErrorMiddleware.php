<?php
require_once __DIR__ . '/../utils/exceptions.php';
require_once __DIR__ . '/../utils/Logger.php';

/**
 * One place that turns every exception into a JSON answer and writes problems to logs/error.log.
 * - HttpException (400, 401, 403, 404, 503 ...): the message is written for the client, status is kept.
 * - anything else (a bug, the database is down): 500 with a GENERAL message; the details only go to the log.
 */
class ErrorMiddleware
{
    public function handle($e)
    {
        $who = $this->who();

        if ($e instanceof HttpException || $e instanceof InvalidArgumentException) {
            $status = $e instanceof HttpException ? $e->get_status() : 400;
            // 400 is the client's typing mistake and 404 is noise; 401, 403 and 5xx are worth a log line
            if ($status === 401 || $status === 403 || $status >= 500) {
                Logger::error("$status $who " . $this->route() . ": " . $e->getMessage());
            }
            $this->answer($status, $e->getMessage());
            return;
        }

        Logger::error("500 $who " . $this->route() . ": " . get_class($e) . ': ' . $e->getMessage()
            . ' in ' . basename($e->getFile()) . ':' . $e->getLine());
        $this->answer(500, 'Something went wrong on the server');
    }

    /** A URL that matches no route. */
    public function not_found()
    {
        Logger::error("404 " . $this->who() . " " . $this->route() . ": route not found");
        $this->answer(404, 'Route not found');
    }

    private function answer($status, $message)
    {
        Flight::json(['status' => $status, 'error' => $message], $status);
    }

    private function who()
    {
        $user = Flight::get('user');
        return $user ? "user={$user['id']} role={$user['role']}" : 'user=- role=-';
    }

    private function route()
    {
        $request = Flight::request();
        return $request->method . ' ' . strtok($request->url, '?');
    }
}
