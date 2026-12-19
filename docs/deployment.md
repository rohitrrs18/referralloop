# ReferralLoop – Deployment Documentation

## 1. Overview

ReferralLoop is a web-based healthcare referral coordination platform built using React, TypeScript, Vite and Supabase.

The application is deployed using Vercel, while Supabase provides authentication and PostgreSQL database services.

## 2. Deployment Technology

| Component | Technology |
|---|---|
| Frontend | React + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Hosting | Vercel |
| Version Control | GitHub |

## 3. Prerequisites

Before deployment, ensure you have:

- Node.js and npm installed.
- A GitHub account.
- A Supabase account.
- A Vercel account.
- ReferralLoop source code.
- Required environment variables.

## 4. Local Development Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/referralloop.git
```

### Step 2: Navigate to the Project

```bash
cd referralloop
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file in the project root.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace the placeholders with your actual Supabase project values.

### Step 5: Start Development Server

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## 5. Supabase Configuration

### Step 1: Create a Supabase Project

1. Visit https://supabase.com.
2. Sign in to your account.
3. Create a new project.
4. Select a project name and database password.
5. Wait for the database to initialise.

### Step 2: Configure Database

1. Open the Supabase dashboard.
2. Navigate to SQL Editor.
3. Open the project's `database/schema.sql`.
4. Execute the SQL statements.
5. Verify that the required tables are created.

### Step 3: Configure Authentication

1. Open Authentication settings.
2. Enable the required email authentication method.
3. Configure the site URL and redirect URLs.
4. Verify registration, login and logout.

### Step 4: Configure Security

- Enable Row Level Security on protected tables.
- Apply appropriate database policies.
- Verify role-based access.
- Protect administrative privileges.
- Test access using separate user accounts.

## 6. GitHub Configuration

If the project is not already uploaded:

```bash
git init
git add .
git commit -m "Initial ReferralLoop implementation"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/referralloop.git
git push -u origin main
```

Ensure `.gitignore` excludes:

```gitignore
node_modules/
dist/
.env
.env.*
!.env.example
```

Never upload real credentials or service-role keys to GitHub.

## 7. Vercel Deployment

### Step 1: Open Vercel

Visit https://vercel.com and sign in.

### Step 2: Import Repository

1. Select **Add New Project**.
2. Import your ReferralLoop GitHub repository.
3. Select the repository.

### Step 3: Configure Build Settings

Use the following settings:

| Setting | Value |
|---|---|
| Framework | Vite |
| Build Command | npm run build |
| Output Directory | dist |
| Install Command | npm install |

### Step 4: Configure Environment Variables

Add the following variables in Vercel project settings:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Use the same project values configured locally.

### Step 5: Deploy

1. Review the configuration.
2. Click Deploy.
3. Wait for the build to complete.
4. Open the generated deployment URL.
5. Test the application.

## 8. React Router Configuration

Because ReferralLoop uses client-side routing, configure Vercel to redirect application routes to `index.html`.

Create a `vercel.json` file in the project root:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

This allows routes such as `/login`, `/dashboard` and `/referrals` to load correctly after refreshing the browser.

## 9. Deployment Verification

After deployment, verify the following:

- [ ] Landing page loads correctly.
- [ ] Registration works.
- [ ] Login and logout work.
- [ ] Supabase connection is successful.
- [ ] Clinic dashboard loads.
- [ ] Hospital dashboard loads.
- [ ] Admin dashboard loads.
- [ ] Referral creation works.
- [ ] QR code generation works.
- [ ] QR scanning works.
- [ ] Referral status updates are saved.
- [ ] Feedback submission works.
- [ ] Alerts display correctly.
- [ ] Analytics display actual database information.
- [ ] Protected routes work.
- [ ] RLS prevents unauthorised data access.
- [ ] Refreshing nested routes does not produce a 404 error.

Only mark a feature complete after testing it.

## 10. Continuous Deployment

Vercel can automatically deploy updates when changes are pushed to GitHub.

Typical workflow:

```text
Developer
    |
    v
Local Code Changes
    |
    v
Git Commit and Push
    |
    v
GitHub Repository
    |
    v
Vercel Build
    |
    v
Deployment
    |
    v
Updated ReferralLoop Website
```

## 11. Troubleshooting

| Problem | Possible Solution |
|---|---|
| Supabase connection error | Check environment variables |
| Build failure | Run npm run build locally |
| Blank page | Check browser console |
| Login failure | Verify Supabase Auth configuration |
| Database permission error | Review RLS policies |
| Nested route returns 404 | Verify vercel.json |
| QR scanner not working | Check camera permissions and HTTPS |
| Deployment not updating | Check GitHub commit and Vercel build logs |

## 12. Production Considerations

Before using ReferralLoop with real healthcare facilities:

- Complete security testing.
- Validate all database access policies.
- Establish consent and privacy procedures.
- Use synthetic data during demonstrations.
- Configure backups and recovery procedures.
- Monitor application errors.
- Review applicable healthcare and data protection requirements.
- Obtain necessary facility approvals.

A successful Vercel deployment does not automatically mean the platform is ready for clinical use.

## 13. Conclusion

ReferralLoop can be developed locally, connected to Supabase and deployed through Vercel.

GitHub provides source-code management, while Vercel supports automated deployments and Supabase manages authentication and database services.

**Deployment objective:** Make ReferralLoop accessible through a working web application that can be demonstrated and tested online.