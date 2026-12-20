// ===== صفحة المستخدمين (عرض + بحث + فلتر الدور + عدد المهام) =====
requireLogin();
setupNav();

// أسماء الحقول كما يرجعها الـ API (GET /api/Users)
const U = { id: ["userId", "id"], name: ["fullName", "name"], email: ["email"], role: ["role"] };
const get = (obj, keys) => {
  for (const k of keys) if (obj[k] !== undefined && obj[k] !== null) return obj[k];
  return "";
};

const body = document.getElementById("usersBody");
const uSearch = document.getElementById("uSearch");
const uRole = document.getElementById("uRole");

let users = [];
let tasks = [];

async function load() {
  try {
    users = (await api("/Users")) || [];
  } catch (err) {
    showMessage(err.message);
  }
  try {
    tasks = (await api("/Tasks")) || [];
  } catch {
    tasks = [];
  }
  const roles = [...new Set(users.map((u) => get(u, U.role)).filter(Boolean))];
  uRole.innerHTML =
    `<option value="">كل الأدوار</option>` + roles.map((r) => `<option value="${esc(r)}">${esc(r)}</option>`).join("");
  render();
}

function render() {
  const q = uSearch.value.trim().toLowerCase();
  const role = uRole.value;
  const list = users.filter(
    (u) =>
      (!role || get(u, U.role) === role) &&
      (!q || (String(get(u, U.name)) + " " + String(get(u, U.email))).toLowerCase().includes(q))
  );

  if (!list.length) {
    body.innerHTML = `<tr><td colspan="5" class="empty"><span class="big">👥</span>ما في مستخدمين</td></tr>`;
    return;
  }

  body.innerHTML = list
    .map((u, i) => {
      const id = get(u, U.id);
      const name = String(get(u, U.name));
      const mine = tasks.filter((t) => String(t.assignedToId) === String(id));
      const done = mine.filter((t) => Number(t.statusId) === 3).length;
      const role = get(u, U.role);
      return `<tr style="animation-delay:${Math.min(i, 12) * 45}ms">
        <td><div class="user-cell"><span class="avatar a${id % 5}">${esc(name.charAt(0).toUpperCase())}</span><b>${esc(name)}</b></div></td>
        <td>${esc(get(u, U.email))}</td>
        <td><span class="pill role-${esc(String(role).replace(/\s+/g, ""))}">${esc(role)}</span></td>
        <td>${mine.length}</td>
        <td>${done}</td>
      </tr>`;
    })
    .join("");
}

uSearch.addEventListener("input", render);
uRole.addEventListener("change", render);
load();
