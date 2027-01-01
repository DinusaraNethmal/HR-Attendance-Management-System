# LessTaxi HR & Attendance Management System

## Project Overview

### 1. Project Information

  -----------------------------------------------------------------------
  Item                                Details
  ----------------------------------- -----------------------------------
  Project name                        Mini HR & Attendance Management
                                      System

  Client / requesting organization    LessTaxi

  Assignment                          Software Engineer Trainee --
                                      Technical Assignment

  Project type                        Web application

  Planned technology stack            React.js with Vite, Node.js,
                                      Express.js, MongoDB Atlas and
                                      Mongoose

  Authentication                      JWT and bcrypt

  Version control                     Git and GitHub

  Target submission date              4 January 2027
  -----------------------------------------------------------------------

### 2. Project Background

Organizations need a way to maintain employee information and record the
time employees spend working. Managing these activities manually can
make it difficult to maintain consistent employee records, review
attendance, and calculate working hours.

This project will develop a small web-based Human Resources (HR) and
Attendance Management System for LessTaxi's technical assignment. The
application will allow an administrator to manage employee accounts and
review attendance reports. Employees will be able to securely record
their own working sessions and view their attendance history.

### 3. Project Objectives

The main objectives are to:

-   Provide secure login for administrators and employees.
-   Allow administrators to create and manage employee accounts.
-   Require employees to change their temporary password after their
    first successful login.
-   Allow employees to check in and check out to record working
    sessions.
-   Support multiple attendance sessions for one employee on the same
    day.
-   Allow employees to view their own attendance activity and history.
-   Allow administrators to review an employee's attendance for a
    selected month.
-   Calculate daily and monthly working hours from recorded attendance
    sessions.
-   Apply server-side validation and role-based access control.

### 4. Intended Users

The application has two main user roles.

#### 4.1 Administrator

The administrator is responsible for managing employee information and
reviewing attendance. The administrator will be able to:

-   Log in and log out.
-   Create employee accounts and generate temporary passwords.
-   View and search employee records.
-   Edit employee details.
-   Deactivate employee accounts.
-   Select an employee and month to view an attendance report.
-   Review daily attendance sessions and daily and monthly working-hour
    totals.

#### 4.2 Employee

An employee uses the application to record and review their own working
hours. The employee will be able to:

-   Log in and log out.
-   Change the temporary password after the first successful login.
-   Check in to start a work session.
-   Check out to complete an active work session.
-   View today's attendance activity.
-   View their own attendance history.

Employees must not be able to view or manage another employee's
attendance or access administrator-only functions.

### 5. Main System Features

The project will contain the following main feature areas:

1.  **Authentication and user accounts** -- Login, logout, temporary
    password handling, password changes and role-based access.
2.  **Employee management** -- Create, view, search, edit and deactivate
    employee records.
3.  **Employee attendance** -- Check-in, check-out, multiple daily
    sessions, today's activity and attendance history.
4.  **Attendance reporting** -- Employee and month selection, daily
    session details, daily working-hour totals and monthly working-hour
    totals.

### 6. Technology Stack

The planned technology stack is based on the technologies preferred in
the assignment.

  -----------------------------------------------------------------------
  Area                    Planned technology      Purpose
  ----------------------- ----------------------- -----------------------
  Frontend                React.js with Vite      Build the user
                                                  interface

  Styling                 Tailwind CSS            Create a responsive
                                                  interface

  Backend                 Node.js and Express.js  Implement server-side
                                                  logic and REST APIs

  Database                MongoDB Atlas           Store user and
                                                  attendance information

  ODM                     Mongoose                Define models and
                                                  interact with MongoDB

  Authentication          JSON Web Tokens (JWT)   Authenticate users and
                                                  protect API routes

  Password security       bcrypt                  Hash passwords securely

  API testing             Postman                 Test backend endpoints

  Version control         Git and GitHub          Track and manage
                                                  source-code changes

  Frontend hosting        Vercel (planned)        Host the frontend

  Backend hosting         Render (planned)        Host the backend
  -----------------------------------------------------------------------

The final hosting arrangement may be adjusted if a suitable alternative
is required.

### 7. Project Scope

#### 7.1 Included in Scope

The required project scope includes:

