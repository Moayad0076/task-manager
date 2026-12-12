using System;
using System.Collections.Generic;

namespace TaskManager.API.Models;

public partial class Project
{
    public int ProjectId { get; set; }

    public string Name { get; set; } = null!;

    public string? Description { get; set; }

    public DateOnly StartDate { get; set; }

    public DateOnly? EndDate { get; set; }

    public string Status { get; set; } = null!;

    public int ManagerId { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual User Manager { get; set; } = null!;

    public virtual ICollection<ProjectMember> ProjectMembers { get; set; } = new List<ProjectMember>();

    public virtual ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
}
