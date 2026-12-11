# QuadLedger Java Spring Boot + MySQL Workbench Setup

## 1. Initialize MySQL Database in MySQL Workbench
1. Open **MySQL Workbench** and connect to your local MySQL 8.0 server (`localhost:3306`).
2. Open and execute `/database/schema.sql` to create `campus_activities_db` and all 7 relational tables with foreign keys.
3. Open and execute `/database/seed.sql` to load sample admins, students, activities, events, registrations, participation records, and notifications.

## 2. Configure Database Credentials
Update `src/main/resources/application.properties` or set environment variables:
```bash
export MYSQL_USER=root
export MYSQL_PASSWORD=your_mysql_password
```

## 3. Run the Spring Boot Backend
```bash
cd backend
mvn spring-boot:run
```
The REST API will start on `http://localhost:8080/api`.

## 4. Connect the React Frontend
To proxy `/api/*` directly from the React dev server to Spring Boot on port 8080:
```bash
SPRING_BOOT_API_URL=http://localhost:8080 npm run dev
```
