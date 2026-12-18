
# Taskflow – Full Stack Task Management Application

Taskflow is a full-stack task management web application developed as part of the Getfly Technologies Full Stack Developer Internship assignment.

It helps users organize daily activities, manage priorities, track deadlines, and monitor productivity through a clean and responsive dashboard.

## Features

- User registration and login
- Secure password hashing
- JWT-based authentication
- Create, read, update and delete tasks
- Mark tasks as completed or pending
- Task categories: Personal, Study, Work and Projects
- Priority management: Low, Medium and High
- Due date and time management
- Search tasks
- Filter by status and category
- Sort by creation date, priority and due date
- Dashboard statistics
- Overall task completion progress

## Technology Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Axios
- Lucide React
- Vite

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs

## Project Structure

```text
getfly_todo_starter/
├── backend/
│   ├── src/
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src.jsx
│   ├── style.css
│   ├── index.html
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd getfly_todo_starter
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Configure your backend `.env` file:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/getfly_todo
JWT_SECRET=your_long_random_secret_here
CLIENT_ORIGIN=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
cp .env.example .env
```

Configure:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get current user |
| GET | /api/tasks | Retrieve tasks |
| POST | /api/tasks | Create task |
| PATCH | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |
| GET | /api/profile | Get profile |
| PATCH | /api/profile | Update profile |
| PATCH | /api/profile/password | Change password |

## Security

- Passwords are hashed using bcrypt.
- JWT authentication protects private routes.
- Each user can access only their own tasks.
- Environment variables are used for configuration.
- Sensitive `.env` files are excluded from Git.

## Future Enhancements

- Task reminders and notifications
- Calendar-based task management
- Team collaboration
- Analytics and productivity reports
- Cloud deployment

## Author

Yash Kadam 
Developed as a Full Stack Developer Internship assignment for Getfly Technologies.

