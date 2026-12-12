using System.ComponentModel.DataAnnotations;

namespace TaskManager.API.Dtos
{
    public class TaskDto
    {
        [Required(ErrorMessage = "عنوان المهمة مطلوب")]
        [StringLength(150, MinimumLength = 3, ErrorMessage = "العنوان لازم يكون بين 3 و150 حرف")]
        public string Title { get; set; } = "";

        public string? Description { get; set; }

        [Range(1, int.MaxValue, ErrorMessage = "لازم تختار مشروع")]
        public int ProjectId { get; set; }

        public int? AssignedToId { get; set; }

        [Range(1, int.MaxValue)]
        public int StatusId { get; set; } = 1;     // 1 = To Do

        [Range(1, int.MaxValue)]
        public int PriorityId { get; set; } = 2;   // 2 = Medium

        public DateOnly? DueDate { get; set; }
    }
}