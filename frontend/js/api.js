// ===== إعدادات عامة وأدوات مشتركة بين كل الصفحات =====

// عنوان الـ API (نفس المنفذ اللي ظهر بنافذة التشغيل)
const API_URL = "https://localhost:5081/api";

// القيم الثابتة (نفس الـ Seed Data بقاعدة البيانات)
const STATUSES = [
  { id: 1, name: "To Do" },
  { id: 2, name: "In Progress" },
  { id: 3, name: "Done" },
];
const PRIORITIES = [
  { id: 1, name: "Low" },
  { id: 2, name: "Medium" },
  { id: 3, name: "High" },
];

// ----- التوكن وبيانات المستخدم (محفوظة بالمتصفح) -----
function getToken() {
  return localStorage.getItem("token");
}
function getUser() {
  const u = localStorage.getItem("user");
  return u ? JSON.parse(u) : null;
}
function saveLogin(data) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
}
function logout() {
  localStorage.clear();
  location.href = "index.html";
}
// إذا المستخدم مش مسجل دخول، رجّعه لصفحة الدخول
function requireLogin() {
  if (!getToken()) location.href = "index.html";
}

// ----- دالة وحدة لكل طلبات الـ API -----
// path مثل "/Projects"، و method مثل "GET" أو "POST"
async function api(path, method = "GET", body = null) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = "Bearer " + token; // هيك بنرسل التوكن

  let res;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : null,
    });
  } catch {
    // Failed to fetch: السيرفر طافي، أو الشهادة مش موثوقة، أو CORS مش مفعّل
    throw new Error("تعذّر الاتصال بالسيرفر. تأكد إن الـ API شغّال وإن CORS مفعّل بالباك إند.");
  }

  // التوكن منتهي أو مش موجود (إلا طلبات الدخول نفسها)
  if (res.status === 401 && !path.startsWith("/Auth")) {
    logout();
    throw new Error("انتهت الجلسة، سجّل دخول من جديد");
  }
  if (res.status === 403) throw new Error("ما عندك صلاحية لهالعملية");

  // الرد ممكن يكون JSON أو نص أو فاضي (204)
  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) throw new Error(errorMessage(data, res.status));
  return data;
}

// بيطلّع رسالة الخطأ بشكل مفهوم
function errorMessage(data, status) {
  if (typeof data === "string" && data) return data;
  if (data && data.errors) return Object.values(data.errors).flat().join(" - ");
  return "صار خطأ (" + status + ")";
}

// ----- أدوات صغيرة -----
// بتمنع إدخال كود HTML ضار من المستخدم
function esc(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

// بيعبي قائمة منسدلة (select) من مصفوفة {id, name}
function fillSelect(select, items, selectedId) {
  select.innerHTML = items
    .map((i) => `<option value="${i.id}" ${i.id === selectedId ? "selected" : ""}>${esc(i.name)}</option>`)
    .join("");
}

// بيعرض رسالة (نجاح أو خطأ) بعنصر <p id="msg">
function showMessage(text, ok = false) {
  const el = document.getElementById("msg");
  if (!el) return;
  el.textContent = text;
  el.className = "msg " + (ok ? "ok" : "error");
  // الرسالة بتختفي لحالها بعد كم ثانية
  clearTimeout(showMessage._t);
  if (text) showMessage._t = setTimeout(() => (el.textContent = ""), 4500);
}

// شريط التنقل العلوي (اسم المستخدم + زر خروج)
function setupNav() {
  const user = getUser();
  const who = document.getElementById("who");
  if (who && user) who.textContent = `${user.fullName} (${user.role})`;
  const btn = document.getElementById("logoutBtn");
  if (btn) btn.addEventListener("click", logout);
}
