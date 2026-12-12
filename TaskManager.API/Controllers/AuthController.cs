using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using TaskManager.API.Dtos;
using TaskManager.API.Models;

namespace TaskManager.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _db;
        private readonly IConfiguration _config;

        public AuthController(AppDbContext db, IConfiguration config)
        {
            _db = db;
            _config = config;
        }

        // POST: api/Auth/register  ← إنشاء حساب
        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            bool emailUsed = await _db.Users.AnyAsync(u => u.Email == dto.Email);
            if (emailUsed) return BadRequest("الإيميل مستخدم من قبل");

            bool roleExists = await _db.Roles.AnyAsync(r => r.RoleId == dto.RoleId);
            if (!roleExists) return BadRequest("الدور غير موجود");

            var user = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password), // تشفير كلمة السر
                RoleId = dto.RoleId
            };

            _db.Users.Add(user);
            await _db.SaveChangesAsync();

            return Ok(new { user.UserId, user.FullName, user.Email });
        }

        // POST: api/Auth/login  ← تسجيل الدخول وإرجاع التوكن
        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            var user = await _db.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.Email == dto.Email);

            if (user == null || !VerifyPassword(dto.Password, user.PasswordHash))
                return Unauthorized("الإيميل أو كلمة السر غلط");

            string token = CreateToken(user);

            return Ok(new
            {
                token,
                user = new { user.UserId, user.FullName, user.Email, Role = user.Role.RoleName }
            });
        }

        // بيقارن كلمة السر مع النسخة المشفرة
        private static bool VerifyPassword(string password, string hash)
        {
            try { return BCrypt.Net.BCrypt.Verify(password, hash); }
            catch { return false; } // إذا الـ hash مش صالح (مثل TEMP_HASH)
        }

        // بيعمل التوكن (التذكرة) وفيه معلومات المستخدم
        private string CreateToken(User user)
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()),
                new Claim(ClaimTypes.Name, user.FullName),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role.RoleName)
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(8),
                signingCredentials: creds);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}