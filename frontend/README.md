# IELTS Platform - Frontend Client

This is the frontend application for the IELTS Practice Platform, built with **React** and **Vite**. It provides a responsive and interactive user interface for Students, Teachers, and Admins.

## 🛠 Tech Stack
- **Framework:** React 19
- **Build Tool:** Vite 7
- **Styling:** Tailwind CSS 4
- **Routing:** React Router DOM 7
- **HTTP Client:** Axios
- **Icons:** Lucide React
- **Charts:** Recharts

## ⚙️ Setup Instructions

### 1. Prerequisites
- Node.js (Latest LTS recommended)
- NPM (comes with Node.js)

### 2. Installation
```bash
# Install JavaScript dependencies
npm install
```

### 3. Configuration
Ensure the backend API is running (usually at `http://127.0.0.1:8000`).
If you need to change the API URL, check `src/api/axios.js` or configure a `.env` file (e.g., `VITE_API_BASE_URL`).

### 4. Running the Development Server
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

## 📱 Key Pages
- **Login/Register:** Authentication for all user roles.
- **Student Dashboard:** Practice tests and results.
- **Teacher Dashboard:** Profile management and student reviews.
- **Admin Dashboard:**
  - **Teacher Management:** Approve/Deactivate teachers.
  - **Settings:** Configure platform details.

## 📂 Directory Highlights
- `src/pages`: Main page components (e.g., `admin/TeacherManagement.jsx`).
- `src/components`: Reusable UI components.
- `src/api`: API configuration and endpoints.
- `src/context`: React Context for state management (AuthContext).
