# Understand the project

## The request journey

1. You fill in a React form.
2. TypeScript helps check the shape of the data while developing.
3. `api.ts` sends JSON to `/api/applications` using the browser's `fetch` function.
4. During development, Vite forwards the request to Laravel. This keeps the browser on one origin and avoids unnecessary CORS configuration.
5. Laravel validates the data, then Eloquent writes it to MySQL.
6. A resource returns a consistent JSON response. React updates the screen only after the server confirms success.

TypeScript does not validate data at runtime. Laravel validation is still needed.

## Main files

| File | Responsibility |
| --- | --- |
| `frontend/src/types.ts` | Shared frontend application shape and status options. |
| `frontend/src/api.ts` | HTTP requests and useful server/network errors. |
| `frontend/src/App.tsx` | Data loading, statistics, filters, table, and delete confirmation. |
| `frontend/src/ApplicationForm.tsx` | Add/edit dialog, field state, save request, and validation feedback. |
| `frontend/src/App.css` | Responsive layout and visual design. |
| `backend/routes/api.php` | Map URLs and HTTP methods to the controller. |
| `backend/app/Http/Controllers/ApplicationController.php` | List, create, read, update, and delete records. |
| `backend/app/Http/Requests/SaveApplicationRequest.php` | Validate accepted fields; allow only HTTP/HTTPS job links. |
| `backend/app/Models/JobApplication.php` | Database model, assignable fields, statuses, and date conversion. |
| `backend/app/Http/Resources/ApplicationResource.php` | JSON fields and date format returned to the frontend. |
| `backend/database/migrations/2026_11_10_000001_create_job_applications_table.php` | Version-controlled database schema. |
| `compose.yaml` | Connect MySQL, Laravel, and the React development server. |
| `.github/workflows/checks.yml` | Repeat automated checks on GitHub. |

## Why these choices?

- **React:** matches Mohamed's existing training; components split the interface into manageable parts.
- **TypeScript:** catches field/type mistakes before running the app.
- **Laravel:** provides routing, validation, database migrations, and testing without reinventing them.
- **MySQL:** real persistent relational storage and useful SQL practice.
- **Bootstrap:** familiar, accessible form styling; custom CSS handles the layout.
- **No Redux:** component state is enough for this small app.
- **Search in React:** simple and suitable for a personal list. A larger multi-user service should use server filtering and pagination.
- **Native dialogs:** browser modal behavior, keyboard focus handling, and Escape support without another library.
- **Nullable dates:** an opportunity can be saved before applying, so no fake application date is needed.
- **No login yet:** keeps the first milestone finishable. This is a local single-person tool; authentication and ownership checks must come before public deployment.

## API

All responses use JSON. Send `Accept: application/json` and `Content-Type: application/json`.

| Method | URL | Result |
| --- | --- | --- |
| GET | `/api/applications` | List applications in `{ "data": [...] }`. |
| POST | `/api/applications` | Create; return 201 with `{ "data": {...} }`. |
| GET | `/api/applications/{id}` | One application; 404 when missing. |
| PUT | `/api/applications/{id}` | Save a complete validated form. |
| DELETE | `/api/applications/{id}` | Delete; return 204. |

Company, position, and status are required. Optional values can be null. Dates use `YYYY-MM-DD`. Invalid input returns 422 with field errors. Unknown input fields are ignored rather than assigned to the model.

## Practise explaining it

- What problem does this application solve for your job search?
- What is the difference between React state and data saved in MySQL?
- Trace what happens when you click Save.
- Why validate data on the server even when a browser form has required fields?
- What is a migration? What is an API?
- How do you avoid deleting a record accidentally?
- What would need to change before several users could use this online?

Start by reading the form and controller. Change one small feature yourself, run the tests, and explain your change in your own words. Describe this project as built with Codex assistance; keep your independently built Permis-Projekt clearly separate.
