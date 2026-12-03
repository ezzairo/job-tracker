# Nextstep — Job Tracker

A full-stack application for organizing a personal job search. Track opportunities, application statuses, follow-up dates, and notes in one workspace.

**Stack:** React 19 · TypeScript · Vite · Bootstrap 5 · Laravel 12 · MySQL 8.4.

**Author:** Mohamed Ezzairoudy. Built with Codex assistance as a portfolio learning project.

**Status:** working local MVP. Includes a React interface, a Laravel REST API, persistent MySQL storage, automated tests, and a Docker development setup. No public live demo is currently hosted.

![Nextstep dashboard with fictional example applications](docs/dashboard.png)

## What you can do

- Add, edit, and delete job applications (deletion requires confirmation).
- Track five statuses: To apply, Applied, Interview, Offer, Rejected.
- Save company, job title, location, job link, dates, and notes.
- Search company, role, or location; filter by status.
- See counts, the status distribution, and upcoming/overdue follow-ups.
- Click a dashboard card or chart status to open the matching applications.
- Use **Set follow-up** in a row to open the form with its date field focused.
- Reload the page without losing data: applications are stored in MySQL.
- Use a responsive interface with keyboard-accessible native dialogs.

**Version 1 is for one person on a trusted local machine. It has no accounts or authentication. Do not expose the API or development servers to the public internet.** Follow-ups are dates shown in the app, not email notifications. No jobs are scraped and no applications are submitted automatically.

## Run with Docker Desktop (recommended)

Install Git and [Docker Desktop](https://www.docker.com/products/docker-desktop/), then start Docker Desktop. Use Docker Compose v2. You do not need to install PHP, Composer, Node, or MySQL on your computer for this option.

In GitHub Desktop, clone the repository and select `main`, then **Repository → Open in Terminal**. Alternatively:

```sh
git clone https://github.com/ezzairo/job-tracker.git
cd job-tracker
git switch main
```

1. Copy `backend/.env.example` to `backend/.env`. You can do this in your file manager. In PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
```

On macOS/Linux:

```sh
cp backend/.env.example backend/.env
```

2. Run these commands from the repository root, one at a time:

```sh
docker compose build api
docker compose run --rm --no-deps api composer install --no-interaction
docker compose run --rm --no-deps api php artisan key:generate
docker compose run --rm --no-deps frontend npm ci
docker compose up -d
```

The first run downloads images and dependencies. The API waits for MySQL and runs database migrations automatically. Open **http://localhost:5173** in your browser. The API runs at http://localhost:8000; this is not the app interface.

Optional fictional examples:

```sh
docker compose exec api php artisan db:seed
```

Seeding is optional and does not overwrite existing applications. All example company names start with `Demo:`. Running it twice does not add duplicates.

Stop the app with `docker compose down`. Your records remain in the named MySQL volume. Start again with `docker compose up -d`. Avoid `docker compose down -v` unless you intend to delete all database data.

### Troubleshooting

- On Windows, keep the checkout outside OneDrive if installation or requests are slow. If Composer extraction times out, rerun installation with `docker compose run --rm --no-deps -e COMPOSER_PROCESS_TIMEOUT=1800 api composer install --no-interaction`.
- If requests fail after restarting Docker, check that all services are running with `docker compose ps -a`. The first Laravel request can be slower while the application starts.
- A port is occupied: stop the other program using 5173 or 8000 before restarting.
- A container stops: run `docker compose ps` and `docker compose logs api db frontend`.
- Missing application key: repeat the `key:generate` command above.
- After pulling dependency updates, repeat the `composer install` and `npm ci` commands.
- Linux file permissions: run Compose with `LOCAL_UID` and `LOCAL_GID` set to your user/group IDs if they differ from 1000.
- Cloud TLS proxy: the PHP Dockerfile accepts an optional BuildKit secret named `proxy_ca` containing the trusted CA bundle. Do not disable certificate verification. Proxy settings and certificates are specific to your cloud environment and are not stored in this repository.

## Run without Docker

Requirements: Node 24+, PHP 8.2+ (8.4 recommended), Composer 2, and MySQL 8.4. PHP needs mbstring, DOM/XML, PDO MySQL, and SQLite for tests.

1. Create a MySQL database named `job_tracker` and a user with permissions for that database.
2. Copy `backend/.env.example` to `backend/.env` and set your MySQL credentials. Keep `DB_HOST=127.0.0.1` for a local database.
3. In `backend/`, run `composer install`, `php artisan key:generate`, `php artisan migrate`, then `php artisan serve`.
4. In a second terminal, in `frontend/`, run `npm ci`, then `npm run dev`.
5. Open http://localhost:5173. Vite forwards `/api` requests to Laravel on port 8000.

Optional quick demo without MySQL: set `DB_CONNECTION=sqlite` and an absolute path for `DB_DATABASE` in `backend/.env`; create that empty file before migrating. The main Docker setup uses MySQL.

## Checks

```sh
docker compose exec api php artisan test
docker compose exec frontend npm test
docker compose exec frontend npm run build
```

If the containers are not running, use `docker compose run --rm --no-deps` in place of `docker compose exec`.

Backend tests use a separate **in-memory SQLite database**, forced in `phpunit.xml`; they do not erase your MySQL records. Frontend tests cover search/filtering, creating records, server validation errors, delete confirmation, retrying a failed load, dashboard shortcuts, keyboard navigation, and follow-up date editing. Backend tests cover the API lifecycle, validation, optional fields, missing records, and idempotent demo data. GitHub Actions repeats the tests and frontend build.

For a browser test against the running app, install Node 24 on your host, then run from `frontend/`:

```sh
npm ci
npx playwright install chromium
npm run test:e2e
```

The dashboard browser tests use a mocked API to check shortcuts and follow-up editing at desktop and mobile sizes. The application lifecycle test uses the real API and creates a uniquely named fictional application, checks persistence after reload, edits it, tests the mobile layout and Escape key, and deletes that record. Use a development database. If a run fails midway, delete any record starting with `Browser test` manually.

`npm run build` creates `frontend/dist`; it does not start a backend or deploy the application. This repository provides a local development setup, not public production hosting.

## A five-minute demo

1. Add a fictional company and an Ausbildung role with status **To apply**.
2. Edit it to **Applied**, add an application date and a follow-up date.
3. Show how the dashboard counts change.
4. Search for the company, then filter to **Applied**.
5. Reload the page to demonstrate database persistence.
6. Edit the notes, open a saved HTTPS job link, and demonstrate delete confirmation.

Read [the code guide](docs/CODE_GUIDE.md) for the main files, request flow, and interview questions.

## Next steps

Possible later milestones: accounts with user-owned records, German translation, pagination, export, and authenticated hosting. Finish and understand this version before adding them.
