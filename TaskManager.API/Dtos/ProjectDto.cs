using System.ComponentModel.DataAnnotations;

namespace TaskManager.API.Dtos
{
    public class ProjectDto
    {
        [Required(ErrorMessage = "اسم المشروع مطلوب")]
        [StringLength(150, MinimumLength = 3, ErrorMessage = "الاسم لازم يكون بين 3 و150 حرف")]
        public string Name { get; set; } = "";

        public string? Description { get; set; }

        [Required]
        public DateOnly StartDate { get; set; }

        public DateOnly? EndDate { get; set; }

        [StringLength(50)]
        public string Status { get; set; } = "Pending";

        [Range(1, int.MaxValue, ErrorMessage = "لازم تختار مدير للمشروع")]
        public int ManagerId { get; set; }
    }
}