-   Administrator and employee login and logout.
-   Administrator-created employee accounts.
-   Temporary password generation and first-login password change.
-   Employee record management, including deactivation.
-   Employee-name search.
-   Role-based access restrictions.
-   Employee check-in and check-out.
-   Multiple work sessions on the same day.
-   Today's attendance activity and personal attendance history.
-   Monthly attendance reports for an administrator-selected employee.
-   Daily and monthly working-hour calculations.
-   Server-side validation and clear error handling.
-   Responsive and user-friendly screens.

#### 7.2 Excluded from Scope

The following are not required for the core assignment and will not be
treated as essential deliverables:

-   GPS or employee location tracking.
-   Leave management.
-   Payroll processing.
-   Employee performance management.
-   Automatic email delivery of credentials.
-   CSV or PDF report export.
-   Salary calculations.

Some of these are mentioned as optional or bonus features in the
assignment. They may only be considered after all required features are
completed.

### 8. Security and Quality Considerations

The application will be designed with the following considerations:

-   Passwords will be stored as secure hashes rather than plain text.
-   Secret values and database credentials will be kept in environment
    variables and excluded from source control.
-   Protected API routes will use authentication middleware.
-   Role-based authorization will restrict administrator and employee
    functions.
-   The backend will validate incoming data rather than relying only on
    frontend validation.
-   Employees will only be able to access their own attendance records.
-   Deactivated employee accounts will not be allowed to log in.
-   Errors will be handled with appropriate and understandable
    responses.
-   The codebase will be organized and maintained using meaningful Git
    commits.

### 9. Key Business Rules

The system will follow these core rules:

-   Only an administrator can create employee accounts.
-   Employee email addresses must be unique.
-   Employees must change their temporary password after their first
    successful login.
-   An employee cannot check in while they already have an active
    attendance session.
-   An employee cannot check out when they do not have an active
    session.
-   After completing a session, an employee may check in again to create
    another session on the same day.
-   Check-in and check-out timestamps must be recorded by the
    backend/server.
-   Each work session must be retained so that multiple sessions can be
    calculated correctly.
-   Daily working hours are calculated from the employee's completed
    sessions for that day.
-   Monthly working hours are calculated from the daily totals in the
    selected month.
-   Employees cannot access other employees' attendance records.
-   Only administrators can access employee management and attendance
    reports.

### 10. Assumptions and Decisions to Confirm

The assignment does not specify every implementation detail. The
following are proposed decisions and should be treated as project
assumptions unless confirmed otherwise:

-   An initial administrator account will be created through a
    controlled setup or seed process.
-   Employee IDs will be generated uniquely by the system.
-   Temporary passwords will be randomly generated and shown to the
    administrator when an account is created. They will be stored only
    as hashes.
-   Attendance timestamps will be stored as date-time values and
    displayed using the intended local timezone.
-   An attendance session without a check-out time will remain open
    until the employee checks out. The system will not invent an
    automatic check-out time.
-   Deactivating an employee will preserve their existing employee and
    attendance records.
-   The application will use the Sri Lankan timezone for attendance-day
    grouping and report display, unless the client specifies another
    timezone.

### 11. Expected Deliverables

The expected submission items are:

-   A working web application.
-   A GitHub repository accessible to the review team.
-   A live application URL, if deployed.
-   Working sample administrator and employee login credentials using
    test accounts.
-   Screenshots showing the main screens and workflows.
-   A README file containing installation steps, required
    environment-variable names and instructions for running the project.

### 12. Project Success Criteria

The project will be considered successful when:

-   Administrators and employees can log in and access only the
    functions allowed for their roles.
-   Administrators can create, view, search, edit and deactivate
    employee records.
-   Employees can change their temporary password and manage their own
    attendance sessions.
-   The system prevents invalid check-in and check-out operations on the
    backend.
-   Multiple sessions on the same day are recorded and calculated
    correctly.
-   Administrators can view accurate daily sessions and working-hour
    totals for a selected employee and month.
-   The application is usable, responsive, documented and available for
    review.

------------------------------------------------------------------------

**Document note:** This overview is based on the LessTaxi Software
Engineer Trainee Technical Assignment. Implementation choices and
assumptions are identified separately from the assignment's mandatory
requirements.
