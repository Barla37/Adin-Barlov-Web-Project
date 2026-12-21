# AGENTS.md

Context and rules for AI coding assistants working in this repository.

## Project description

Barla Gym: a single-page web application for managing a gym (membership plans,
trainers, group classes, bookings). University project for IT 2001 Web Programming
(IBU). Individual work; the author must be able to explain every line of code.

## Technology stack

- Backend: PHP 8.2+, FlightPHP, PDO, MySQL/MariaDB, firebase/php-jwt, swagger-php (zircote/swagger-php)
- Frontend: plain HTML, CSS, JavaScript (no frameworks), jQuery (AJAX and DOM), Bootstrap 5, Highcharts, toastr
- API documentation: OpenAPI (Swagger UI)
- Local environment: XAMPP

## Architecture rules

1. **No mixing of frontend and backend code.** Backend is pure PHP (JSON only, no HTML).
   Frontend is only HTML/CSS/JS.
2. **Three layers in the backend:** `routes` → `services` → `dao`.
   - Routes: HTTP in, JSON out. No SQL, no business rules.
   - Services: business logic and validation. The only layer that calls DAOs.
   - DAOs: PDO with prepared statements only. No business rules, no `Flight::json`.
3. All DAOs extend `BaseDao` (`backend/rest/dao/BaseDao.php`), which provides `get_all`, `get_by_id`, `add`, `update`, `delete` and transactions. Entity DAOs add only their own queries. Each DAO passes its table name and a whitelist of writable columns to the `BaseDao` constructor.
4. Middleware (auth, role check, request logging, error handling) lives in `backend/middleware/`, is registered in
   FlightPHP and reused, never copied into routes.
5. Frontend is a SPA with a hash router; templates live in `frontend/views/` and are pure HTML. Each view has a page
   object in `frontend/js/pages/`. Only `js/rest-client.js` calls `$.ajax`.
6. Secrets (DB credentials, JWT secret, API keys) live in `backend/config/config.php`,
   which is git-ignored. Only `config.example.php` is committed.
7. Logs: `backend/logs/info.log` and `backend/logs/error.log`. Errors returned to the
   client never include stack traces, SQL or file paths.
8. Return correct HTTP status codes: 200, 201, 400, 401, 403, 404, 500.

## Service, route and API rules (Milestone 3)

- Services extend `BaseService` (`backend/rest/services/BaseService.php`) and receive their DAOs in the constructor (`$dao ?? new XxxDao()`), so tests can pass fake DAOs. Only services call DAOs.
- A broken rule is signalled with an exception from `backend/utils/exceptions.php`, never by returning false: `ValidationException` (400), `NotFoundException` (404), `UnauthorizedException` (401), `ForbiddenException` (403), `ExternalServiceException` (503). Reuse `Validator` for input checks.
- Rules that the client must not control (booking status, hashes, capacities) are set by the service and never taken from the request.
- A route does three things: read the input, call ONE service method, answer with `Flight::json($data, $status)`. No SQL, no `try/catch`, no business rules. Errors are turned into JSON once, in `Flight::map('error', ...)` in `index.php`; unexpected errors are logged and answered with a general 500 message.
- Routes: plural kebab-case nouns, `@id:[0-9]+` for ids, `201` after POST, `PUT` and `PATCH` both update. No verbs in URLs.
- The external API (wger) is called only from `ExerciseService`: with a timeout, failures logged to `backend/logs/error.log`, answered with 503. API keys are never logged or sent to the client.
- Every route has a matching method with `#[OA\...]` attributes in `backend/public/v1/docs/paths/`. Change the route and its documentation in the same commit; list every status code the route can return. Use `{id}` (not `@id`) in OpenAPI paths.

## Authentication, authorization and logging rules (Milestone 4)

- Login (`POST /auth/login`) checks the password with `password_verify` and returns a JWT (HS256, `firebase/php-jwt`, secret and lifetime from `Config`). The payload holds only `user {id, email, first_name, last_name, role}`, `iat`, `exp`; never a password or hash. Unknown e-mail and wrong password give the SAME 401 message.
- Registration (`POST /auth/register`) always creates a `member`; a role sent by the client is ignored.
- `AuthMiddleware` (401: no, invalid or expired token) runs first and puts the user into `Flight::set('user', ...)`. `RoleMiddleware([Roles::ADMIN])` (403) runs after it. Everything except `GET /`, `POST /auth/register` and `POST /auth/login` is inside the protected group in `index.php`. Deny by default: a new route is protected unless it is deliberately made public.
- Identity comes from the token, never from the request body or the URL: a member's `user_id` is overwritten from the token (mass assignment). Ownership (own memberships/bookings) is checked in the service with `check_owner()`: load first (404), then compare (403). The same URL can return different data for different roles.
- `RequestLogMiddleware` writes one line per request to `logs/info.log` (method, path, status, user, role, time). `ErrorMiddleware` is the central error handler: 401/403/5xx are written to `logs/error.log`, the client gets `{"status": N, "error": "..."}` and never details of a 500. Logins, registrations, failed logins and wger calls are logged by their services. Never log passwords, tokens or the JWT secret.
- Frontend: `Auth` keeps the token in `localStorage`; `RestClient` sends `Authorization: Bearer <token>` with every call, on 401 clears the token and opens the login page, on 403 shows a message. The UI hides what a role may not use (`.admin-only`, `.member-only` via a class on `<body>`), but this is only for looks: the backend checks everything.
- Views contain no `<script>`, `onclick` or static data. Everything coming from the API is escaped with `Utils.esc` before it goes into HTML.

## Database rules

- Schema and sample data live in `database/gym_app.sql` (re-runnable: drops and recreates tables). Any schema change must be made in that file and mirrored in `docs/ERD.md`.
- Enforce integrity in the database: PKs, FKs (`ON DELETE` chosen deliberately), UNIQUE and CHECK constraints.
- Table names in DAO queries are fixed strings in code, never user input. Values always go through placeholders. `LIMIT` values are cast to `(int)`.
- DB config is read through the `Config` class (`backend/config/config.php`, git-ignored). Values may be overridden by environment variables.

## Folder structure

```
backend/config  backend/logs  backend/middleware  backend/utils  backend/rest/{routes,services,dao}
frontend/{css,js,js/pages,views,views/admin,assets}
database/  docs/
```

## Naming conventions

- PHP classes: `PascalCase` (`BookingService`, `BookingDao`, `BookingRoutes`); files match class names.
- PHP methods/variables: `snake_case` (`get_by_email`, `$user_id`), as in the course labs. Constants and `Config` getters follow the lab style (`Config::DB_HOST()`).
- DB tables: plural `snake_case` (`membership_plans`); columns `snake_case`; PK `id`; FK `<entity>_id`.
- API routes: plural nouns, lowercase (`GET /bookings`, `GET /bookings/@id`).
- Frontend files: `kebab-case` (`my-bookings.html`, `my-bookings-page.js`); JS functions `camelCase`; page objects `PascalCase` (`MyBookingsPage`).
- Git: one branch per milestone (`milestone1` ... `milestone5`); never merge a milestone branch into `main` yourself.

## Rules the AI must follow

- Do not add features, libraries or files that were not asked for.
- Use prepared statements for all SQL. Never concatenate user input into queries.
- Hash passwords with `password_hash`; never log passwords or tokens.
- Do not commit secrets or edit `config.php`.
- Keep code simple and commented where non-obvious; the author must understand it.
- Update `docs/AI_LOG.md` whenever AI is used for a milestone.
