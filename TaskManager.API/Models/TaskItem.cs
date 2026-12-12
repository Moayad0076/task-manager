using System;
using System.Collections.Generic;

namespace TaskManager.API.Models;

public partial class TaskItem
{
    public int TaskId { get; set; }

    public int ProjectId { get; set; }

    public int? AssignedToId { get; set; }

    public string Title { get; set; } = null!;

    public string? Description { get; set; }

    public int StatusId { get; set; }

    public int PriorityId { get; set; }

    public DateOnly? DueDate { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual User? AssignedTo { get; set; }

    public virtual Priority Priority { get; set; } = null!;

    public virtual Project Project { get; set; } = null!;

    public virtual TaskStatusItem Status { get; set; } = null!;
}
