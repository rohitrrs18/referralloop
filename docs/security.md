# ReferralLoop – Security Documentation

## 1. Overview

ReferralLoop handles healthcare referral information exchanged between clinics and hospitals. Security and privacy are essential to protect patient information and prevent unauthorised access.

The application follows a security-by-design approach using authentication, role-based access control, database security policies and data minimisation.

## 2. Security Objectives

- Protect patient and referral information.
- Prevent unauthorised access.
- Restrict data access according to user roles and facilities.
- Maintain traceability of important activities.
- Protect referral QR codes from misuse.
- Reduce exposure of sensitive information.

## 3. Authentication

**Technology:** Supabase Authentication.

Authentication features include:

- Email and password registration.
- Secure login and logout.
- Session management.
- Password reset functionality.
- Protected application routes.

Each authenticated user is associated with a profile record.

The application must verify the authenticated session before allowing access to protected pages.

## 4. Role-Based Access Control (RBAC)

ReferralLoop supports three user roles.

| Role | Access |
|---|---|
| Clinic | Create and monitor referrals from its facility |
| Hospital | View and process referrals assigned to its facility |
| Admin | Manage authorised facilities and monitor platform activity |

### Access Restrictions

**Clinic users**
- Cannot access unrelated facility records.
- Cannot modify hospital-only consultation feedback.
- Cannot grant themselves administrative privileges.

**Hospital users**
- Can access referrals assigned to their facility.
- Can update permitted referral statuses.
- Cannot access unrelated hospital records.

**Administrators**
- Can perform authorised management operations.
- Administrative privileges must be assigned through a trusted process.
- All important administrative actions should be logged.

## 5. Database Security

**Technology:** PostgreSQL with Supabase Row Level Security (RLS).

RLS policies enforce access restrictions at the database level.

Security requirements:

- Enable RLS on every table containing protected application data.
- Verify the authenticated user's role and facility association.
- Restrict read, insert, update and delete operations.
- Prevent users from changing their own role or facility permissions.
- Restrict audit-log access.
- Test policies using separate clinic, hospital and administrator accounts.

Frontend route protection alone is not sufficient security.

## 6. Patient Data Protection

ReferralLoop follows the principle of data minimisation.

Security measures:

- Collect only information required for referral coordination.
- Avoid storing unnecessary medical information.
- Restrict patient information to authorised users.
- Do not expose sensitive details in public URLs.
- Do not store patient information in browser logs.
- Avoid including patient details in analytics or error messages.
- Use secure HTTPS connections.

For demonstration purposes, synthetic patient data should be used instead of real patient records.

## 7. QR Code Security

QR codes help identify and retrieve referral records.

They must not contain:
- Patient names.
- Phone numbers.
- Medical conditions.
- Consultation notes.
- Other personally identifiable information.

### Recommended Security Process

1. Generate a cryptographically secure random token.
2. Store only the token hash in the database.
3. Encode the original token in the QR code.
4. Verify the token when scanned.
5. Require authentication and authorisation before displaying referral information.
6. Support token expiry or revocation where required.

A QR code is an identifier, not proof of permission to access patient information.

## 8. Environment Variable Security

Supabase credentials must be handled carefully.

Example `.env`:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Security rules:

- Never upload `.env` to GitHub.
- Include `.env` in `.gitignore`.
- Keep `.env.example` free of real credentials.
- Never expose Supabase service-role keys in frontend code.
- Store privileged secrets only in secure server-side environments.

The Supabase anon/publishable key is designed for client use, but it must be protected by correctly configured RLS policies.

## 9. Input Validation

Input validation is performed before submitting application data.

The application should validate:

- Required fields.
- Email formats.
- Phone number formats.
- Patient age ranges.
- Referral priority values.
- Referral status transitions.
- Text field length limits.
- QR token format.

Validation should be performed on both the frontend and trusted backend/database layers.

Use parameterised database operations through the Supabase client rather than constructing SQL from user input.

## 10. Audit Logging

Important application activities should be recorded.

Examples:

- Referral creation.
- Referral status changes.
- Referral rejection.
- Feedback submission.
- Facility management.
- Administrative actions.

Audit records should include:

| Field | Purpose |
|---|---|
| User ID | Identifies the responsible user |
| Action | Describes the activity |
| Entity Type | Identifies the affected record type |
| Entity ID | Identifies the affected record |
| Timestamp | Records when the action occurred |

Audit records should not unnecessarily duplicate sensitive patient information.

Normal application users should not be able to modify or delete audit records.

## 11. Session and Application Security

Recommended measures:

- Use Supabase-managed authentication sessions.
- Protect authenticated routes.
- Handle expired sessions.
- Avoid storing sensitive information in localStorage.
- Prevent unauthorised role changes.
- Use secure dependency versions.
- Avoid exposing internal error details.
- Apply rate limits to sensitive operations where supported.
- Use appropriate security headers in deployment.

## 12. Threats and Mitigation

| Potential Threat | Mitigation |
|---|---|
| Unauthorised access | Authentication and RLS |
| Cross-facility data exposure | Facility-level access policies |
| QR code misuse | Random tokens and access verification |
| Role manipulation | Trusted role assignment |
| Credential exposure | Environment variable protection |
| Invalid input | Frontend and database validation |
| Data modification | Permission checks and audit logs |
| Duplicate alerts | Database constraints and alert checks |
| Session misuse | Secure session handling |

## 13. Privacy and Compliance Considerations

ReferralLoop is a prototype and should not be considered automatically compliant with healthcare regulations.

Before real-world deployment:

- Obtain appropriate patient consent.
- Review applicable Indian data protection requirements, including the Digital Personal Data Protection Act, 2023 and applicable rules.
- Establish agreements with participating healthcare facilities.
- Define data retention and deletion policies.
- Conduct security testing.
- Review access permissions.
- Establish an incident response process.
- Obtain appropriate legal and security review.

Any ABDM integration must follow the applicable onboarding, approval and technical requirements.

## 14. Security Testing Checklist

- [ ] Login and logout work correctly.
- [ ] Protected routes reject unauthenticated users.
- [ ] Clinic users cannot access unrelated referrals.
- [ ] Hospital users cannot access unrelated facility records.
- [ ] Users cannot assign themselves admin privileges.
- [ ] RLS is enabled on protected tables.
- [ ] QR codes do not expose patient information.
- [ ] Invalid inputs are rejected.
- [ ] Environment secrets are excluded from GitHub.
- [ ] Audit logs record important operations.
- [ ] Expired or invalid sessions are handled correctly.
- [ ] Database permissions are tested using different roles.

## 15. Security Limitations

The security of ReferralLoop depends on correct configuration and implementation.

Potential limitations include:

- Incorrect RLS policies.
- Misconfigured Supabase permissions.
- Exposed credentials.
- Incomplete audit logging.
- Weak QR token handling.
- Insufficient security testing.

These risks must be addressed before using real patient information.

## 16. Conclusion

ReferralLoop aims to protect healthcare referral information through authentication, role-based permissions, database-level security, QR token protection and audit logging.

Security is treated as a core part of the platform rather than an optional feature.

**Our objective is to make referral coordination more transparent without compromising patient privacy.**