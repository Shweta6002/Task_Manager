TaskFlow – Full Stack Project Management SaaS

TaskFlow is a modern full-stack project management platform that helps teams organize work, assign tasks, and collaborate efficiently in real time.

🌐 Live Demo
Frontend: Coming soon (Vercel)
Backend API: Coming soon (Render)
📌 Features
🔐 Authentication & Authorization
JWT-based authentication (Login / Signup)
Role-based access control (Admin / Member)
Protected routes & middleware
📁 Project Management
Create, update, delete projects
Set project status & priority
Assign project colors & deadlines
Add/remove team members
✅ Task Management
Create tasks within projects
Assign tasks to team members
Set priority & status
Due date tracking
💬 Collaboration
Comment system on tasks
Real-time-like interaction flow
Activity tracking with timestamps
👥 Admin Controls
Manage users
Role-based permissions
Project-level admin access
🛠️ Tech Stack
Frontend
React (Vite)
Tailwind CSS
Axios
React Router
Backend
Node.js
Express.js
MongoDB (Mongoose)
JWT Authentication
Dev Tools
Nodemon
Postman
Git & GitHub
📂 Project Structure
TaskFlow/
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   └── App.jsx
│   ├── vite.config.js
│   └── package.json
│
└── README.md
⚙️ Environment Variables
🔹 Backend (/backend/.env)
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_secret
CLIENT_URL=http://localhost:5173
🔹 Frontend (/frontend/.env)
VITE_API_URL=http://localhost:5000/api
🚀 Getting Started
1️⃣ Clone the repository
git clone https://github.com/your-username/taskflow.git
cd taskflow
2️⃣ Setup Backend
cd backend
npm install
npm run dev
3️⃣ Setup Frontend
cd frontend
npm install
npm run dev
4️⃣ Open in Browser
http://localhost:5173
🔗 API Endpoints (Sample)
Auth
POST /api/auth/signup
POST /api/auth/login
GET /api/auth/me
Projects
GET /api/projects
POST /api/projects
PUT /api/projects/:id
Tasks
GET /api/tasks
POST /api/tasks
PUT /api/tasks/:id
🔒 Security Features
Password hashing using bcrypt
JWT token authentication
Protected API routes
Role-based authorization
🎯 Key Highlights (For Resume)
Built a full-stack SaaS application with authentication and role-based access control
Designed RESTful APIs using Express and MongoDB
Implemented real-time-like task collaboration system
Deployed using Vercel (frontend) and Render (backend)
Structured scalable architecture with reusable components
📸 Screenshots

(Add your UI screenshots here after deployment)

🚀 Future Improvements
Real-time updates using WebSockets
Notifications system
Drag & drop Kanban board
File attachments in tasks
Email invitations for team members
👩‍💻 Author

Shweta Khatri

⭐ Show Your Support

If you like this project, give it a ⭐ on GitHub!