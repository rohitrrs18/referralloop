# ReferralLoop – System Architecture

## 1. Project Overview

**ReferralLoop** is a healthcare referral coordination platform that connects referring clinics and receiving hospitals.

It tracks patient referrals from creation to consultation completion and feedback delivery, helping healthcare facilities identify unresolved referrals and improve continuity of care.

**Tagline:** Ensuring No Patient Gets Lost Between Healthcare Facilities.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| QR Generation | QRCode library |
| Analytics | Recharts |
| Deployment | Vercel |
| Version Control | GitHub |

## 3. System Architecture

ReferralLoop follows a client-server architecture.

### Architecture Layers

**Presentation Layer**
- React components
- Dashboard layouts
- Forms and input validation
- Referral tracking interface
- Analytics visualisations

**Application Layer**
- Authentication management
- Referral creation and processing
- QR code generation and verification
- Referral status tracking
- Feedback management
- Alert detection
- Analytics calculations

**Backend Layer**
- Supabase Authentication
- Supabase database APIs
- PostgreSQL
- Row Level Security
- Database constraints and policies

**Deployment Layer**
- Vercel hosting
- Supabase backend
- GitHub repository

### Architecture Diagram

```mermaid
flowchart TD
    A[Clinic User]
    B[Hospital User]
    C[Admin User]

    A --> D[ReferralLoop Web Application]
    B --> D
    C --> D

    D --> E[React + TypeScript]
    E --> F[Authentication]
    E --> G[Referral Management]
    E --> H[QR Generation]
    E --> I[Status Tracking]
    E --> J[Feedback and Analytics]

    F --> K[Supabase]
    G --> K
    H --> K
    I --> K
    J --> K

    K --> L[(PostgreSQL)]
    K --> M[Row Level Security]
```

## 4. Directory Structure

The application is organised into the following modules:

### public/
Contains static public assets such as the application favicon.

### src/components/
Reusable interface components.

