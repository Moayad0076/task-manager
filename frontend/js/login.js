// ===== صفحة تسجيل الدخول / إنشاء حساب =====

// إذا مسجل دخول أصلاً، روح مباشرة للمشاريع
if (getToken()) location.href = "dashboard.html";

const tabLogin = document.getElementById("tabLogin");
const tabRegister = document.getElementById("tabRegister");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

// التبديل بين التبويبين
function showTab(isLogin) {
  loginForm.hidden = !isLogin;
  registerForm.hidden = isLogin;
  tabLogin.classList.toggle("active", isLogin);
  tabRegister.classList.toggle("active", !isLogin);
  showMessage("");
}
tabLogin.addEventListener("click", () => showTab(true));
tabRegister.addEventListener("click", () => showTab(false));

// تسجيل الدخول
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const data = await api("/Auth/login", "POST", {
      email: document.getElementById("loginEmail").value.trim(),
      password: document.getElementById("loginPassword").value,
    });
    saveLogin(data);
    location.href = "dashboard.html";
  } catch (err) {
    showMessage(err.message);
  }
});

// إنشاء حساب جديد
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await api("/Auth/register", "POST", {
      fullName: document.getElementById("regName").value.trim(),
      email: document.getElementById("regEmail").value.trim(),
      password: document.getElementById("regPassword").value,
      roleId: Number(document.getElementById("regRole").value),
    });
    // بعد النجاح رجّعه لتبويب الدخول
    showTab(true);
    showMessage("تم إنشاء الحساب، سجّل دخول الآن", true);
  } catch (err) {
    showMessage(err.message);
  }
});
