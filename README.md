# XO Supply Chain App

Initial full-stack project structure for a B2B supply chain application.

## Structure

```text
XO/
|-- backend/
|   |-- pom.xml
|   `-- src/
|       |-- main/
|       |   |-- java/com/xo/supplychain/
|       |   |   |-- SupplyChainApplication.java
|       |   |   |-- controller/
|       |   |   |-- service/
|       |   |   `-- repository/
|       |   `-- resources/application.properties
|       `-- test/java/com/xo/supplychain/
`-- frontend/
    |-- package.json
    |-- vite.config.js
    `-- src/
        |-- App.jsx
        |-- main.jsx
        |-- pages/
        `-- styles/
```

## Prerequisites

- Java 17
- Maven 3.9+
- Node.js 20+
- npm 10+

Java 17 is already available in this workspace. Maven and Node.js/npm still need to be installed before you can run the apps.

## Backend Setup

1. Open a terminal in the repo root.
2. Move into the backend folder:

```powershell
cd backend
```

3. Start the Spring Boot app:

```powershell
mvn spring-boot:run
```

4. Test the API:

```powershell
Invoke-RestMethod http://localhost:8080/api/test
```

Expected response:

```text
Backend running
```

## Frontend Setup

1. Open a second terminal in the repo root.
2. Move into the frontend folder:

```powershell
cd frontend
```

3. Install dependencies:

```powershell
npm install
```

4. Start the Vite dev server:

```powershell
npm run dev
```

5. Open the URL shown in the terminal, typically:

```text
http://localhost:5173
```

Expected page text:

```text
Frontend running
```

## Notes

- Backend runs on port `8080`.
- Frontend runs on port `5173` by default via Vite.
- To generate a fresh Vite app from scratch in another workspace, you can use:

```powershell
npm create vite@latest frontend -- --template react
```
