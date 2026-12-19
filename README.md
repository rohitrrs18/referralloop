# ReferralLoop 🏥

### Ensuring No Patient Gets Lost Between Healthcare Facilities.

ReferralLoop is a healthcare referral coordination platform designed to improve communication between clinics and hospitals. It helps healthcare facilities track patient referrals from creation to consultation completion, ensuring that referral progress is visible and follow-ups are not overlooked.

## 🚨 Problem

When a patient is referred from one healthcare facility to another, the referring facility may not know whether the patient attended the consultation or received the required follow-up.

This can lead to:
- Poor communication between healthcare facilities.
- Missing referral updates.
- Delayed follow-ups.
- Incomplete referral journeys.
- Difficulty identifying unresolved referrals.

## 💡 Our Solution

ReferralLoop creates a connected referral workflow between referring clinics and receiving hospitals.

Using unique referral IDs and QR codes, authorised healthcare staff can access referral information, update progress and communicate consultation outcomes.

## ✨ Key Features

- **Role-Based Authentication:** Separate access for clinics, hospitals and administrators.
- **Digital Referral Creation:** Create and manage patient referrals.
- **QR-Based Tracking:** Generate unique QR codes for referrals.
- **Referral Status Tracking:** Monitor the referral journey.
- **Hospital Dashboard:** Manage incoming referrals and update progress.
- **Referral Abandonment Intelligence:** Identify unresolved referrals that require administrative follow-up.
- **Feedback System:** Share consultation outcomes with referring facilities.
- **Analytics Dashboard:** Monitor referral completion, pending cases and workflow performance.
- **Audit Logs:** Maintain a record of important actions.

## 🔄 How It Works

1. A clinic creates a digital patient referral.
2. ReferralLoop generates a unique referral ID and QR code.
3. The receiving hospital acknowledges the referral.
4. Hospital staff update appointment and consultation status.
5. The hospital submits consultation feedback.
6. The referring clinic receives the outcome.
7. The referral is marked as closed.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend |
| TypeScript | Type safety |
| Vite | Development and build |
| Tailwind CSS | UI styling |
| Supabase | Backend services |
| PostgreSQL | Database |
| Supabase Auth | Authentication |
| Recharts | Analytics |
| QRCode | QR generation |
| Vercel | Deployment |

## 🔐 Privacy and Security

- Role-based access control.
- Secure authentication.
- Database-level access policies.
- Protected referral information.
- Secure QR tokens.
- Consent tracking.
- Audit logging.

ReferralLoop is a coordination tool and does not make clinical decisions or replace professional medical judgement.

## 🚀 Getting Started

### Prerequisites
- Node.js
- npm
- Supabase account

### Installation

```bash
git clone https://github.com/YOUR_USERNAME/ReferralLoop.git

cd ReferralLoop

npm install
```

### Environment Setup

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

Use your Supabase project credentials. Never expose your service-role key.

### Database Setup

1. Create a Supabase project.
2. Open the Supabase SQL Editor.
3. Execute the SQL migration files from the `database/` directory.
4. Configure authentication and database security policies.
5. Add the environment variables.

### Run Locally

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

## 🌐 Deployment

Frontend deployment: Vercel

Backend and database: Supabase

Add the required environment variables to Vercel before deployment.

## 🎯 Project Objective

Our goal is to reduce communication gaps between healthcare facilities, improve referral visibility and help ensure that patients do not get lost between different stages of healthcare.

## 🏆 Hackathon

**Adaptics – Open Innovation Hackathon 2026**

**Category:** Healthcare & Medical

**Project:** ReferralLoop

## 📌 Future Scope

- Multilingual support.
- ABDM integration, subject to approval and technical compatibility.
- Advanced referral analytics.
- Expansion to more healthcare facilities.
- Additional patient follow-up capabilities.

## 👨‍💻 Developed By

**Rohit Sawant**

Built for the Adaptics Open Innovation Hackathon.

---

*ReferralLoop — Every referral deserves a follow-up.*