**ui/**
- Badge.tsx – Status and category badges.
- Button.tsx – Reusable buttons.
- Card.tsx – Card containers.
- EmptyState.tsx – Empty data displays.
- Input.tsx – Form input component.
- Modal.tsx – Dialog windows.
- Select.tsx – Dropdown selection.
- Spinner.tsx – Loading indicator.
- StatCard.tsx – Dashboard statistics.
- Textarea.tsx – Multiline input.

Other components:
- PriorityBadge.tsx – Referral priority indicator.
- ProtectedRoute.tsx – Route protection.
- StatusBadge.tsx – Referral status indicator.
- StatusTimeline.tsx – Referral progress timeline.

### src/contexts/
Contains shared application state.

- AuthContext.tsx – Manages authentication state and user information.

### src/layouts/
Contains reusable page layouts.

- DashboardLayout.tsx – Common dashboard structure and navigation.

### src/lib/
Contains core configuration and helper functions.

- supabase.ts – Supabase client configuration.
- utils.ts – Shared utility functions.

### src/pages/
Contains application screens.

| File | Purpose |
|---|---|
| Landing.tsx | Public landing page |
| Login.tsx | User login |
| Register.tsx | User registration |
| ClinicDashboard.tsx | Clinic dashboard |
| HospitalDashboard.tsx | Hospital dashboard |
| AdminDashboard.tsx | Admin dashboard |
| AdminFacilities.tsx | Facility management |
| AdminReferrals.tsx | Referral administration |
| CreateReferral.tsx | Referral creation |
| ReferralDetails.tsx | Referral information |
| QRScan.tsx | QR scanning |
| AlertsPage.tsx | Unresolved referral alerts |
| AnalyticsPage.tsx | Performance analytics |
| Settings.tsx | User settings |

### src/services/
Contains backend communication and business logic.

- authService.ts – Authentication operations.
- facilityService.ts – Facility management.
- referralService.ts – Referral operations.
- feedbackService.ts – Feedback management.
- alertService.ts – Unresolved referral monitoring.
- analyticsService.ts – Analytics calculations.

### src/types/
- index.ts – Shared TypeScript interfaces and application types.

### src/utils/
- validation.ts – Input and form validation.

### Root application files

- App.tsx – Main application routes.
- main.tsx – React application entry point.
- index.css – Global styling.

## 5. User Roles

### Clinic / Referring Facility
- Create referrals.
- Generate QR codes.
- Track referral progress.
- Monitor unresolved referrals.
- Receive hospital feedback.
- View analytics.

### Hospital / Receiving Facility
- View incoming referrals.
- Acknowledge or reject referrals.
- Schedule appointments.
- Update patient attendance.
- Record consultation completion.
- Send feedback.

### Administrator
- Manage facilities.
- Monitor users.
- Review referrals.
- Monitor platform activity.

## 6. Referral Workflow

The referral lifecycle follows this sequence:

1. Created
2. Sent
3. Acknowledged
4. Appointment Scheduled
5. Patient Attended
6. Consultation Completed
7. Feedback Sent
8. Closed

Additional statuses:
- Rejected
- Cancelled

Every status update should be recorded with a timestamp and responsible user.

### Workflow Diagram

```mermaid
flowchart TD
    A[Clinic Creates Referral]
    B[Unique Referral ID and QR Generated]
    C[Hospital Receives Referral]
    D{Acknowledged?}
    E[Referral Rejected]
    F[Appointment Scheduled]
    G[Patient Attendance Updated]
    H[Consultation Completed]
    I[Feedback Sent to Clinic]
    J[Referral Closed]

    A --> B --> C --> D
    D -->|No| E
    D -->|Yes| F --> G --> H --> I --> J
```

## 7. Database Architecture

The database is hosted on Supabase PostgreSQL.

The `database/schema.sql` file contains the database schema and initial security policies.

Main tables:

| Table | Purpose |
|---|---|
| profiles | User profiles and roles |
| facilities | Healthcare facility information |
| referrals | Referral records |
| referral_status_history | Status history |
| referral_feedback | Consultation feedback |
| referral_alerts | Unresolved referral alerts |
| audit_logs | Activity records |

### Relationships

- Facilities can contain multiple user profiles.
- Clinics can create multiple referrals.
- Hospitals can receive multiple referrals.
- Referrals can have multiple status history entries.
- Referrals can have associated feedback and alerts.
- User activities can be recorded in audit logs.

## 8. Referral Abandonment Intelligence

This module identifies referral workflows that may require administrative follow-up.

It checks for:
- Referrals not acknowledged within a configured period.
- Referrals without scheduled appointments.
- Unconfirmed patient attendance.
- Missing consultation feedback.
- Referrals exceeding configured deadlines.

The system creates alerts for authorised staff to review.

It uses rule-based logic and does not make medical or diagnostic decisions.

## 9. Data Flow

### Referral Creation

1. Clinic user logs in.
2. Referral form is completed.
3. Frontend validates the data.
4. Referral service submits the request.
5. Supabase verifies database permissions.
6. PostgreSQL stores the referral.
7. A unique referral identifier and QR token are associated with it.
8. Dashboard displays the new referral.

### Hospital Processing

1. Hospital user logs in.
2. Incoming referrals are retrieved.
3. Hospital acknowledges or rejects a referral.
4. Status changes are saved.
5. Referral history is updated.
6. Clinic can view the latest status.

### Feedback Processing

1. Hospital records consultation outcome.
2. Feedback is submitted.
3. Database stores the feedback.
4. Referring clinic retrieves the feedback.
5. Referral is closed when the required workflow conditions are satisfied.

## 10. Security Architecture

Security is enforced at both application and database levels.

**Authentication**
- Supabase Auth.
- Protected application routes.
- Session management.

**Authorisation**
- Role-based permissions.
- Facility-level data access.
- PostgreSQL Row Level Security.

**Data Protection**
- Secure QR tokens.
- Consent tracking.
- Minimal patient data collection.
- Audit logs.
- HTTPS deployment.

Users must not be able to grant themselves administrator privileges.

Sensitive referral information must never be exposed through QR codes or public URLs.

## 11. Deployment Architecture

```mermaid
flowchart TD
    A[User Browser] --> B[Vercel]
    B --> C[React Application]
    C --> D[Supabase Auth]
    C --> E[Supabase APIs]
    E --> F[(PostgreSQL Database)]
    G[GitHub Repository] --> B
```

Deployment steps:

1. Upload source code to GitHub.
2. Create a Supabase project.
3. Execute `database/schema.sql`.
4. Configure authentication and security policies.
5. Connect GitHub to Vercel.
6. Configure environment variables.
7. Deploy the application.
8. Test all user roles and workflows.

## 12. Limitations and Future Scope

### Current Constraints
- Internet access is required for online synchronisation.
- Accurate tracking depends on staff updating referral statuses.
- Healthcare facilities must participate.
- Production deployment requires privacy and security validation.

### Future Scope
- Multilingual interface.
- ABDM integration, subject to approval and compatibility.
- Additional healthcare facility integrations.
- Advanced referral analytics.
- Approved patient notification channels.

## 13. Conclusion

ReferralLoop provides a digital coordination system for healthcare referrals. By connecting clinics and hospitals, tracking referral progress, identifying unresolved cases and enabling feedback, it aims to improve communication and continuity of care.

**A referral should not end when it is issued. It should end when its outcome is communicated.**