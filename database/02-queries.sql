USE ProjectManagementDB;
GO

SELECT * FROM Users;
SELECT Title, DueDate FROM Tasks WHERE PriorityId = 3;  

INSERT INTO Tasks (ProjectId, AssignedToId, Title, StatusId, PriorityId, DueDate) VALUES
(1, 3, 'Write README', 1, 1, '2026-12-20'),
(1, 3, 'Test API',     1, 2, '2026-12-22');

UPDATE Tasks SET StatusId = 3 WHERE TaskId = 1;

DELETE FROM Tasks WHERE Title = 'Test API';

SELECT t.Title, p.Name AS Project, u.FullName AS AssignedTo,
       s.StatusName, pr.PriorityName
FROM Tasks t
JOIN Projects p      ON t.ProjectId   = p.ProjectId
LEFT JOIN Users u    ON t.AssignedToId = u.UserId
JOIN TaskStatus s    ON t.StatusId    = s.StatusId
JOIN Priorities pr   ON t.PriorityId  = pr.PriorityId;

SELECT s.StatusName, COUNT(t.TaskId) AS TaskCount
FROM TaskStatus s
LEFT JOIN Tasks t ON t.StatusId = s.StatusId
GROUP BY s.StatusName;

SELECT p.Name, COUNT(pm.UserId) AS MembersCount
FROM Projects p
LEFT JOIN ProjectMembers pm ON pm.ProjectId = p.ProjectId
GROUP BY p.Name;

SELECT u.FullName, COUNT(t.TaskId) AS TaskCount
FROM Users u
JOIN Tasks t ON t.AssignedToId = u.UserId
GROUP BY u.FullName
HAVING COUNT(t.TaskId) > 1;

CREATE INDEX IX_Tasks_ProjectId    ON Tasks(ProjectId);
CREATE INDEX IX_Tasks_AssignedToId ON Tasks(AssignedToId);
CREATE INDEX IX_Tasks_StatusId     ON Tasks(StatusId);