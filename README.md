# 🧑‍💼 EarnQ Admin Panel

**EarnQ Admin Panel** is the centralized control system for the [EarnQ](https://earnq.in) learning and reward platform.  
It allows administrators to manage users, contests, coins, transactions, content, and analytics — all from a secure and easy-to-use dashboard.

---

## 🎯 Overview

This Admin Panel is designed to give full backend control to platform managers.  
Admins can monitor user activity, manage quiz content, handle contest payouts, and view overall platform statistics.

It’s built for **performance, security, and scalability**, with clean UI and modular code.

---

## 🚀 Key Features

### 👥 User Management
- View, search, and filter all registered users.  
- Block, delete, or verify users.  
- View user referral trees and earnings.

### 💰 Coin & Transaction Management
- Add, deduct, or adjust user coins.  
- Review withdrawal requests.  
- Approve or reject payments directly.  
- Export transaction data in CSV or Excel.

### 🧠 Quiz & Content Control
- Add and edit questions across categories (SSC, RRB, Bank, etc.).  
- Manage explanations, difficulty levels, and topics.  
- Upload daily current affairs and eBooks.  

### 🏆 Contest & Talent Program Control
- Create and schedule contests.  
- Set entry fees, reward pools, and winners.  
- View contest performance and payouts.

### 📈 Dashboard Analytics
- Real-time stats: total users, coins, earnings, referrals, contests.  
- Visual charts for performance tracking (via Recharts / Chart.js).  
- Daily, weekly, and monthly data insights.

### 🔐 Admin Roles & Permissions
- Multi-admin support with role-based access (Super Admin, Editor, etc.).  
- JWT authentication with secure session management.

---

## 🧩 Tech Stack

| Layer | Technology |
|--------|-------------|
| **Frontend** | React.js / Vite / bootstrap CSS |
| **Backend API** | Node.js / Express.js |
| **Database** | MongoDB |
| **Charts & Tables** | Recharts / React Table |
| **Auth** | JWT + Secure Cookies |
| **Deployment** | AWS |

---

## ⚙️ Installation Guide

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/<your-username>/earnq-admin.git
cd earnq-admin
```

### 2️⃣ Install Dependencies
```bash
npm install
```

### 3️⃣ Setup Environment Variables
Create a `.env` file in the root directory:
```env
VITE_API_BASE_URL=https://api.earnq.in
VITE_ADMIN_KEY=your_admin_access_key
```

### 4️⃣ Run the Development Server
```bash
npm run dev
```

The admin panel will start on:  
👉 `https://admin.earnq.in/`

---

## 📁 Folder Structure

```
earnq-admin/
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   └── App.jsx
├── .env.example
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

---

## 🧠 Core Modules

| Module | Description |
|---------|--------------|
| **Dashboard** | Overview of system analytics |
| **Users** | Manage registered users |
| **Coins** | Handle coin system and rewards |
| **Contests** | Add/manage contests and winners |
| **Withdrawals** | Approve and monitor cash-outs |
| **Settings** | Manage app configuration and permissions |

---

## 🔐 Security Highlights
- JWT authentication for all admin routes  
- Role-based access (Super Admin / Manager)  
- Server-side validation on all API calls  
- Protected environment variables  
- HTTPS-only communication  

---

## 📈 Future Enhancements
- Admin activity logs  
- AI-based user performance analysis  
- Bulk data import/export  
- Integrated push notification system  

---

## 👨‍💻 Developer

👤 **Developer:** Nandalal Majhi  
🌐 **Main Project:** [https://earnq.in](https://earnq.in)  
📧 **Email:** developer.nandalal@gmail.com  
💼 **GitHub:** [https://github.com/Nandalal97](https://github.com/Nandalal97)

---

## 📜 License

This project is licensed under the **MIT License** — you’re free to use and modify with attribution.

---

## 💬 Summary

> **EarnQ Admin Panel** is the command center of the EarnQ ecosystem — designed for data-driven decisions, transparent operations, and secure management.  
It empowers the backend team to efficiently handle users, contests, and finances — all from one clean interface.
