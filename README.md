# Barla Gym

Single-page web application for managing a gym: membership plans, trainers, group
classes and class bookings. Built for the IT 2001 Web Programming course
(International Burch University, 2026/2027).

> **Status: Milestone 4.** Static SPA frontend (M1), MySQL schema and DAO layer (M2),
> service layer, REST API with FlightPHP, OpenAPI/Swagger documentation and the external
> wger API (M3), JWT authentication, role-based authorization, request/error middleware,
> logging and the frontend connected to the API (M4). Deployment follows in M5.

## Tech stack

- **Frontend:** HTML, CSS, JavaScript, jQuery (AJAX), Bootstrap 5, Highcharts, toastr (hash-based SPA router)
- **Backend:** PHP 8.2+, FlightPHP, PDO (DAO layer M2, services and routes M3)
- **Database:** MySQL / MariaDB
- **Auth:** JWT (firebase/php-jwt), bcrypt password hashes
- **Docs:** OpenAPI / Swagger (swagger-php, Milestone 3)

## Entities and relationships

| Entity | Description |
|---|---|
| `users` | Registered people (admins and members) |
| `membership_plans` | Basic, Premium, VIP... with price and duration |
| `memberships` | A user's purchased plan with start/end date |
| `trainers` | Gym trainers |
| `classes` | Scheduled group classes taught by a trainer |
| `bookings` | A user's booking for a class |

See the full diagram in [docs/ERD.md](docs/ERD.md).

## Roles and test accounts

| Role | Email | Password |
|---|---|---|
| `admin` | `admin@example.com` | `Admin123!` |
| `member` | `ana@example.com` | `Member123!` |

Other sample members (`nermin@`, `selma@`, `kenan@`, `mia@example.com`) use the same
password `Member123!`. Passwords are stored as bcrypt hashes. New registrations are always members.

### What each role may do

| | admin | member |
|---|---|---|
| Register, log in, own profile (`/auth/*`) | yes | yes |
| View plans, trainers, classes, exercises | yes | yes |
| Add, edit, delete plans, trainers, classes | yes | no (403) |
| Users (all operations) | yes | no (403) |
| Memberships | all, full CRUD | only own; can buy a plan for himself |
| Bookings | all, full CRUD | only own; can book and cancel for himself |
| Dashboard | gym statistics and chart | own membership and bookings |

Without a token every protected route answers 401. The frontend hides buttons a role cannot use, but the API
always checks the token and the role itself.

## External API

