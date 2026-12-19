# ReferralLoop – Testing Documentation

## 1. Overview

ReferralLoop undergoes functional, integration, security, usability and deployment testing to verify that its healthcare referral coordination workflows operate correctly.

Testing focuses on the three primary user roles: clinics, hospitals and administrators.

All demonstration testing uses synthetic patient information.

## 2. Testing Objectives

- Verify all major application features.
- Validate authentication and role-based access.
- Ensure referral records are stored correctly.
- Verify QR generation and scanning.
- Test referral status tracking.
- Validate feedback and alert functionality.
- Identify application errors.
- Verify deployment reliability.

## 3. Testing Environment

| Component | Technology |
|---|---|
| Frontend | React + TypeScript |
| Build Tool | Vite |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Browser | Chrome, Firefox, Edge |
| Hosting | Vercel |
| Version Control | GitHub |

## 4. Testing Methodologies

### 4.1 Functional Testing

Verifies that application features behave according to their requirements.

The following features are covered:

- User registration and login.
- User logout.
- Referral creation.
- Referral identification.
- QR code generation.
- QR code scanning.
- Referral status updates.
- Appointment scheduling.
- Patient attendance updates.
- Consultation feedback.
- Alert generation.
- Analytics display.

### 4.2 Integration Testing

Verifies communication between application modules.

Testing covers:

- React application and Supabase connectivity.
- Authentication and protected routes.
- Referral services and PostgreSQL.
- QR scanning and referral retrieval.
- Feedback services and referral records.
- Alert services and referral status.
- Analytics services and database records.

### 4.3 Security Testing

Evaluates protection against unauthorised access.

Testing covers:

- Unauthenticated dashboard access.
- Clinic access to unrelated referrals.
- Hospital access to unrelated facility records.
- Unauthorised administrator privileges.
- Invalid QR token access.
- Database Row Level Security policies.
- Session expiration and access restrictions.

### 4.4 Interface Testing

Verifies usability and visual consistency.

Testing covers:

- Dashboard navigation.
- Responsive layouts.
- Form validation.
- Loading indicators.
- Error messages.
- Modal interactions.
- Empty states.
- Mobile compatibility.

### 4.5 Deployment Testing

Verifies application behaviour after deployment.

Testing covers:

- Website availability.
- Supabase connectivity.
- Authentication redirects.
- Nested route navigation.
- Browser refresh behaviour.
- QR scanner camera permissions.
- Production environment configuration.

## 5. Functional Test Scenarios

| ID | Test Scenario | Expected Behaviour |
|---|---|---|
| TC01 | Register a new user | Account is created successfully |
| TC02 | Login with valid credentials | User is authenticated |
| TC03 | Login with invalid credentials | Error message appears |
| TC04 | Logout | User session ends |
| TC05 | Open dashboard without login | Access is denied |
| TC06 | Create a referral | Referral is saved |
| TC07 | Submit incomplete form | Validation errors appear |
| TC08 | Generate QR code | Referral QR is generated |
| TC09 | Scan valid QR code | Correct referral is identified |
| TC10 | Scan invalid QR code | Access is rejected |
| TC11 | Hospital acknowledges referral | Status is updated |
| TC12 | Schedule appointment | Appointment information is saved |
| TC13 | Update attendance | Attendance status is updated |
| TC14 | Submit consultation feedback | Feedback is stored |
| TC15 | Trigger overdue condition | Appropriate alert is generated |
| TC16 | Resolve an alert | Alert is marked resolved |
| TC17 | Open analytics dashboard | Statistics are retrieved |
| TC18 | Refresh nested application route | Correct page loads |

## 6. Role-Based Access Testing

| User Role | Scenario | Expected Behaviour |
|---|---|---|
| Clinic | Create referral | Permitted |
| Clinic | View own facility referrals | Permitted |
| Clinic | View unrelated facility referrals | Restricted |
| Hospital | View assigned referrals | Permitted |
| Hospital | Update permitted referral status | Permitted |
| Hospital | Access unrelated hospital records | Restricted |
| Normal User | Assign administrator role to themselves | Restricted |
| Admin | Manage authorised facilities | Permitted |

## 7. Database Testing

Database testing verifies data integrity and access permissions.

The following areas are covered:

- User profiles are linked to authenticated accounts.
- Facility records maintain valid relationships.
- Referral records are stored correctly.
- Referral identifiers remain unique.
- Status history records referral changes.
- Feedback references the correct referral.
- Alerts reference valid referral records.
- Invalid database operations are rejected.
- RLS policies restrict unauthorised access.
- Related records maintain referential integrity.

## 8. QR Code Testing

QR functionality is tested to ensure secure referral identification.

| Scenario | Expected Behaviour |
|---|---|
| Generate QR for valid referral | QR code is displayed |
| Scan generated QR | Correct referral is identified |
| Scan malformed QR | Error is displayed |
| Scan invalid token | Access is rejected |
| Scan expired or revoked token | Access is rejected |
| Access without permission | Referral details remain protected |

QR codes must not expose patient names, medical conditions or other sensitive information.

## 9. Referral Abandonment Intelligence Testing

The alert module is tested using predefined administrative rules.

| Condition | Expected Alert |
|---|---|
| Referral remains unacknowledged | Pending acknowledgement |
| Appointment is not scheduled | Appointment pending |
| Attendance is not confirmed | Attendance pending |
| Feedback is missing | Feedback pending |
| Referral exceeds configured deadline | Delayed referral |

The system should prevent duplicate active alerts for the same condition and correctly update resolved alerts.

The module performs administrative workflow monitoring, not clinical diagnosis.

## 10. Performance Testing

Performance testing evaluates application responsiveness under different usage conditions.

Areas include:

- Dashboard loading.
- Referral retrieval.
- Search and filtering.
- Database query performance.
- QR generation.
- Analytics loading.
- Mobile responsiveness.

Pagination and database indexing help support larger datasets.

## 11. Error Handling Testing

The application should respond appropriately to unexpected conditions.

| Scenario | Expected Behaviour |
|---|---|
| Internet connection lost | Connection error displayed |
| Supabase unavailable | Service error displayed |
| Invalid form input | Validation message displayed |
| Expired session | User redirected to login |
| Missing referral | Not-found message displayed |
| Database operation fails | Failure message displayed |
| Camera permission denied | Permission guidance displayed |

Sensitive internal error details should never be exposed to ordinary users.

## 12. Testing Tools

The following tools support the testing process:

- **Browser Developer Tools:** Inspect application errors and network requests.
- **Supabase Dashboard:** Verify database records, authentication and RLS policies.
- **Postman:** Test supported API endpoints.
- **Chrome DevTools:** Inspect responsive layouts and browser behaviour.
- **GitHub:** Maintain source code and track development changes.
- **Vercel:** Review deployment and build logs.

## 13. Known Testing Limitations

- Synthetic data cannot fully represent real healthcare workflows.
- Large-scale performance requires dedicated load testing.
- Security depends on correctly configured database policies.
- Actual healthcare workflows require validation with participating facilities.
- Browser compatibility depends on the devices and browsers tested.

## 14. Conclusion

ReferralLoop testing focuses on ensuring reliable referral creation, tracking, hospital coordination, feedback exchange and unresolved-referral monitoring.

Functional, integration, security, interface and deployment testing help identify issues before wider adoption.

**The goal is to ensure that referrals remain traceable throughout the coordination process and their recorded outcomes are communicated to the referring facility.**