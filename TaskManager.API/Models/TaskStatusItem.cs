using System;
using System.Collections.Generic;

namespace TaskManager.API.Models;

public partial class TaskStatusItem
{
    public int StatusId { get; set; }

    public string StatusName { get; set; } = null!;

    public virtual ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
}
