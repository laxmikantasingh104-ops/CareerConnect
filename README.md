\# CareerConnect



CareerConnect is a full-stack job portal that connects job seekers with employers. Candidates can explore job opportunities, apply for jobs, upload resumes, and track their application status. Employers can publish job openings, manage their listings, review applicants, download resumes, and update application statuses.



\## Features



\### Candidate

\- Register and log in securely.

\- Browse available job listings.

\- View individual job details.

\- Apply for jobs with a cover letter and resume.

\- View submitted applications in a personal dashboard.

\- Track application status updates.



\### Employer

\- Register and log in as an employer.

\- Create and manage job listings.

\- View applicants for employer-owned jobs.

\- Review candidate information and cover letters.

\- Download applicant resumes.

\- Update application statuses.



\### Application statuses

Applications use statuses such as:

\- Pending

\- Shortlisted

\- Rejected



\## Technology Stack



| Part | Technologies |

|---|---|

| Frontend | React, Vite, React Router |

| Backend | Node.js, Express.js |

| Database | MongoDB, Mongoose |

| Authentication | JSON Web Tokens (JWT) |

| Security | Helmet, CORS, express-rate-limit |

| File upload | Multer |

| Icons | Lucide React |



\## Project Structure



```text

job-board/

│

├── backend/

│   ├── config/

│   ├── controllers/

│   ├── middleware/

│   ├── models/

│   ├── routes/

│   ├── uploads/

│   ├── .env.example

│   ├── .gitignore

│   ├── package.json

│   └── server.js

│

├── frontend/

│   ├── public/

│   ├── src/

│   │   ├── components/

│   │   ├── pages/

│   │   ├── utils/

│   │   └── ...

│   ├── package.json

│   └── vite.config.js

│

├── .gitignore

├── README.md

└── ARCHITECTURE.md

```



\## Requirements



Install the following before running the project:



\- Node.js and npm

\- MongoDB running locally, or an accessible MongoDB database

\- A modern web browser



\## Installation



\### 1. Clone or extract the project



Open Command Prompt in the project directory.



\### 2. Install backend dependencies



```cmd

cd backend

npm install

```



\### 3. Configure environment variables



Create a `.env` file inside the `backend` directory using `.env.example` as the template.



Configure the following variables:



```env

PORT=5000

CLIENT\_URL=http://localhost:5173

MONGODB\_URI=mongodb://127.0.0.1:27017/careerconnect

JWT\_SECRET=replace\_with\_a\_long\_random\_secret

NODE\_ENV=development

```



Use your own strong, private JWT secret. Never publish the real `.env` file or its credentials.



\### 4. Start the backend



From the `backend` directory:



```cmd

node server.js

```



The backend should run at:



`http://localhost:5000`



\### 5. Install frontend dependencies



Open a second Command Prompt:



```cmd

cd C:\\Users\\jaga\\Downloads\\job-board\\frontend

npm install

```



\### 6. Start the frontend



```cmd

npm run dev

```



Open the local development URL shown by Vite, normally:



`http://localhost:5173`



\## API Overview



The backend exposes the following main API routes.



\### Jobs



| Method | Endpoint | Purpose |

|---|---|---|

| GET | `/api/jobs` | Get public job listings |

| GET | `/api/jobs/:id` | Get a job by ID |

| GET | `/api/jobs/my` | Get the logged-in employer's jobs |

| POST | `/api/jobs` | Create a job |

| DELETE | `/api/jobs/:id` | Delete an employer-owned job |



\### Applications



| Method | Endpoint | Purpose |

|---|---|---|

| POST | `/api/applications/:jobId` | Submit an application |

| GET | `/api/applications/my` | Get the candidate's applications |

| GET | `/api/applications/employer` | Get applicants for employer-owned jobs |

| PATCH | `/api/applications/:id/status` | Update an application status |

| GET | `/api/applications/:id/resume` | Download an applicant's resume |



Protected routes require a valid authentication token and the appropriate user role.



\## Application Workflow



1\. An employer registers and logs in.

2\. The employer creates a job listing.

3\. A candidate registers and logs in.

4\. The candidate views the job and submits an application with a resume.

5\. The application is stored in MongoDB.

6\. The employer views the applicant and downloads the resume.

7\. The employer updates the application status.

8\. The candidate sees the updated status in their dashboard.



\## Security Notes



\- Authentication uses JWT.

\- Protected routes check authentication and user roles.

\- Passwords are handled by the backend authentication system.

\- Helmet adds HTTP security headers.

\- CORS restricts permitted frontend origins through configuration.

\- API rate limiting helps reduce excessive requests.

\- Environment variables hold private configuration.

\- Uploaded files should be validated and access-controlled.

\- Resume files and environment credentials must not be included in public submissions.



\## Verification



Frontend code quality:



```cmd

cd frontend

npm run lint

```



Production build:



```cmd

npm run build

```



\## Project Purpose



CareerConnect was developed as a full-stack web development project to demonstrate frontend development, backend API development, database integration, authentication, role-based access control, file uploads, and application management.



\## Author



Developed as a student web development project.

