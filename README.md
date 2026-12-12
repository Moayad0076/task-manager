# Task & Project Management System

A full-stack task and project management system for teams: manage projects, assign tasks, and track progress.

## Tech Stack

- **Database:** SQL Server + SSMS
- **Backend:** ASP.NET Core Web API (.NET 10), Entity Framework Core
- **API Docs:** Swagger

## Project Structure

task-manager/
database/
01-create-tables.sql # Tables, relationships (PK/FK), seed data
02-queries.sql # CRUD, JOIN, GROUP BY, HAVING, Indexes
TaskManager.API/ # ASP.NET Core Web API

## Database Tables

Roles, Users, Projects, ProjectMembers, Tasks, TaskStatus, Priorities

## API Endpoints

| Method | Endpoint                                      | Description                                       |
| ------ | --------------------------------------------- | ------------------------------------------------- |
| GET    | /api/Projects                                 | Get all projects                                  |
| GET    | /api/Projects/{id}                            | Get project by id                                 |
| POST   | /api/Projects                                 | Create project                                    |
| PUT    | /api/Projects/{id}                            | Update project                                    |
| DELETE | /api/Projects/{id}                            | Delete project (and its tasks)                    |
| GET    | /api/Tasks?projectId=&statusId=&assignedToId= | Get tasks (with filters)                          |
| GET    | /api/Tasks/{id}                               | Get task by id                                    |
| POST   | /api/Tasks                                    | Create task                                       |
| PUT    | /api/Tasks/{id}                               | Update task                                       |
| PATCH  | /api/Tasks/{id}/status/{statusId}             | Change task status                                |
| DELETE | /api/Tasks/{id}                               | Delete task                                       |
| POST   | /api/Auth/register                            | Register a new user (password hashed with BCrypt) |
| POST   | /api/Auth/login                               | Login and get JWT token                           |

## How to Run

1. Run `database/01-create-tables.sql` in SSMS.
2. Open `TaskManager.API` in Visual Studio and run (https).
3. Open `https://localhost:7191/swagger`.

## Team

- Muayad Aljabal
- Ghaida Rabee
