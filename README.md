# Service Request Management System

A full-stack application for managing service requests, with a React frontend and an Express API backed by MongoDB. The repository includes authentication pages and dashboard components, plus API routes for requests, replies, departments, staff, users, statuses, and notifications.

## Features

- Register and sign in through the frontend authentication pages.
- Manage service requests and their replies.
- Organize request types, departments, staff assignments, and status.
- Serve request and notification data through the Express API.

## Tech stack

- **Frontend:** React, Vite, React Router, Axios
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Authentication:** JSON Web Tokens, bcrypt

## Run locally

### Backend

From the repository root, create a .env file with your MongoDB connection string:

```dotenv
MONGO_URL=your-mongodb-connection-string
```

Then install dependencies and start the API:

```bash
cd Back-End
npm install
npm run dev
```

The API uses port 5000 by default.

### Frontend

In a second terminal:

```bash
cd Front-End
npm install
npm run dev
```

## Live demo

[Open the SRMS app](https://service-request-management-systemve-gules.vercel.app/login)

## Repository

[AryanSankaliya/Service-Request-Management-System](https://github.com/AryanSankaliya/Service-Request-Management-System)
