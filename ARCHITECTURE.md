\# CareerConnect — System Architecture



\## 1. Overview



CareerConnect follows a client-server architecture.



The React frontend provides the user interface. The Express backend handles business logic, authentication, authorization, file uploads, and communication with MongoDB.



The frontend communicates with the backend through HTTP API requests.



\## 2. High-Level Architecture



```text

&#x20;                 USER

&#x20;                   |

&#x20;                   v

&#x20;         REACT FRONTEND (VITE)

&#x20;            localhost:5173

&#x20;                   |

&#x20;            HTTP API Requests

&#x20;            JWT Authentication

&#x20;                   |

&#x20;                   v

&#x20;          EXPRESS BACKEND

&#x20;            localhost:5000

&#x20;                   |

&#x20;         +---------+----------+

&#x20;         |         |          |

&#x20;         v         v          v

&#x20;     ROUTES    MIDDLEWARE  CONTROLLERS

&#x20;         |         |          |

&#x20;         +---------+----------+

&#x20;                   |

&#x20;                   v

&#x20;               MONGODB

&#x20;                   |

&#x20;            Mongoose Models



&#x20;      Uploaded resumes are stored

&#x20;      in the backend uploads directory.

```



\## 3. Frontend Architecture



The frontend is developed using React and Vite.



Its responsibilities include:



\- Displaying job listings and job details.

\- Providing registration and login interfaces.

\- Maintaining the logged-in user's authentication state.

\- Restricting protected pages based on user roles.

\- Sending API requests to the backend.

\- Displaying candidate applications and employer applicant information.



\### Important frontend modules



| Module | Responsibility |

|---|---|

| `auth.js` | Authentication-related frontend helpers and token storage |

| `jobApi.js` | Requests related to job listings |

| `applicationApi.js` | Requests related to applications and resume downloads |

| `ProtectedRoute.jsx` | Protects routes based on authentication and role |

| `Apply.jsx` | Candidate application submission |

| `CandidateDashboard.jsx` | Candidate application history |

| `EmployerDashboard.jsx` | Employer job and applicant management |



\### Authentication storage



The frontend authentication helper uses browser local storage keys:



\- `careerconnect\_token`

\- `careerconnect\_user`



The token is sent with protected API requests so the backend can identify the logged-in user.



\## 4. Backend Architecture



The backend uses Node.js and Express.



Its main responsibilities are:



\- Processing HTTP requests.

\- Authenticating users.

\- Enforcing role-based permissions.

\- Validating and processing application submissions.

\- Managing job listings.

\- Storing and retrieving application data.

\- Handling resume uploads and downloads.

\- Communicating with MongoDB.



\### Backend directories



| Directory/file | Responsibility |

|---|---|

| `config/` | Backend configuration |

| `controllers/` | Request-handling and application logic |

| `middleware/` | Authentication and authorization checks |

| `models/` | Mongoose database models |

| `routes/` | API route definitions |

| `uploads/` | Uploaded resume files |

| `server.js` | Express application setup and server startup |



\## 5. Database Design



MongoDB stores application data through Mongoose models.



\### User



The User model stores account information.



Important fields include:



\- Name

\- Email

\- Password

\- Role

\- Phone

\- Company name

\- Profile image

\- Active status



Roles distinguish candidates from employers.



\### Job



The Job model stores job listing information.



Important fields include:



\- Title

\- Company

\- Location

\- Job type

\- Salary

\- Category

\- Description

\- Responsibilities

\- Requirements

\- Employer reference

\- Job status



Each job is associated with its employer.



\### Application



The Application model stores information about a candidate's application to a job.



It connects the candidate and job, and stores application information such as the cover letter, resume reference or file information, and application status.



The exact fields and validation rules are defined in `backend/models/Application.js`.



\## 6. Authentication and Authorization



Authentication and authorization are separate responsibilities.



\### Authentication



Authentication answers:



"Who is making this request?"



The backend validates the JWT supplied by the frontend and identifies the user.



\### Authorization



Authorization answers:



"Is this user allowed to perform this action?"



Role-based middleware restricts employer and candidate operations.



Examples:



\- Candidates can submit applications and view their own application history.

\- Employers can manage their own job listings and review applicants for their jobs.

\- Protected operations require a valid login.



Ownership checks must also ensure that an employer can only access or update applications associated with that employer's jobs.



\## 7. Application Lifecycle



```text

Employer creates job

&#x20;       |

&#x20;       v

Job stored in MongoDB

&#x20;       |

&#x20;       v

Candidate views job

&#x20;       |

&#x20;       v

Candidate submits application

&#x20;       |

&#x20;       v

Backend validates request

&#x20;       |

&#x20;       v

Application stored in MongoDB

&#x20;       |

&#x20;       v

Employer views applicant

&#x20;       |

&#x20;       v

Employer downloads resume

&#x20;       |

&#x20;       v

Employer updates status

&#x20;       |

&#x20;       v

Candidate sees updated status

```



\## 8. Resume Upload and Download



A candidate submits their resume along with the application.



The backend processes the uploaded file and associates it with the application.



The employer requests the resume through a protected API endpoint. The backend must verify that the employer owns the job associated with the application before allowing the download.



Uploaded resumes should not be publicly exposed through an unrestricted static file route.



\## 9. Security Components



The backend uses security-related middleware and configuration, including:



\- Helmet for HTTP security headers.

\- CORS for cross-origin request configuration.

\- Express rate limiting for API request limits.

\- JWT authentication.

\- Role-based authorization.

\- Environment variables for private configuration.

\- Request body size limits.



File upload validation and application ownership checks are also important parts of the security design.



\## 10. Local Development Ports



| Service | Address |

|---|---|

| React/Vite frontend | `http://localhost:5173` |

| Express backend | `http://localhost:5000` |

| Backend health endpoint | `http://localhost:5000/api/health` |

| MongoDB | Local configured MongoDB connection |



\## 11. Design Summary



CareerConnect separates the user interface, backend business logic, authentication, and database operations.



This structure makes the application easier to understand, test, maintain, and extend.

