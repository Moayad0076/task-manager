using System.ComponentModel.DataAnnotations;

namespace TaskManager.API.Dtos
{
    // بيانات إنشاء حساب جديد
    public class RegisterDto
    {
        [Required(ErrorMessage = "الاسم مطلوب")]
        [StringLength(150, MinimumLength = 3)]
        public string FullName { get; set; } = "";

        [Required(ErrorMessage = "الإيميل مطلوب")]
        [EmailAddress(ErrorMessage = "صيغة الإيميل غلط")]
        public string Email { get; set; } = "";

        [Required(ErrorMessage = "كلمة السر مطلوبة")]
        [StringLength(100, MinimumLength = 6, ErrorMessage = "كلمة السر لازم تكون 6 أحرف على الأقل")]
        public string Password { get; set; } = "";

        [Range(1, int.MaxValue)]
        public int RoleId { get; set; } = 3;   // 3 = Member
    }

    // بيانات تسجيل الدخول
    public class LoginDto
    {
        [Required(ErrorMessage = "الإيميل مطلوب")]
        [EmailAddress]
        public string Email { get; set; } = "";

        [Required(ErrorMessage = "كلمة السر مطلوبة")]
        public string Password { get; set; } = "";
    }
}