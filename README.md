# NexFlow – AI Workflow Automation

NexFlow is a full-stack web application that helps users create, manage, and execute workflows. It includes an AI-assisted feature that generates workflow plans based on user descriptions.

## Live Demo

- **Frontend:** https://nex-flow-rust.vercel.app
- **GitHub:** https://github.com/vas123DARA/NexFlow

## Features

- **Dashboard:** View workflow and execution statistics.
- **Workflow Management:** Create, edit, delete, and manage workflows.
- **AI Workflow Generator:** Generate workflow plans using predefined rules based on user input.
- **Visual Workflow Builder:** Create workflows using triggers, actions, approvals, and conditions.
- **Workflow Execution:** Run workflows with simulated step-by-step execution.
- **Execution History:** View execution status and logs.
 ## Screenshots

### Dashboard
![NexFlow Dashboard](screenshots/dashboard.png)

### Workflow Builder
![Workflow Builder](screenshots/workflow-builder.png)
![Workflow Builder](screenshots/workflow-builder2.png)

### AI Assistant
![AI Assistant](screenshots/ai-assistant.png)

### Execution History
![Execution History](screenshots/execution-history.png)

## Tech Stack

**Frontend**
- React.js
- JavaScript
- Vite
- Redux Toolkit
- Redux Saga
- Axios
- React Flow

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- REST APIs

**Testing and Deployment**
- Jest
- React Testing Library
- Supertest
- Vercel
- Render
- MongoDB Atlas

## Project Structure

```text
NexFlow/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── redux/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   └── services/
│   └── package.json
│
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/vas123DARA/NexFlow.git
cd NexFlow
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/nexflow
```

Start the backend:

```bash
npm start
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Running Tests

Frontend:

```bash
cd frontend
npm test
```

Backend:

```bash
cd backend
npm test -- --coverage
```

## Application Architecture

```text
React Frontend
      |
      v
Redux Toolkit + Redux Saga
      |
      v
Axios (API Requests)
      |
      v
Express.js REST API
      |
      v
MongoDB Database
```

## Future Improvements

- Background workflow execution
- Real-time execution status updates
- Advanced workflow conditions
- Integration with external services

---

**NexFlow – Simplifying workflow creation and automation.**
