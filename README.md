# 💰 Personal Expense Tracker

A full-stack web application to track daily income and expenses, visualize spending patterns, and manage personal finances effectively.

---

## 🚀 Features

### 🔹 Core Features

* Add, edit, and delete transactions
* Categorize expenses (Food, Travel, Bills, etc.)
* Track income and expenses separately
* Persistent data storage using database

### 🔹 Dashboard & Insights

* Total Income, Total Expense, and Balance summary
* Interactive charts for expense visualization

  * Category-wise Pie Chart
  * Monthly Expense Trends

### 🔹 User Management

* User registration and login
* Secure authentication system

### 🔹 Additional Features

* Budget management
* Responsive UI (mobile + desktop)
* Clean and user-friendly interface

---

## 🛠️ Tech Stack

### Frontend

* React (TypeScript)
* Vite
* CSS / Custom Styling

### Backend

* FastAPI (Python)
* RESTful APIs

### Database

* SQLite

---

## 📂 Project Structure

```
personal-expense-tracker/
│── fastapi-backend/
│   ├── main.py
│   ├── models.py
│   ├── database.py
│   ├── routers/
│   └── requirements.txt
│
│── src/
│   ├── components/
│   ├── pages/
│   ├── context/
│   └── App.tsx
│
│── package.json
│── README.md
│── .gitignore
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```
git clone https://github.com/sirisha747478/SoftGrowTech-Personal-Expense-Tracker.git
cd SoftGrowTech-Personal-Expense-Tracker
```

---

### 2. Setup Backend (FastAPI)

```
cd fastapi-backend
pip install -r requirements.txt
uvicorn main:app --reload
```

---

### 3. Setup Frontend (React)

```
npm install
npm run dev
```

---

## 🌐 Running the Application

* Frontend: http://localhost:3000
* Backend: http://localhost:8000

---

## 📊 Key Highlights

* Full-stack implementation with modern technologies
* Real-time financial tracking and analytics
* Clean architecture with modular code structure
* Beginner-friendly yet scalable design

---

## 🎯 Future Enhancements

* Export reports (CSV/PDF)
* Advanced analytics using AI
* Multi-currency support
* Deployment on cloud platforms

---

## 👨‍💻 Author

Developed as a final year project to demonstrate full-stack development skills and financial data management.

---

## 📌 Conclusion

This project helps users manage their personal finances efficiently by providing insights, tracking capabilities, and a clean interactive dashboard.
