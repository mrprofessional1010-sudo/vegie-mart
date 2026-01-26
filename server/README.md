# Vegir Mart Backend

This is the Node.js/Express backend for Vegir Mart, handling Google OAuth and User Management.

## 🗄️ Database Setup (MongoDB)

Currently, the server is running in **Local Mode** using a file (`data/users.json`) to store users.
To switch to a production-ready **MongoDB** database, follow these steps:

### Option A: MongoDB Atlas (Free Cloud Database) - Recommended
1.  **Sign Up**: Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and create a free account.
2.  **Create Cluster**: 
    - Click **+ Create** and select the **M0 (Free)** tier.
    - Choose a provider (AWS) and region close to you.
    - Click **Create Deployment**.
3.  **Create User**:
    - Creation Wizard: Enter a **Username** and **Password**.
    - **IMPORTANT**: Write these down! You will need them for the URL.
    - Click **Create Database User**.
4.  **Network Access**:
    - Select **"Allow Access from Anywhere"** (0.0.0.0/0) for simplicity, or "My IP Address".
    - Click **Finish and Close**.
5.  **Get Connection String**:
    - In the Dashboard, click **Connect** on your Cluster.
    - Select **Drivers** (Node.js).
    - **Copy** the connection string. It looks like:
      `mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority`
6.  **Update Project**:
    - Open `server/.env`.
    - Replace the `MONGODB_URI` with the string you copied.
    - **Replace `<password>`** in the string with your actual password.

### Option B: Local MongoDB (For advanced users)
1.  Download and install MongoDB Community Server.
2.  Start the MongoDB service.
3.  Your URI will likely be: `mongodb://localhost:27017/vegimart`

## ⚙️ Server Setup

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Environment Variables (.env)
Ensure your `server/.env` file has these values:
```env
PORT=5000
GOOGLE_CLIENT_ID=708406310304-keaer54dmcjfq49onrs776e8v6iqhm5f.apps.googleusercontent.com
MONGODB_URI=your_connection_string_from_above
JWT_SECRET=your_super_secret_key
```

### 3. Run Locally
```bash
npm start
# OR for development
npm run dev
```

## 🚀 Deployment
When deploying to Render/Railway:
1.  Push the `server` folder to GitHub.
2.  Add the `MONGODB_URI` and `GOOGLE_CLIENT_ID` in the hosting dashboard.
