using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TaskManager.API.Dtos;
using TaskManager.API.Models;

namespace TaskManager.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProjectsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public ProjectsController(AppDbContext db)
        {
            _db = db;
        }

        // GET: api/Projects  ← كل المشاريع
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var projects = await _db.Projects
                .Select(p => new
                {
                    p.ProjectId,
                    p.Name,
                    p.Description,
                    p.StartDate,
                    p.EndDate,
                    p.Status,
                    Manager = p.Manager.FullName,
                    TasksCount = p.Tasks.Count
                })
                .ToListAsync();

            return Ok(projects);
        }

        // GET: api/Projects/5  ← مشروع واحد
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var project = await _db.Projects
                .Where(p => p.ProjectId == id)
                .Select(p => new
                {
                    p.ProjectId,
                    p.Name,
                    p.Description,
                    p.StartDate,
                    p.EndDate,
                    p.Status,
                    p.ManagerId,
                    Manager = p.Manager.FullName,
                    TasksCount = p.Tasks.Count
                })
                .FirstOrDefaultAsync();

            if (project == null) return NotFound("المشروع غير موجود");
            return Ok(project);
        }

        // POST: api/Projects  ← إضافة مشروع
        [HttpPost]
        public async Task<IActionResult> Create(ProjectDto dto)
        {
            bool managerExists = await _db.Users.AnyAsync(u => u.UserId == dto.ManagerId);
            if (!managerExists) return BadRequest("المدير غير موجود");

            var project = new Project
            {
                Name = dto.Name,
                Description = dto.Description,
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                Status = dto.Status,
                ManagerId = dto.ManagerId
            };

            _db.Projects.Add(project);
            await _db.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = project.ProjectId },
                new { project.ProjectId, project.Name });
        }

        // PUT: api/Projects/5  ← تعديل مشروع
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, ProjectDto dto)
        {
            var project = await _db.Projects.FindAsync(id);
            if (project == null) return NotFound("المشروع غير موجود");

            bool managerExists = await _db.Users.AnyAsync(u => u.UserId == dto.ManagerId);
            if (!managerExists) return BadRequest("المدير غير موجود");

            project.Name = dto.Name;
            project.Description = dto.Description;
            project.StartDate = dto.StartDate;
            project.EndDate = dto.EndDate;
            project.Status = dto.Status;
            project.ManagerId = dto.ManagerId;

            await _db.SaveChangesAsync();
            return NoContent();
        }

        // DELETE: api/Projects/5  ← حذف مشروع (ومهامه بتنحذف معه بالـ CASCADE)
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var project = await _db.Projects.FindAsync(id);
            if (project == null) return NotFound("المشروع غير موجود");

            _db.Projects.Remove(project);
            await _db.SaveChangesAsync();
            return NoContent();
        }
    }
}