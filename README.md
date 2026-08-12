# Nexus ID — Liquid Glass Edition (Full-Stack)

Production-ready digital business card & telemetry platform.

## Quick Start

### 1. Prerequisites
- **Node.js** v18+ installed
- **MariaDB** or **MySQL** installed and running
- A terminal / command prompt

### 2. Import the Database

```bash
# Login to MariaDB/MySQL and import the schema
mysql -u root -p < schema.sql
```

This creates the `nexus_id` database with all tables and seed data.

### 3. Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env` and set your database credentials:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=nexus_id
PORT=3001
```

### 4. Install Backend Dependencies

```bash
cd backend
npm install
```

### 5. Start the Backend Server

```bash
npm start
# or for development with auto-reload:
npm run dev
```

The API server starts at `http://localhost:3001`.

### 6. Serve the Frontend

Open `frontend/public/index.html` directly in your browser, or use any static file server:

```bash
# Using Node's built-in http-server (install globally first):
npx http-server frontend/public -p 3000 -c-1

# Or using Python:
cd frontend/public
python -m http.server 3000
```

Then visit `http://localhost:3000`.

### 7. (Optional) Configure AI

1. Get a free API key from [openrouter.ai/keys](https://openrouter.ai/keys)
2. In the app, go to **Settings → AI Engine Configuration**
3. Paste your key and click **Connect**

Without a key, the local NLP engine handles all data queries offline.

---

## Project Structure

```
nexus-id/
├── schema.sql                    # Full database schema + seed data
├── backend/
│   ├── package.json
│   ├── server.js                 # Express entry point
│   ├── .env.example
│   ├── config/
│   │   └── database.js           # MariaDB connection pool
│   ├── controllers/
│   │   ├── userController.js     # Profile CRUD
│   │   ├── statsController.js    # Global metrics
│   │   ├── messagesController.js # Inbox engine
│   │   ├── filesController.js    # File vault + multer uploads
│   │   ├── linksController.js    # Link tracking
│   │   ├── contactsController.js # Network index
│   │   ├── analyticsController.js# Scan telemetry
│   │   └── aiController.js       # AI proxy + context gathering
│   ├── routes/
│   │   ├── user.js
│   │   ├── stats.js
│   │   ├── messages.js
│   │   ├── files.js
│   │   ├── links.js
│   │   ├── contacts.js
│   │   ├── analytics.js
│   │   └── ai.js
│   ├── middleware/
│   │   └── errorHandler.js
│   └── uploads/                  # Physical file storage
└── frontend/
    └── public/
        ├── index.html
        ├── styles.css
        └── app.js
```

## API Endpoints

| Method | Endpoint              | Description                    |
|--------|-----------------------|--------------------------------|
| GET    | /api/user             | Fetch user profile             |
| PUT    | /api/user             | Update user profile            |
| GET    | /api/stats            | Global computed metrics        |
| GET    | /api/messages         | List all messages              |
| POST   | /api/messages         | Create new message             |
| PATCH  | /api/messages/:id/read| Mark message as read           |
| GET    | /api/files            | List all files                 |
| POST   | /api/files            | Upload file (multipart/form-data) |
| DELETE | /api/files/:id        | Delete file                    |
| GET    | /api/links            | List all links                 |
| POST   | /api/links/:id/click  | Increment link click counter   |
| GET    | /api/contacts         | List all contacts              |
| POST   | /api/contacts         | Create new contact             |
| DELETE | /api/contacts/:id     | Delete contact                 |
| GET    | /api/analytics        | Weekly scan telemetry          |
| POST   | /api/analytics        | Ensure day row exists          |
| PUT    | /api/analytics        | Increment scan count for day   |
| POST   | /api/ai/chat          | AI chat proxy                  |
| GET    | /api/health           | Health check                   |

## Tech Stack

- **Backend**: Node.js, Express, MariaDB, Multer
- **Frontend**: Vanilla HTML5/CSS3/JS, QRCode.js, Tabler Icons
- **Database**: MariaDB/MySQL with foreign-key-safe schema
