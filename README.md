Employee Leave Management System 📅
A centralized online platform that makes it easier to request, approve, and monitor employee leaves. This system ensures efficiency and transparency for management and staff by substituting an automated workflow for manual paperwork.


Features of
User Roles: Different dashboards for managers and coordinators (to approve or reject) and employees (to request leave).
Leave Request System: Supports both full-day and time-based leave requests, such as those made after 1 PM.
Real-time Status Tracking: Workers can keep an eye on the Pending, Approved, and Rejected statuses of their requests.
Automated Email Notifications: Notifies managers or class coordinators automatically whenever a new request is made.
Leave History: A special log where users can examine their previous leave and attendance records.


🛠️ Tech Stack Frontend: Next.js and React.
Backend: Express and Node.js.
Database: Firebase or SQL (to store leave balances and user data).
Authentication: For safe login, use Firebase Auth or JWT.


📋 How It Works
Login: Users log in depending on their role: Employee or Coordinator.
Submit Request: An employee will fill in a form indicating the date and reason for requesting leave (e.g., leaving after 1 PM for college issues).
Approval Workflow: The request is then forwarded to the corresponding coordinator for review and status update.
Logging: Once approved, the leave is automatically subtracted from the user’s account and logged into the database.


🛡️ Use Cases
Corporate Offices: Used for handling annual and sick leaves for multiple employees at once.
Educational Institutions: Used for handling leave requests for students and logging them with their respective class coordinators.
Small Businesses: Used for handling leaves for multiple employees at once without incurring extra costs for HR software.