**wger Exercise Database** (https://wger.de/api/v2/). The *Exercises* page and the
"Exercise of the day" card on the dashboard show exercises with muscle groups and
equipment. The frontend calls our own backend endpoint, which calls wger with a
timeout and logs failures; if wger is down the app shows a friendly message and
keeps working. The backend endpoint is `GET /exercises?limit=12&offset=0`; the frontend uses it on the
*Exercises* page (with paging) and in the dashboard card.

## Running locally

### Milestone 1 (frontend only)

1. Install XAMPP and start Apache.
2. Put the project in `htdocs/` (e.g. `htdocs/gym-app`).
3. Open `http://localhost/gym-app/frontend/`.

The frontend loads view templates with `fetch`, so it must be opened through
Apache (not by double-clicking `index.html`).

### Milestone 2 (database and DAO layer)

1. Start Apache and MySQL in XAMPP.
2. Import the database: phpMyAdmin → *Import* → choose `database/gym_app.sql` → *Go*
   (or `mysql -u root -p < database/gym_app.sql`). The script creates the `gym_app`
   database and can be re-run at any time to reset the sample data.
3. Create your local config (it is git-ignored, never commit it):
   `cp backend/config/config.example.php backend/config/config.php`
   and set `DB_USER` / `DB_PASSWORD` if they differ from XAMPP defaults (`root` / empty).
4. Test the DAOs: `php backend/rest/dao/test.php`. It runs inside a transaction that is
   rolled back, so the sample data stays intact. Requires MySQL 8.0.16+ / MariaDB 10.2.1+
   (needed for CHECK constraints).

### Milestone 3 (services, REST API and Swagger)

1. Do the Milestone 2 steps first (database imported, `backend/config/config.php` created).
   Enable the `curl` and `pdo_mysql` extensions in `php.ini` if they are not on (XAMPP: on by default).
2. Install the libraries (FlightPHP, swagger-php):
   `cd backend && composer install` (creates the git-ignored `vendor/` folder).
3. Start Apache in XAMPP and open `http://localhost/<project-folder>/backend/` (the `.htaccess` sends every
   request to `index.php`; `mod_rewrite` must be on, which is the XAMPP default).
4. Try it: `GET /trainers`, `GET /classes`, `GET /exercises?limit=3` (see Swagger below).
5. Test the services: `cd backend && php rest/services/test.php`. The script tries to break every
   business rule and deletes what it created, so it can be run repeatedly.

If the wger API needs a key, put it in `backend/config/config.php` (`WGER_API_KEY`).

### Milestone 4 (login, roles and the connected frontend)

1. **Import `database/gym_app.sql` again.** The dates of the sample memberships and classes were moved to
   December 2026 - January 2027 so that booking works; the script drops and recreates the tables.
2. In `backend/config/config.php` set a long random `JWT_SECRET` (at least 32 characters; `config.example.php` explains how).
3. `cd backend && composer install` (now also installs `firebase/php-jwt`).
4. Open the app: `http://localhost/<project-folder>/frontend/` and log in with a test account above.
   The frontend finds the API at `.../backend/` by itself.
   *VS Code Live Server:* it serves only the frontend, so set `API_URL_OVERRIDE` at the top of `frontend/js/config.js`
   to `http://localhost/<project-folder>/backend/`.
5. In Swagger click **Authorize** and paste the token from `POST /auth/login` (without the word Bearer).

**Logs:** `backend/logs/info.log` has one line per request (method, path, status, user, role, time) plus logins,
registrations and wger calls. `backend/logs/error.log` has failed logins, 401/403 answers, wger errors and
unexpected exceptions. Both are git-ignored.

## API documentation

Swagger UI (local): `http://localhost/<project-folder>/backend/public/v1/docs/`
Swagger link on the deployed server: _added in Milestone 5_

### Endpoints

| Resource | Endpoints |
|---|---|
| Users | `GET/POST /users`, `GET/PUT/PATCH/DELETE /users/{id}`, `GET /users/{id}/memberships`, `GET /users/{id}/bookings` |
| Membership plans | `GET/POST /membership-plans`, `GET/PUT/PATCH/DELETE /membership-plans/{id}` |
| Memberships | `GET/POST /memberships`, `GET/PUT/PATCH/DELETE /memberships/{id}` |
| Trainers | `GET/POST /trainers`, `GET/PUT/PATCH/DELETE /trainers/{id}` |
| Classes | `GET/POST /classes`, `GET/PUT/PATCH/DELETE /classes/{id}`, `GET /classes/{id}/bookings` |
| Bookings | `GET/POST /bookings` (filters `?user_id=`, `?class_id=`), `GET/PUT/PATCH/DELETE /bookings/{id}` |
| Exercises (wger) | `GET /exercises?limit=&offset=` |
| Auth | `POST /auth/register`, `POST /auth/login`, `GET/PUT /auth/me` |
| Dashboard | `GET /dashboard` |

Authentication: `POST /auth/register`, `POST /auth/login`, `GET/PUT /auth/me`. Dashboard: `GET /dashboard`.
Every route except `GET /`, register and login needs the header `Authorization: Bearer <token>`.

Every answer is JSON, errors look like `{"status": 404, "error": "message"}`. Status codes: 200, 201, 400 (invalid
data or a broken business rule), 401 (no, invalid or expired token), 403 (role or owner not allowed), 404, 500,
and 503 when the external wger API is not available.

### Business rules (service layer)

- **Users:** unique e-mail (case-insensitive), strong password stored only as a bcrypt hash, the last admin cannot be deleted or demoted.
- **Plans:** unique name, price >= 0, a plan used by memberships cannot be deleted.
- **Memberships:** end date not before start date, no two overlapping active memberships for one user; the end date defaults to start + plan duration.
- **Trainers:** a trainer who still teaches classes cannot be deleted.
- **Classes:** a new class must be in the future, no overlapping classes in one room, capacity cannot drop below the booked places, a class with bookings cannot be deleted.
- **Bookings:** needs an active membership whose plan includes classes, class must not have started and must have a free place, no double booking (a cancelled booking is re-confirmed), status can only change in a sensible order.

## Deployed application

Live link: _added in Milestone 5_

## Project structure

```
gym-app/
├── AGENTS.md
├── README.md
├── docs/            ERD.md, AI_LOG.md
├── database/        gym_app.sql (schema + sample data)
├── backend/
│   ├── index.php    front controller (services, error handler, routes)
│   ├── .htaccess    sends every request to index.php
│   ├── composer.json
│   ├── config/      config.example.php (config.php is git-ignored)
│   ├── logs/        info.log, error.log (git-ignored)
│   ├── middleware/  AuthMiddleware, RoleMiddleware, RequestLogMiddleware, ErrorMiddleware
│   ├── utils/       exceptions.php, Validator.php, Logger.php, Roles.php
│   ├── public/v1/docs/  Swagger UI (index.html, swagger.php, doc_setup.php, paths/)
│   └── rest/
│       ├── routes/      one file per resource (HTTP in, JSON out)
│       ├── services/    BaseService + one service per entity, AuthService, DashboardService, ExerciseService (wger), test.php
│       └── dao/         BaseDao + one DAO per entity, test.php
└── frontend/
    ├── index.html
    ├── css/
    ├── js/          config, auth, rest-client (the only $.ajax), utils, app (router), pages/<view>-page.js
    ├── views/       HTML templates for each SPA page (admin/ for the admin pages)
    └── assets/
```
