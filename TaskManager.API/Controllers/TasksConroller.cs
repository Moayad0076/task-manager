using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TaskManager.API.Dtos;
using TaskManager.API.Models;

namespace TaskManager.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class TasksController : ControllerBase
    {
        private readonly AppDbContext _db;

        public TasksController(AppDbContext db)
        {
            _db = db;
        }

        // GET: api/Tasks  ← كل المهام (مع فلترة اختيارية)
        // مثال: api/Tasks?projectId=1&statusId=2
        [HttpGet]
        public async Task<IActionResult> GetAll(int? projectId, int? statusId, int? assignedToId)
        {
            var query = _db.Tasks.AsQueryable();

            if (projectId != null) query = query.Where(t => t.ProjectId == projectId);
            if (statusId != null) query = query.Where(t => t.StatusId == statusId);
            if (assignedToId != null) query = query.Where(t => t.AssignedToId == assignedToId);

            var tasks = await query
                .Select(t => new
                {
                    t.TaskId,
                    t.Title,
                    t.Description,
                    t.DueDate,
                    t.ProjectId,
                    Project = t.Project.Name,
                    t.AssignedToId,
                    AssignedTo = t.AssignedTo != null ? t.AssignedTo.FullName : null,
                    t.StatusId,
                    Status = t.Status.StatusName,
                    t.PriorityId,
                    Priority = t.Priority.PriorityName
                })
                .ToListAsync();

            return Ok(tasks);
        }

        // GET: api/Tasks/5  ← مهمة وحدة
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var task = await _db.Tasks
                .Where(t => t.TaskId == id)
                .Select(t => new
                {
                    t.TaskId,
                    t.Title,
                    t.Description,
                    t.DueDate,
                    t.ProjectId,
                    Project = t.Project.Name,
                    t.AssignedToId,
                    AssignedTo = t.AssignedTo != null ? t.AssignedTo.FullName : null,
                    t.StatusId,
                    Status = t.Status.StatusName,
                    t.PriorityId,
                    Priority = t.Priority.PriorityName
                })
                .FirstOrDefaultAsync();

            if (task == null) return NotFound("المهمة غير موجودة");
            return Ok(task);
        }

        // POST: api/Tasks  ← إضافة مهمة
        [HttpPost]
        public async Task<IActionResult> Create(TaskDto dto)
        {
            string? error = await ValidateAsync(dto);
            if (error != null) return BadRequest(error);

            var task = new TaskItem
            {
                Title = dto.Title,
                Description = dto.Description,
                ProjectId = dto.ProjectId,
                AssignedToId = dto.AssignedToId,
                StatusId = dto.StatusId,
                PriorityId = dto.PriorityId,
                DueDate = dto.DueDate
            };

            _db.Tasks.Add(task);
            await _db.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = task.TaskId },
                new { task.TaskId, task.Title });
        }

        // PUT: api/Tasks/5  ← تعديل مهمة
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, TaskDto dto)
        {
            var task = await _db.Tasks.FindAsync(id);
            if (task == null) return NotFound("المهمة غير موجودة");

            string? error = await ValidateAsync(dto);
            if (error != null) return BadRequest(error);

            task.Title = dto.Title;
            task.Description = dto.Description;
            task.ProjectId = dto.ProjectId;
            task.AssignedToId = dto.AssignedToId;
            task.StatusId = dto.StatusId;
            task.PriorityId = dto.PriorityId;
            task.DueDate = dto.DueDate;

            await _db.SaveChangesAsync();
            return NoContent();
        }

        // PATCH: api/Tasks/5/status/3  ← تغيير حالة المهمة بس (مثلاً لـ Done)
        [HttpPatch("{id}/status/{statusId}")]
        public async Task<IActionResult> ChangeStatus(int id, int statusId)
        {
            var task = await _db.Tasks.FindAsync(id);
            if (task == null) return NotFound("المهمة غير موجودة");

            bool statusExists = await _db.TaskStatuses.AnyAsync(s => s.StatusId == statusId);
            if (!statusExists) return BadRequest("الحالة غير موجودة");

            task.StatusId = statusId;
            await _db.SaveChangesAsync();
            return NoContent();
        }

        // DELETE: api/Tasks/5  ← حذف مهمة
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var task = await _db.Tasks.FindAsync(id);
            if (task == null) return NotFound("المهمة غير موجودة");

            _db.Tasks.Remove(task);
            await _db.SaveChangesAsync();
            return NoContent();
        }

        // دالة مساعدة: بتتأكد إنه المشروع والمستخدم والحالة والأولوية موجودين
        private async Task<string?> ValidateAsync(TaskDto dto)
        {
            if (!await _db.Projects.AnyAsync(p => p.ProjectId == dto.ProjectId))
                return "المشروع غير موجود";

            if (dto.AssignedToId != null && !await _db.Users.AnyAsync(u => u.UserId == dto.AssignedToId))
                return "المستخدم غير موجود";

            if (!await _db.TaskStatuses.AnyAsync(s => s.StatusId == dto.StatusId))
                return "الحالة غير موجودة";

            if (!await _db.Priorities.AnyAsync(p => p.PriorityId == dto.PriorityId))
                return "الأولوية غير موجودة";

            return null;
        }
    }
}