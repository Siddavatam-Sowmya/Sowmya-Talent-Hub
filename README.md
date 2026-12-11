Talent Hub – Student Activity Management System
Talent Hub is a web application for managing campus activities and events. It provides a React-based user interface and a Java Spring Boot REST API backed by a MySQL relational database. The repository also includes a Node.js/Express server used to serve the application and forward API requests to the Spring Boot service when configured.
Technology Stack
- Frontend: React 19, Vite, JavaScript, Tailwind CSS, Lucide React
- Application server / API proxy: Node.js, Express
- Backend API: Java 17+, Spring Boot, Spring Data JPA, Hibernate
- Database: MySQL 8.0+
- Build tools: npm and Maven
Main Features
- Student and administrator authentication flows
- Campus activity and club management
- Campus event management and event registration
- Activity registrations
- Participation records and tracking
- Notifications
- REST API backed by MySQL entities and repositories
Feature availability depends on the configured backend and database. The sample SQL data is for development/demo use.

Repository Structure
.
├── backend/                 # Java Spring Boot application
│   ├── pom.xml
│   └── src/main/
│       ├── java/             # Controllers, entities, repositories, services
│       └── resources/
│           └── application.properties
├── database/
│   ├── schema.sql            # Creates the database and relational tables
│   └── seed.sql              # Inserts sample/demo records
├── public/                   # Static public assets
├── src/                      # React application source
├── server.js                 # Node.js/Express app server and API proxy
├── package.json              # Frontend/server dependencies and scripts
└── .env.example              # Example environment variables
Prerequisites
Install the following before running the project:
- Node.js and npm
- Java 17 or later
- Maven
- MySQL Server 8.0 or later
- MySQL Workbench (recommended for running the SQL scripts)
1. Set Up the MySQL Database
1. Start your local MySQL server and open MySQL Workbench.
2. Connect to your MySQL instance (the default project configuration uses localhost:3306).
3. Open database/schema.sql and execute it. This creates the campus_activities_db database and its tables.
4. Open database/seed.sql and execute it to insert the sample administrator, student, activity, event, registration, participation, and notification records.
Important: Review the SQL scripts before executing them. The schema script contains table-drop/recreate statements and can delete existing data in those tables. Back up any data you need to keep. Seed records are sample data, not production accounts.
2. Configure the Spring Boot Backend
The backend reads its database settings from environment variables, with defaults defined in backend/src/main/resources/application.properties.

PowerShell example:
$env:MYSQL_USER="root"
$env:MYSQL_PASSWORD="your_mysql_password"
Replace your_mysql_password with the password for your local MySQL account. Do not commit real credentials to GitHub.
3. Start the Spring Boot Backend
From the repository root:
cd backend
mvn spring-boot:run
The backend is configured for port 8080; its API base URL is:
http://localhost:8080/api
Keep this terminal running while using the application.
4. Install and Start the React / Express Application
Open a second terminal at the repository root (the folder containing package.json). Install dependencies:
npm install
If npm reports a peer-dependency resolution conflict for the versions declared in this repository, use:
npm install --legacy-peer-deps
Then configure the Express server to forward API requests to Spring Boot and start the application:
$env:SPRING_BOOT_API_URL="http://localhost:8080"
npm run dev
Open the local URL printed in the terminal in Microsoft Edge or Chrome. Keep both the Spring Boot and Node.js terminals running. If the printed port differs from an example or previous run, use the URL shown in your terminal.
Environment Variables
Variable	Purpose
MYSQL_USER	MySQL username for Spring Boot
MYSQL_PASSWORD	MySQL password for Spring Boot
SPRING_BOOT_API_URL	Spring Boot base URL used by the Node.js server for API forwarding
ADMIN_PASSCODE	Admin passcode used by the app where configured; keep it private
GEMINI_API_KEY	Optional/feature-specific Gemini API key if AI functionality is enabled


Use .env.example as a reference where applicable. Never publish .env files, passwords, API keys, or real credentials.
Troubleshooting
- Cannot find package 'express': Run the dependency installation command from the repository root, where package.json is located. If npm reports the peer-dependency conflict, retry with npm install --legacy-peer-deps.
- Cannot connect to MySQL: Confirm the MySQL service is running, the database scripts have been executed, and MYSQL_USER / MYSQL_PASSWORD match your local MySQL credentials.
- Backend API unavailable: Start Spring Boot first and verify it is running on port 8080. Then start the Node.js server with SPRING_BOOT_API_URL set.
- Port already in use: Stop the older process using that port or use the port reported by the newly started server.
Notes
- The database seed file contains demo records. Review authentication/password handling before using any seeded account.
- This project is intended for learning, demonstration, and further development. Configure secure authentication, authorization, secrets, and production database settings before deployment.
