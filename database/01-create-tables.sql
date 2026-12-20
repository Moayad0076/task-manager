USE master;
GO
IF DB_ID('ProjectManagementDB') IS NOT NULL
BEGIN
    ALTER DATABASE ProjectManagementDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE ProjectManagementDB;
END
GO

CREATE DATABASE ProjectManagementDB;
GO
USE ProjectManagementDB;
GO

CREATE TABLE Roles
(
    RoleId INT IDENTITY(1,1) PRIMARY KEY,
    RoleName NVARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE Users
(
    UserId INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(150) NOT NULL,
    Email NVARCHAR(150) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(255) NOT NULL,
    RoleId INT NOT NULL,
    CreatedAt DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Users_Roles FOREIGN KEY (RoleId) REFERENCES Roles(RoleId)
);

CREATE TABLE Projects
(
    ProjectId INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(150) NOT NULL,
    Description NVARCHAR(MAX) NULL,
    StartDate DATE NOT NULL,
    EndDate DATE NULL,
    Status NVARCHAR(50) NOT NULL DEFAULT 'Pending',
    ManagerId INT NOT NULL,
    CreatedAt DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Projects_Users FOREIGN KEY (ManagerId) REFERENCES Users(UserId)
);

CREATE TABLE ProjectMembers
(
    ProjectId INT NOT NULL,
    UserId INT NOT NULL,
    JoinedAt DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_ProjectMembers PRIMARY KEY (ProjectId, UserId),
    CONSTRAINT FK_ProjectMembers_Projects FOREIGN KEY (ProjectId) REFERENCES Projects(ProjectId) ON DELETE CASCADE,
    CONSTRAINT FK_ProjectMembers_Users FOREIGN KEY (UserId) REFERENCES Users(UserId)
);

CREATE TABLE TaskStatus
(
    StatusId INT IDENTITY(1,1) PRIMARY KEY,
    StatusName NVARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE Priorities
(
    PriorityId INT IDENTITY(1,1) PRIMARY KEY,
    PriorityName NVARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE Tasks
(
    TaskId INT IDENTITY(1,1) PRIMARY KEY,
    ProjectId INT NOT NULL,
    AssignedToId INT NULL,
    Title NVARCHAR(150) NOT NULL,
    Description NVARCHAR(MAX) NULL,
    StatusId INT NOT NULL DEFAULT 1,
    PriorityId INT NOT NULL DEFAULT 2,
    DueDate DATE NULL,
    CreatedAt DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Tasks_Projects FOREIGN KEY (ProjectId) REFERENCES Projects(ProjectId) ON DELETE CASCADE,
    CONSTRAINT FK_Tasks_Users FOREIGN KEY (AssignedToId) REFERENCES Users(UserId),
    CONSTRAINT FK_Tasks_TaskStatus FOREIGN KEY (StatusId) REFERENCES TaskStatus(StatusId),
    CONSTRAINT FK_Tasks_Priorities FOREIGN KEY (PriorityId) REFERENCES Priorities(PriorityId)
);
GO

DECLARE @Hash NVARCHAR(255) = '$2a$11$N0qhUpzyvY9vvzmf9/fR0.1BaYMFl.3.VkPrku1/fx9W1UT.SCynC';   -- password for all users: 123456

INSERT INTO Roles (RoleName) VALUES ('Admin'), ('Project Manager'), ('Member');
INSERT INTO TaskStatus (StatusName) VALUES ('To Do'), ('In Progress'), ('Done');
INSERT INTO Priorities (PriorityName) VALUES ('Low'), ('Medium'), ('High');

INSERT INTO Users (FullName, Email, PasswordHash, RoleId) VALUES
('Muayad Aljabal', 'm00.aljabal@gmail.com', @Hash, 1),
('Ghaida Rabee',   'ghaida@example.com',    @Hash, 2),
('Ahmad Khaled',   'ahmad@example.com',     @Hash, 3),
('Sara Ali',       'sara@example.com',      @Hash, 3);

INSERT INTO Projects (Name, Description, StartDate, EndDate, Status, ManagerId) VALUES
('Task Manager System', 'Project and task management system for teams', '2026-12-01', '2027-01-15', 'Active', 2),
('Company Website',     'Company profile website',                      '2026-12-10', '2027-01-30', 'Pending', 1);

INSERT INTO ProjectMembers (ProjectId, UserId) VALUES
(1, 1), (1, 2), (1, 3), (2, 3), (2, 4);

INSERT INTO Tasks (ProjectId, AssignedToId, Title, Description, StatusId, PriorityId, DueDate) VALUES
(1, 1, 'Design database',        'Tables and relationships',  3, 3, '2026-12-10'),
(1, 1, 'Build Web API',          'CRUD for projects and tasks', 3, 3, '2026-12-14'),
(1, 1, 'Add JWT authentication', 'Login and roles',           3, 2, '2026-12-14'),
(1, 2, 'Build login page',       'Frontend login page',       2, 3, '2026-12-22'),
(1, 2, 'Build dashboard',        'Projects and tasks dashboard', 1, 2, '2026-12-28'),
(1, 3, 'Write tests',            'API tests',                 1, 2, '2027-01-05'),
(2, 4, 'Homepage design',        'Main page design',          2, 2, '2027-01-10'),
(2, 3, 'Contact form',           'Contact us form',           1, 1, '2027-01-20');
GO

SELECT u.FullName, u.Email, r.RoleName FROM Users u JOIN Roles r ON u.RoleId = r.RoleId;
SELECT COUNT(*) AS TasksCount FROM Tasks;