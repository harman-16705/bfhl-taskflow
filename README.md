# TaskFlow — Smart Task Manager with Priority Scoring

TaskFlow is a premium, production-ready MERN Stack application featuring real-time client-side and server-side validation, a sleek custom-designed **glassmorphic (dark-glass) theme** built with pure custom CSS, dynamic task priority calculations at runtime, and interactive analytics powered solely by an optimized MongoDB Aggregation Pipeline.

---

## 🚀 Key Features

* **Dynamic Priority Scoring**: Priority scores are computed dynamically during READ operations based on urgency and importance:
  $$\text{priorityScore} = (\text{importance} \times 10) + \frac{100}{\max(\text{daysUntilDue}, 1)}$$
* **Interactive Statistics Dashboard**: Overall metrics are pulled in real-time using a single database-side **MongoDB Aggregation Pipeline** utilizing `$facet`, `$group`, `$cond`, and `$match` (no in-memory JavaScript calculations).
* **Bespoke Glassmorphism Design**: Frosted glass backing panels, custom scrollbars, Google Outfit typography, micro-animations, and high-priority visual triggers (pulsing visual glowing cards for tasks with `priorityScore >= 50`).
* **Robust Client & Server Validations**: Dual validation layers ensuring strict input limits (min/max characters, future-date checks, proper error responses).
* **Safe Actions**: Custom-styled modal overrides for delete confirmations to avoid browser defaults and maintain clean UX integrity.

---

## 📁 Repository Structure

```
TaskFlow/
│
├── backend/
│   ├── config/
│   │   └── db.js                        # Mongoose Atlas connection utility
│   ├── controllers/
│   │   └── taskController.js           # Thin CRUD controllers & stats aggregation
│   ├── middleware/
│   │   ├── errorMiddleware.js          # Centralized Express error interceptor
│   │   └── validateObjectId.js         # Strict parameter format validator
│   ├── models/
│   │   └── Task.js                     # Task Schema with custom validators
│   ├── routes/
│   │   └── taskRoutes.js               # Express API endpoints
│   ├── utils/
│   │   └── calculatePriorityScore.js   # Dynamic score generator utility
│   ├── .env.example                    # Backend environment template
│   ├── server.js                       # Main Express entrypoint
│   └── package.json                    # Backend dependencies list
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js                # Pre-configured Axios client instance
│   │   ├── components/
│   │   │   ├── TaskCard.jsx            # Individual glowing task component
│   │   │   ├── TaskForm.jsx            # State-tracked form with validation
│   │   │   ├── Filters.jsx             # Status tabs & importance filters
│   │   │   ├── StatsCard.jsx           # Metrics cards grid display
│   │   │   ├── Loading.jsx             # Glowing spinner loader
│   │   │   └── EmptyState.jsx          # Visual clear-state illustration
│   │   ├── pages/
│   │   │   └── Home.jsx                # Orchestrating container
│   │   ├── App.jsx                     # Top-level shell mount
│   │   ├── main.jsx                    # React bootstrapping script
│   │   └── index.css                   # Custom design system stylesheet
│   ├── .env.example                    # Frontend environment template
│   ├── index.html                      # HTML5 Vite template
│   ├── vite.config.js                  # Vite server configuration
│   └── package.json                    # Frontend dependencies list
│
├── .gitignore                          # Global files/builds exclusion template
└── README.md                           # Documentation guide
```

---

## 🛠️ Local Installation & Setup

### Prerequisites
* **Node.js** (v18+ recommended)
* **npm** (v9+)
* **MongoDB** (Local instance or MongoDB Atlas Connection URI)

---

### Step 1: Configure Backend

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environmental variables by copying the template:
   ```bash
   cp .env.example .env
   ```
4. Edit the newly created `.env` file and replace the MongoDB URI with your connection string:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/taskflow?retryWrites=true&w=majority
   CLIENT_URL=http://localhost:5173
   ```
5. Spin up the backend server in development mode:
   ```bash
   npm run dev
   ```
   *(The terminal will output: `[Database] MongoDB Connected successfully...` and `[Server] Active & running on port 5000`)*

---

### Step 2: Configure Frontend

1. Open a new terminal session and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the frontend environment variables template:
   ```bash
   cp .env.example .env
   ```
4. Ensure the backend endpoint matches your configured port:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/bfhl
   ```
5. Launch the Vite development server:
   ```bash
   npm run dev
   ```
6. Open your browser and navigate to **`http://localhost:5173`** to access the dashboard!

---

## 🔌 API Documentation

All routes reside under the base prefix: `/bfhl/tasks`

| Method | Endpoint | Description | Payload Constraints / Query Filters |
| :--- | :--- | :--- | :--- |
| **POST** | `/bfhl/tasks` | Create a new task. | Returns created task + dynamic `priorityScore`. Required: `title` (3-100 chars), `importance` (1-5), `dueDate` (Future date). |
| **GET** | `/bfhl/tasks` | List all filtered tasks. | Sorted by `priorityScore` DESC. Supports parameters: `?status=pending\|completed`, `?minImportance=1-5`. Filters work independently and combined. |
| **PATCH** | `/bfhl/tasks/:id` | Update individual task fields. | Validates fields. Supports: `title`, `description`, `importance`, `dueDate`, `status`. Returns updated task. |
| **DELETE**| `/bfhl/tasks/:id` | Permanently delete a task. | Validates ObjectID formats. Returns success status message. |
| **GET** | `/bfhl/tasks/stats` | Aggregation statistics dashboard. | Returns totals, active, completed, overdue, importance lists using only MongoDB database aggregations. |

---

## 📊 Database Aggregation Logic (Stats Pipeline)

The `GET /bfhl/tasks/stats` endpoint relies completely on an optimized MongoDB Aggregation Pipeline execution in Mongoose, ensuring no heavy data manipulation occurs in Javascript:

```javascript
const statsResult = await Task.aggregate([
  {
    $facet: {
      // Sub-pipeline 1: Primary Metrics Summary
      summary: [
        {
          $group: {
            _id: null,
            totalTasks: { $sum: 1 },
            pendingTasks: {
              $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
            },
            completedTasks: {
              $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
            },
            averageImportance: { $avg: '$importance' },
            overdueTasks: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ['$status', 'pending'] },
                      { $lt: ['$dueDate', now] }
                    ]
                  },
                  1,
                  0
                ]
              }
            }
          }
        }
      ],
      // Sub-pipeline 2: Group by Importance Level
      importanceGroups: [
        {
          $group: {
            _id: '$importance',
            count: { $sum: 1 }
          }
        },
        {
          $sort: { _id: 1 }
        }
      ]
    }
  }
]);
```

---

## ⚡ Deployment Guidelines

Both packages are structured to easily deploy on modern serverless platforms like **Vercel**:

### Backend Deployment (Vercel)
1. Add a `vercel.json` file in the `backend/` directory pointing to `server.js` or standard entry routes.
2. Link the repository to your Vercel Account.
3. Configure the environment variables in Vercel:
   * `MONGODB_URI` - Your production MongoDB Atlas string.
   * `CLIENT_URL` - Your production frontend Vercel URL (crucial for CORS authorization).
4. Deploy the project.

### Frontend Deployment (Vercel)
1. Connect the frontend root as an independent Vercel project (select the `/frontend` subfolder as the root directory).
2. Configure the build framework as **Vite** with the output directory set to `dist`.
3. Set the Environment Variable in Vercel:
   * `VITE_API_BASE_URL` - The production URL of your deployed backend (e.g. `https://taskflow-api.vercel.app/bfhl`).
4. Build and deploy.
