# Prajakta's Makeover - Premium Makeup Artist Website

Welcome to the codebase of **Prajakta's Makeover**, a stunning, premium website designed for a professional makeup artist and hair stylist. Built with smooth animations, cool color tones, and full-stack capabilities with Node/Express and MongoDB.

---

## 🎨 Premium Cool-Toned Design System

This website implements a high-end, responsive, cool-toned design system:
*   **Palette**: Crisp whites and ice-blues as the primary canvases, periwinkle blue as the active primary accent, soft lilacs/lavenders for sub-accents, and slate/navy for premium high-contrast typography.
*   **Animations**:
    *   **Custom Cursor**: A floating smooth-tracking cursor dot with an outer circle that dynamically expands and shifts color when hovering over interactive elements.
    *   **Scroll Reveals**: Smooth fade-in and slide-up animations as sections enter the viewport.
    *   **Shimmering Image Placeholders**: Modern skeleton load states for blank image containers. When hovered, they scale and glow, serving as high-fidelity placeholders until custom images are loaded.
    *   **Floating Elements**: Soft sinusoidal floating badges in the Hero section.
    *   **Hover Transitions**: Micro-interactions on all cards, buttons, nav items, and input elements.

---

## 🚀 Key Features

1.  **Immersive Hero Landing**: A bold typography layout, floating visual elements, statistics counters, and immediate Call-To-Action booking buttons.
2.  **Services Showcases**: Modular breakdown of bridal makeup, pre-wedding style, party glam, photoshoot editorials, hair draping, and workshops with custom icons.
3.  **Shimmering Image Portfolio**: Sleek image tiles displaying placeholders that respond elegantly to mouse movement.
4.  **Interactive Appointment Form**: Multi-field scheduling form (with automatic minimum date selection set to today) that posts data asynchronously to the API.
5.  **Admin Bookings Dashboard**:
    *   Fully integrated backend client dashboard.
    *   Lists bookings chronologically.
    *   Displays database connection status (MongoDB vs. Memory Fallback).
    *   Tracks real-time counters (Total, Confirmed, Pending).
    *   Supports text search queries (by client name/phone/service) and status filter dropdowns.
    *   Inline actions to **Confirm** bookings, **Cancel** bookings, or **Delete** booking records from MongoDB.

---

## 📁 Project Architecture

```text
d:\mainwebsite\
├── models/
│   ├── Booking.js       # Mongoose Schema for client appointments
│   └── Contact.js       # Mongoose Schema for query submissions
├── public/              # Static Frontend Webpages
│   ├── index.html       # HTML5 Semantic layout & SEO tags
│   ├── style.css        # Core design stylesheet & custom animations
│   └── app.js           # Client-side javascript (cursor, scroll reveals, APIs)
├── .env                 # Node Environment variables (Port, MongoDB connection string)
├── package.json         # Node app manifest & script definitions
├── server.js            # Express.js API routes & static folder server
└── README.md            # Documentation
```

---

## 🛠️ Installation & Setup

Ensure you have [Node.js](https://nodejs.org/) installed.

### 1. Install Dependencies
Open your terminal at the project directory and run:
```bash
npm install
```

### 2. Configure MongoDB
Open the `.env` file in the root directory:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/prajaktas_makeover
```
*   **Local DB**: Make sure your local MongoDB service (or MongoDB Community Server) is running.
*   **Atlas Cloud DB**: Replace `mongodb://127.0.0.1:27017/prajaktas_makeover` with your MongoDB Atlas connection string (e.g., `mongodb+srv://<username>:<password>@cluster.xxxx.mongodb.net/prajaktas_makeover?retryWrites=true&w=majority`).

> [!NOTE]  
> **In-Memory Fallback Mode**: If the server starts and cannot establish a connection to MongoDB, it will output a warning and automatically start in **Local Memory Fallback Mode**. This allows you to immediately book slots, use the booking system, and interact with the Admin Dashboard without installing MongoDB. Data will reside in-memory for the running session.

### 3. Run the Application
Start the server in development mode:
```bash
npm run dev
```
Once started, open your browser and navigate to:
```text
http://localhost:5000
```

---

## 🔒 Accessing the Bookings Dashboard
To open the **Bookings Dashboard** manager UI, click the **Dashboard** link located in the right-hand corner of the navigation bar. You can view, filter, confirm, and delete client bookings from there.
