# AI Log

## Milestone 1: Setup, static frontend, ERD

### AI tools used and for which parts

- Claude (claude.ai): proposed the gym topic, generated the initial folder structure,
  `.gitignore`, `config.example.php`, the static SPA (router, views, CSS), the draft ERD,
  README draft and AGENTS.md.


### Cases where the AI was wrong or produced poor code

1. Wrong diagnosis of a mobile layout problem
- What was wrong: Claude's own automated check reported horizontal scrolling on the admin pages at mobile width, and Claude "fixed" it by adding `flex-wrap` to the page headers. That was the wrong diagnosis: the real cause was that Claude's test environment could not load the Bootstrap CDN, so `.table-responsive` had no styles.
- How I noticed: Claude reported it itself after its second test run still showed the scroll. I then checked it myself in my browser.
- How I fixed it: Tested with Bootstrap loaded, confirmed the table scrolls inside its container, kept the flex-wrap change.

2. AGENTS.md described things that were not in the project yet
- What was wrong: AGENTS.md listed `firebase/php-jwt` and DataTables in the tech stack, although neither is used in Milestone 1.
- How I noticed: when I re-read AGENTS.md against the actual files.
- How I fixed it: Marked them as "planned (Milestone 4 / later)" in AGENTS.md.


## Milestone 2: Database and DAO layer

### AI tools used and for which parts

- Claude (claude.ai / Claude Code): drafted `database/gym_app.sql` (6 tables, constraints, sample data with bcrypt hashes), the `Config` class, `BaseDao`, the six DAO classes and `test.php`, following the Lab 03 DAO structure; updated README and AGENTS.md.
- Claude could not run MySQL in its environment, so it tested the DAOs against SQLite with a throwaway copy of the schema. The real test on MySQL (XAMPP) is mine.

### Most important prompts

TODO (write your own, 2-3 prompts you actually used, e.g. "build everything for milestone 2 using the Lab 03 DAO document, my M1 project and the requirements PDF").

### Cases where the AI was wrong or produced poor code

TODO: fill in at least 2 real cases after you import the SQL and run `php backend/rest/dao/test.php` on XAMPP. Use what really happened (error message, how you noticed, how you fixed it). Known things already worth checking:
- AGENTS.md from Milestone 1 said methods are `camelCase` and every file needs `strict_types`, which contradicts the course lab code (snake_case). I changed the rules to match the labs.
- Claude's tests ran on SQLite, not MySQL, so SQL syntax differences were not verified until I ran the import myself.


## Milestone 3: Services, REST API and Swagger

### AI tools used and for which parts

- Claude (claude.ai / Claude Code): drafted the exceptions, `Validator`, `Logger`, `BaseService`, the six entity services with their business rules, `ExerciseService` (wger), the FlightPHP routes and the central error handler in `index.php`, the OpenAPI attributes (`public/v1/docs`), `rest/services/test.php`, and the README/AGENTS.md updates. It followed Lab 04, Reading 05 (Presentation Layer) and Reading 06 (OpenAPI and Swagger).
- Claude could not install Composer packages or reach wger.de in its environment. It tested the services on SQLite and the routes with a small stand-in for FlightPHP and a fake wger server. The real run (MySQL, FlightPHP, swagger-php, real wger) is mine.

### Most important prompts

TODO (write your own, 2-3 prompts you actually used, e.g. "add everything for milestone 3 using the Lab 04 and the readings on the presentation layer and Swagger, plus my project from milestones 1 and 2").

### Cases where the AI was wrong or produced poor code

TODO: fill in at least 2 real cases from your own run (error message, how you noticed, how you fixed it). Things worth checking first:
- Claude's first version of `ExerciseService` showed `&amp;` in exercise descriptions (HTML entities were not decoded); it found this in its own test and added `html_entity_decode`.
- The wger response format was written from knowledge of the API, not from a real call. Compare `GET /exercises` with the real wger answer and note any difference.
- Swagger: check that every endpoint appears in Swagger UI and that "Try it out" matches the documented status codes.

## Milestone 4: Authentication, authorization, logging and the connected frontend

### AI tools used and for which parts

- Claude (claude.ai / Claude Code): drafted `AuthService` and `AuthRoutes` (register, login, `/auth/me`), the JWT creation, `AuthMiddleware`, `RoleMiddleware`, `RequestLogMiddleware`, `ErrorMiddleware`, the ownership checks in `BaseService`/`MembershipService`/`BookingService`, `DashboardService`, the role-based route groups in `index.php`, the OpenAPI security scheme and 401/403 documentation, the whole frontend connection (`config.js`, `auth.js`, `rest-client.js`, `utils.js`, 13 page objects and the rewritten views) and the README/AGENTS.md updates. It followed Labs 07 (JWT and middleware), 08 (authorization and ownership), 10 (AJAX) and 11 (frontend MVC); Lab 09 (testing) was read but PHPUnit/Postman were not added.
- Claude could not install FlightPHP, firebase/php-jwt or swagger-php, and could not reach wger.de. It tested the backend with a stand-in for Flight and JWT on SQLite (75 route checks) and the frontend in a headless browser against that stand-in (57 checks, jQuery and Bootstrap real, toastr and Highcharts replaced by stubs). The real run (MySQL, real libraries, Swagger, real wger, real toastr and Highcharts) is mine.

### Most important prompts

TODO (write your own, 2-3 prompts you actually used, e.g. "Saljem ti prethodnih 5 lab dokumenata ako ti budu potrebni za izradu milestona 4. Mozes poceti sa izradom").

### Cases where the AI was wrong or produced poor code

TODO: fill in at least 2 real cases from your own run (error message, how you noticed, how you fixed it). Things worth checking first:
- Dates in the sample data were in the past after M3, so booking a class failed with "already started". Claude moved the dates to December 2026 - January 2027 and you must re-import the SQL.
- Claude's first request-log test showed no lines because the log is written in a shutdown function; it checked this separately and the middleware was correct. Check `logs/info.log` in your own run.
- Claude wrote the frontend for the lab's jQuery pattern but kept your hash router instead of the spapp library; check that every page and every role works in your browser (Live Server needs `API_URL_OVERRIDE`).
- The wger response format is still written from knowledge of the API; compare the Exercises page with the real wger answer.
