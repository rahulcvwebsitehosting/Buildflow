# 🏗️ BuildFlow CRM
### The Blueprint for Construction Management Excellence

[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Gemini AI](https://img.shields.io/badge/Gemini_AI-Powered-4285F4?style=for-the-badge&logo=google-gemini&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Styling-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

**BuildFlow CRM** is a high-performance, job-centric construction management ecosystem. Designed to bridge the gap between site operations and office coordination, it leverages real-time data synchronization and Generative AI to streamline project lifecycles, from lead acquisition to final handover.

---

## ⚡ The Problem vs. The Solution

| The Chaos (Traditional) | The Flow (BuildFlow) |
| :--- | :--- |
| **Fragmented Communication:** WhatsApp groups and lost emails. | **Unified Activity Feed:** Real-time site updates with photo evidence. |
| **Manual Reporting:** Hours spent writing daily summaries. | **AI-Powered Summaries:** One-click professional client updates via Gemini. |
| **Opaque Progress:** Office staff guessing site status. | **Live Job Tracking:** Instant visibility into status, priority, and logs. |
| **Data Silos:** Spreadsheets for leads, paper for site logs. | **Integrated Ecosystem:** Leads, Customers, Jobs, and Logs in one place. |

---

## 🧠 Intelligence & Architecture

BuildFlow is built on a "Single Source of Truth" philosophy, utilizing a modern reactive stack for zero-latency coordination.

### System Blueprint
```mermaid
graph TD
    subgraph Client_Layer [Frontend - React 19]
        UI[Tailwind UI Components]
        Store[Zustand State Management]
    end

    subgraph Intelligence_Layer [AI Services]
        Gemini[Google Gemini 3 Flash]
    end

    subgraph Data_Layer [Backend - Supabase]
        Auth[Supabase Auth]
        DB[(PostgreSQL Database)]
        Realtime[Realtime Engine]
        Storage[Bucket Storage]
    end

    UI <--> Store
    Store <--> Auth
    Store <--> DB
    Store <--> Realtime
    Store <--> Storage
    Store -- Job Data --> Gemini
    Gemini -- Summaries --> Store
```

### Role-Based Access Control (RBAC)
```mermaid
stateDiagram-v2
    [*] --> Login
    Login --> Admin_Dashboard: Role = ADMIN
    Login --> Coordinator_Dashboard: Role = COORDINATOR
    Login --> Staff_Dashboard: Role = STAFF

    Admin_Dashboard --> Full_Control
    Coordinator_Dashboard --> Job_Management
    Staff_Dashboard --> My_Jobs_Only

    Full_Control --> User_Management
    Full_Control --> Financial_Overview
    Job_Management --> Customer_Relations
    My_Jobs_Only --> Daily_Logs
```

---

## 🛠️ Core Features

### 🏢 Enterprise Dashboard
- **Obsidian Dark Theme:** High-contrast, low-strain interface designed for both office and field use.
- **Bento-Grid Analytics:** Real-time visualization of job statuses and team performance using `Recharts`.

### 👷 Site Operations
- **Daily Site Logs:** Capture weather conditions, materials used, and man-hours directly from the field.
- **Photo Evidence:** Upload and tag site photos to specific job activities for visual proof of progress.

### 🤖 AI Project Coordinator
- **Automated Summaries:** Uses `Gemini 3 Flash` to transform raw site activities into professional, client-ready summaries.
- **Scope Generation:** AI-assisted project scope suggestions based on job titles to reduce planning time.

### 🔐 Security & Audit
- **Supabase Auth:** Secure, enterprise-grade authentication.
- **Action Logging:** Every status change, deletion, and update is recorded in a tamper-proof audit log.

---

## 🚀 Setup & Installation

Follow these steps to deploy your own BuildFlow instance.

### 1. Clone & Install
```bash
git clone https://github.com/rahulcvwebsitehosting/buildflow-crm.git
cd buildflow-crm
npm install
```

### 2. Environment Configuration
Create a `.env.local` file in the root directory and populate it with your credentials:
```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Google Gemini AI Configuration
GEMINI_API_KEY=your_google_gemini_api_key
```

### 3. Database Initialization
Execute the `supabase_setup.sql` script in your Supabase SQL Editor to provision the required tables, RLS policies, and functions.

### 4. Launch
```bash
npm run dev
```
The application will be available at `http://localhost:3000`.

---

## 🤝 Connect & Collaborate

Developed with passion by **Rahul Shyam**. Let's build the future of construction technology together.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/rahulshyamcivil)
[![GitHub](https://img.shields.io/badge/GitHub-Follow-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/rahulcvwebsitehosting)

---
<p align="center">
  <i>"Precision in every pixel, efficiency in every job."</i><br>
  <b>BuildFlow CRM © 2026</b>
</p>
