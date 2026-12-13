# HireLoop — Modern Job Portal & Recruitment Platform

<p align="center">
  <strong>Connecting Talent with Opportunity.</strong>
</p>

<p align="center">
  A modern full-stack job portal designed to connect job seekers with recruiters through a seamless recruitment experience.
</p>

<p align="center">
  <a href="https://hireloop-client-ruby.vercel.app/"><strong>🌐 Live Demo</strong></a> •
  <a href="https://hireloop-sarver-six.vercel.app/"><strong>⚙️ API Base URL</strong></a> •
  <a href="https://github.com/riaduldev/hireloop-client"><strong>📂 Repository</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-blue?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-Framework-000000?logo=express" alt="Express.js" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" alt="MongoDB" />
</p>

---

## 📌 Overview

**HireLoop** is a full-stack job portal and recruitment platform that simplifies the hiring process by connecting job seekers with recruiters.

The platform provides dedicated dashboards for different user roles, allowing job seekers to discover opportunities and manage applications while recruiters can publish job listings and manage candidates.

HireLoop aims to make recruitment more accessible, organized, and efficient.

## 🔑 Demo Login Credentials

Want to test the platform without creating a new account? Use the following demo accounts to explore the **Job Seeker**, **Recruiter**, and **Admin** dashboards on the [Live Website](https://hireloop-client-ruby.vercel.app/):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Job Seeker** | `seeker@hireloop.com` | `Seeker@123` |
| **Recruiter** | `recruiter@hireloop.com` | `Recruiter@123` |
| **Admin** | `admin@hireloop.com` | `Admin@123` |

## ✨ Key Features

### 👨‍💻 Job Seeker

- Browse available job opportunities.
- Search jobs by keywords.
- Filter jobs by category, location, and job type.
- Sort jobs by recent postings and salary.
- View detailed job information.
- Apply for available jobs.
- Save and manage bookmarked jobs.
- Track job application statuses.
- Access a personalized dashboard.
- Authentication with email and Google.

### 🏢 Recruiter

- Dedicated recruiter dashboard.
- Create and publish job listings.
- Manage posted jobs.
- View job applications.
- Review candidate applications.
- Update application statuses.
- Manage company information through the company profile interface.

### 🛡️ Admin

- Dedicated admin dashboard.
- Manage platform users.
- Manage user roles.
- Administrative access control.

*Note: Admin capabilities should be documented as fully available only after verifying their backend implementation.*

## 🛠️ Technology Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React
- Better Auth
- Next Themes

### Backend

- Node.js
- Express.js
- MongoDB
- MongoDB Node.js Driver

### Authentication & Security

- Better Auth
- Email & Password Authentication
- Google OAuth
- Role-Based Access Control
- Protected API Routes
- Custom Authentication Middleware

### Development Tools

- Git
- GitHub
- VS Code
- npm
- Vercel

## 🏗️ Project Architecture

HireLoop follows a client-server architecture.

```text
              USER
               |
               |
        NEXT.JS FRONTEND
         (React + TS)
               |
               |
          HTTP REQUEST
               |
               |
       EXPRESS.JS SERVER
               |
       AUTHENTICATION
        & AUTHORIZATION
               |
               |
           MONGODB
               |
               |
          API RESPONSE
               |
               |
        NEXT.JS FRONTEND
               |
               |
          USER INTERFACE
```

The frontend communicates with the Express backend through REST APIs. The backend handles application logic, authentication checks, authorization, and database operations.

## 👥 User Roles

| Feature | Job Seeker | Recruiter | Admin |
|---|:---:|:---:|:---:|
| Browse Jobs | ✅ | ✅ | ✅ |
| View Job Details | ✅ | ✅ | ✅ |
| Apply for Jobs | ✅ | ❌ | ❌ |
| Save Jobs | ✅ | ❌ | ❌ |
| Post Jobs | ❌ | ✅ | ❌ |
| Manage Jobs | ❌ | ✅ | ❌ |
| Manage Applications | ❌ | ✅ | ❌ |
| Manage Users | ❌ | ❌ | ✅ |

## 📸 Screenshots

### Homepage

![HireLoop Homepage](./public/screenshots/homepage.png)

### Browse Jobs

![Browse Jobs](./public/screenshots/browse-jobs.png)

### Job Details

![Job Details](./public/screenshots/job-details.png)

### Recruiter Dashboard

![Recruiter Dashboard](./public/screenshots/recruiter-dashboard.png)

### Job Seeker Dashboard

![Job Seeker Dashboard](./public/screenshots/seeker-dashboard.png)

### Admin Dashboard

![Admin Dashboard](./public/screenshots/admin-dashboard.png)

## 📂 Project Structure

The project contains separate frontend and backend applications.

```text
hireloop/
│
├── hireloop-client/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── types/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── hireloop-sarver/
│   ├── index.js
│   ├── package.json
│   └── ...
│
└── README.md
```

*Folder structure is illustrative. Update it to match the actual repository.*

## ⚙️ Installation & Setup

Follow these steps to run HireLoop locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB account or local MongoDB server
- Git

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL

cd hireloop
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd hireloop-sarver
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the backend root directory.

```env
PORT=5000
MONGO_DB_URI=your_mongodb_connection_string
DB_NAME=hireloopdb
```

Start the backend development server:

```bash
npm run dev
```

Use the actual available npm script if your backend uses a different command.

### 3. Frontend Setup

Open another terminal and navigate to the frontend:

```bash
cd hireloop-client
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
```

Add any other authentication-related variables required by your Better Auth configuration.

Start the frontend:

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

## 🔐 Environment Variables

### Frontend

| Variable | Description |
|---|---|
| NEXT_PUBLIC_API_BASE_URL | Express backend URL |
| NEXT_PUBLIC_BETTER_AUTH_URL | Better Auth application URL |

### Backend

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGO_DB_URI | MongoDB connection string |
| DB_NAME | MongoDB database name |

Additional environment variables may be required depending on the authentication and OAuth configuration.

**Security:** Never commit `.env` or `.env.local` files containing real credentials.

## 🌐 API Documentation

HireLoop uses RESTful APIs for communication between frontend and backend.

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users` | Retrieve users |

### Jobs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/jobs` | Retrieve jobs |
| POST | `/jobs` | Create a job |
| GET | `/jobs/:id` | Retrieve a specific job |

### Applications

| Method | Endpoint | Description |
|---|---|---|
| GET | `/applications` | Retrieve applications |
| POST | `/applications` | Submit an application |
| PATCH | `/applications/:id` | Update an application |

*Verify endpoint methods and paths against the backend before publishing this section. Additional endpoints may exist.*

## 🔒 Authentication & Authorization

HireLoop uses Better Auth for user authentication.

Security features include:

- Email and password authentication.
- Google OAuth authentication.
- User session management.
- Role-based access control.
- Recruiter-only protected operations.
- Admin-only protected operations.
- Backend token verification.

The application supports three primary user roles:

- `seeker`
- `recruiter`
- `admin`

Backend authorization middleware helps ensure that users can only access resources permitted by their roles.

## 🗄️ Database

HireLoop uses MongoDB as its primary database.

Database:

```text
hireloopdb
```

Core collections include:

- `user` — User information and authentication-related data.
- `jobs` — Job listings and recruiter ownership.
- `applications` — Job application records.

Additional collections depend on the implemented application features.

## 🚀 Deployment

HireLoop uses separate deployment environments for frontend and backend.

| Application | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Vercel |
| Database | MongoDB Atlas |

Update this section with the actual production URLs.

## 🔮 Future Improvements

Potential improvements for HireLoop include:

- Advanced candidate search.
- Company public profile pages.
- Resume upload and management.
- Email notifications.
- Real-time application updates.
- Advanced analytics for recruiters.
- Improved admin management tools.

## 👨‍💻 Author

**Riadul Islam**

Aspiring Full-Stack Web Developer

- GitHub: [@riaduldev](https://github.com/riaduldev)
- LinkedIn: [Riadul Islam](https://linkedin.com/in/riaduldev365)
- Portfolio: [riaduldev.vercel.app](https://riaduldev.vercel.app)

## 📄 License

No license has currently been specified.

---

<p align="center">
  Built with ❤️ by Riadul Islam
</p>

<p align="center">
  <strong>HireLoop — Connecting Talent with Opportunity.</strong>
</p>
