# Blur Challenge — Full-Stack CRUD System

This project was built as part of a **technical interview challenge**.  
It demonstrates a complete CRUD system with both **.NET 9 backend** and **React 19 frontend** integrated via **Vite proxy**.

---

## 🧱 Tech Stack

**Backend**
- .NET 9 (C#)
- Entity Framework Core
- SQL Server (LocalDB)
- Swagger (Development only)
- CORS configuration for localhost:5173

**Frontend**
- React 19 + Vite
- Tailwind CSS v4 + DaisyUI
- React Router
- Custom API request layer with proxy support

---

## 🧩 Features

- Full CRUD for **Enterprise** entity
- Search and filtering via query parameters
- Entity model includes validation & unique constraints
- Toggle (enable/disable) endpoint
- Modal-based UI for create / details
- Responsive design with accessible buttons
- Currency and date formatting utilities
- CORS-free development setup using Vite proxy

---

## ⚙️ Backend Setup

```bash
cd server
dotnet restore
dotnet ef database update
dotnet run
