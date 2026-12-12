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

INSERT INTO Roles (RoleName) VALUES ('Admin'), ('Project Manager'), ('Member');
INSERT INTO TaskStatus (StatusName) VALUES ('To Do'), ('In Progress'), ('Done');
INSERT INTO Priorities (PriorityName) VALUES ('Low'), ('Medium'), ('High');

INSERT INTO Users (FullName, Email, PasswordHash, RoleId) VALUES
('Nour Admin',   'admin@example.com', 'TEMP_HASH', 1),
('Sara Manager', 'sara@example.com',  'TEMP_HASH', 2),
('Omar Member',  'omar@example.com',  'TEMP_HASH', 3),
('Lina Member',  'lina@example.com',  'TEMP_HASH', 3);

INSERT INTO Projects (Name, Description, StartDate, ManagerId)
VALUES ('Demo Project', 'First test project', '2026-12-12', 2);

INSERT INTO ProjectMembers (ProjectId, UserId) VALUES (1, 3), (1, 4);

INSERT INTO Tasks (ProjectId, AssignedToId, Title, StatusId, PriorityId) VALUES
(1, 3, 'Design login page', 1, 3),
(1, 4, 'Create API',        2, 2);
GO

SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME;

SELECT fk.name AS ForeignKeyName,
       OBJECT_NAME(fk.parent_object_id) AS TableName,
       OBJECT_NAME(fk.referenced_object_id) AS ReferencedTable,
       fk.delete_referential_action_desc AS OnDelete
FROM sys.foreign_keys fk ORDER BY TableName;