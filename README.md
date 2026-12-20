\# Smart Study Planner



\## Project Overview

Smart Study Planner is a MERN Stack web application designed to help students organise their study schedules, manage study sessions, and track their learning progress.



\## Features

\- User Registration and Login

\- Secure JWT Authentication

\- Create Study Sessions

\- Edit Study Sessions

\- Delete Study Sessions

\- Mark Sessions as Pending or Completed

\- View Today's Study Sessions

\- Track Daily Study Progress

\- View Completed Study Minutes

\- Due Now and Overdue Session Labels

\- User-specific session management



\## Technologies Used

\- Frontend: React.js, Vite, CSS

\- Backend: Node.js, Express.js

\- Database: MongoDB Atlas

\- Authentication: JWT and bcrypt

\- Deployment: Vercel and Render

\- Version Control: Git and GitHub



\## Live Application

\- Frontend: https://smart-study-planner-azure-kappa.vercel.app/

\- Backend: https://smart-study-planner-fqtw.onrender.com



\## GitHub Repository

https://github.com/hemasri1103/Smart-Study-Planner



\## Project Setup



\### Prerequisites

\- Node.js

\- npm

\- MongoDB Atlas

\- Git



### Backend Installation

1. Clone the repository:

   `git clone https://github.com/hemasri1103/Smart-Study-Planner.git`

2. Open the project folder:

   `cd Smart-Study-Planner`

3. Navigate to the server folder:

   `cd server`

4. Install dependencies:

   `npm install`

5. Create a `.env` file inside the server folder:

   `MONGO_URI=your_mongodb_connection_string`

   `JWT_SECRET=your_secret_key`

6. Start the backend:

   `node server.js`

### Frontend Installation

1\. Open another terminal.

2\. Navigate to the client folder:

&#x20;  `cd client`

3\. Install dependencies:

&#x20;  `npm install`

4\. Start the frontend:

&#x20;  `npm run dev`



\## Environment Variables



| Variable | Description |

|---|---|

| MONGO\_URI | MongoDB Atlas connection string |

| JWT\_SECRET | JWT authentication secret |



Never upload `.env` or secret credentials to GitHub.



\## API Endpoints



\### Authentication



| Method | Endpoint | Description |

|---|---|---|

| POST | /api/auth/register | Register a user |

| POST | /api/auth/login | Login a user |



\### Study Sessions



| Method | Endpoint | Description |

|---|---|---|

| GET | /api/sessions | Get user sessions |

| POST | /api/sessions | Create a session |

| PUT | /api/sessions/:id | Edit a session |

| PATCH | /api/sessions/:id/status | Update session status |

| DELETE | /api/sessions/:id | Delete a session |



\## Testing

The following features were manually tested:

- User registration and login
- Adding, editing, and deleting study sessions
- Changing session status
- Empty-field validation
- Invalid duration validation
- Edit form validation
- Data persistence after refresh
- Data persistence after logout and login
- Dashboard progress tracking
- Due Now and Overdue labels
- API endpoint testing using Postman
- User-specific session access and isolation


\## AI-Assisted Development



AI tools were used to assist with project development, debugging, and documentation.



\### Sample AI Prompts



\*\*Prompt 1:\*\*

"Help me build a Smart Study Planner using the MERN Stack with user authentication and study session management."



\*\*Prompt 2:\*\*

"Help me create secure Express API routes for managing user-specific study sessions using MongoDB and JWT authentication."



\*\*Prompt 3:\*\*

"Help me implement a React dashboard that displays study sessions and tracks completed study progress."



### Verification

AI-generated code was reviewed and tested by running the application, checking API functionality, validating user inputs, and verifying database operations.

## Test Login Credentials

The following demo account can be used to test the live application:

- **Email:** teststudent2026@example.com
- **Password:** Test@12345

The account contains sample study session data for testing.



