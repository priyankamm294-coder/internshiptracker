# Internship Management and Recommendation System

A React + Spring Boot + MySQL application for student profile management, skills, courses, projects, internship records, recommendations, career development and PDF certificate storage.

## Project structure

- `frontend/` — React 19 + Vite user interface.
- `src/main/java/` — Spring Boot REST API, JPA entities, repositories and services.
- `src/main/resources/application.properties` — database and server configuration (credentials are read from environment variables).
- `database/setup.sql` — creates the MySQL database.

## Prerequisites

- Java 21 or later
- MySQL 8 or later
- Node.js 20.19+ or 22.12+
- Maven 3.9+ (or the Maven installation used by your team)

## 1. Create the database

Run `database/setup.sql` in MySQL Workbench. It creates the `student_tracker` database. Hibernate creates/updates tables from the JPA entities on backend startup.

## 2. Configure the backend database password (PowerShell)

Open PowerShell in the project root and set your own local credentials. Do not put your actual password in source control:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/student_tracker"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "YOUR_MYSQL_PASSWORD"
```

Then start the backend:

```powershell
mvn spring-boot:run
```

The API runs at `http://localhost:8080`.

## 3. Start the frontend

Open a second terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Vite normally serves the application at `http://localhost:5173`.

For a different backend URL, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL` to the backend origin (without `/api`).

## Certificate handling and verification status

PDF upload is limited to 10 MB and checks the PDF file signature before parsing. Apache PDFBox extracts searchable text. A certificate with issuer details or a verification link is stored as `PENDING_REVIEW` until a trusted issuer confirmation process is implemented. A user-entered URL or extracted certificate ID is **not proof of authenticity**. Do not mark a certificate `VERIFIED` merely because a URL exists or a PDF contains an ID.

Official issuer website/API verification remains a separate integration task. Each issuer requires a documented, supported verification endpoint or process; there is no universal certificate-verification API.

## Configuration and security notes

- Database credentials are externalized through `DB_URL`, `DB_USERNAME` and `DB_PASSWORD`.
- The student profile API returns a profile DTO and does not return the stored password hash.
- The profile update endpoint does not accept password changes.
- Registration validates email format and requires at least 8 password characters; passwords are BCrypt-hashed.
- The application currently uses student IDs in API paths and browser local storage. It does not yet implement token-based authentication/authorization. Treat this as a local academic project, not a production deployment with real student data, until server-side authentication, authorization, CSRF/CORS policy and HTTPS deployment are completed.
- Uploaded PDFs are stored under `uploads/certificates/`; this folder is ignored by Git. Back it up separately if needed.

## Verification/build commands

Backend:

```powershell
mvn clean test
```

Frontend:

```powershell
cd frontend
npm ci
npm run build
npm run lint
```

If a build fails, retain the full terminal error output for diagnosis.
