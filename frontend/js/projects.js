// ===== صفحة المشاريع (كروت + إحصائيات + إضافة/تعديل/حذف) =====
requireLogin();
setupNav();

// أسماء الحقول كما يرجعها الـ API. إذا اسم عندكم مختلف، عدّلوه هون فقط.
const F = {
  id: ["projectId", "id"],
  name: ["projectName", "name", "title"],
  desc: ["description"],
  start: ["startDate"],
  end: ["endDate"],
  status: ["status"],
  manager: ["manager"],
};
// قيمة الحالة الافتراضية للمشروع الجديد (ProjectDto.Status بالباك). عدّليها إذا القيم عندكم غير هيك.
const DEFAULT_PROJECT_STATUS = "Active";
// بس المدير والـ Admin بيقدروا يحذفوا مشروع (حسب الباك)
const canDelete = ["Admin", "Project Manager"].includes((getUser() || {}).role);
const TF = { project: ["projectId"], status: ["statusId"] }; // حقول المهام اللي بنحتاجها للإحصائيات

const get = (obj, keys) => {
  for (const k of keys) if (obj[k] !== undefined && obj[k] !== null) return obj[k];
  return "";
};
const dateOnly = (v) => (v ? String(v).slice(0, 10) : "");

const grid = document.getElementById("projectsGrid");
const dialog = document.getElementById("projectDialog");
const form = document.getElementById("projectForm");
const formTitle = document.getElementById("formTitle");

// ألوان أغلفة الكروت (درجات نود/بيج)
const COVERS = [
  ["#e3c39d", "#b9835f"],
  ["#e6b9a9", "#b07a68"],
  ["#b9c4b0", "#7d8f76"],
  ["#d9c7b3", "#9c826f"],
  ["#ecd2a4", "#c4975a"],
];

let projects = [];
let tasks = [];
let editingId = null;

// ----- تحميل البيانات -----
async function load() {
  try {
    projects = (await api("/Projects")) || [];
  } catch (err) {
    showMessage(err.message);
  }
  try {
    tasks = (await api("/Tasks")) || []; // لو فشل، بنكمل بدون إحصائيات المهام
  } catch {
    tasks = [];
  }
  render();
}

// ----- أرقام تعد تصاعدياً -----
function countUp(el, target) {
  const start = performance.now();
  const dur = 900;
  function step(now) {
    const t = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function renderStats() {
  const done = tasks.filter((t) => Number(get(t, TF.status)) === 3).length;
  const prog = tasks.filter((t) => Number(get(t, TF.status)) === 2).length;
  const values = { projects: projects.length, tasks: tasks.length, progress: prog, done };
  document.querySelectorAll("[data-count]").forEach((el) => countUp(el, values[el.dataset.count]));
}

// ----- عرض الكروت -----
function render() {
  renderStats();

  // البحث بالاسم أو الوصف
  const q = document.getElementById("pSearch").value.trim().toLowerCase();
  const list = projects.filter(
    (p) => !q || (String(get(p, F.name)) + " " + String(get(p, F.desc))).toLowerCase().includes(q)
  );

  if (!list.length) {
    grid.innerHTML = projects.length
      ? `<div class="empty"><span class="big">🔍</span>ما في مشاريع مطابقة للبحث</div>`
      : `<div class="empty"><span class="big">🗂️</span>ما في مشاريع بعد، ابدأ بإضافة أول مشروع</div>`;
    return;
  }

  grid.innerHTML = list
    .map((p, i) => {
      const id = get(p, F.id);
      const name = get(p, F.name);
      const mine = tasks.filter((t) => String(get(t, TF.project)) === String(id));
      const done = mine.filter((t) => Number(get(t, TF.status)) === 3).length;
      const pct = mine.length ? Math.round((done / mine.length) * 100) : 0;
      const [c1, c2] = COVERS[projects.indexOf(p) % COVERS.length];
      const s = dateOnly(get(p, F.start));
      const e = dateOnly(get(p, F.end));
      return `
      <article class="proj" style="--c1:${c1};--c2:${c2};animation-delay:${i * 80}ms">
        <div class="cover"><span class="initial">${esc(String(name).charAt(0).toUpperCase())}</span></div>
        <div class="pbody">
          <h3><a href="tasks.html?projectId=${esc(id)}">${esc(name)}</a></h3>
          <p class="desc">${esc(get(p, F.desc)) || "بدون وصف"}</p>
          <div class="dates"><span class="pill neutral">${esc(get(p, F.status)) || "-"}</span> &nbsp; المدير: ${esc(get(p, F.manager)) || "-"}</div>
          <div class="dates">${s || e ? `${esc(s || "—")}  ←  ${esc(e || "—")}` : "بدون تواريخ"}</div>
          <div class="progress"><span data-w="${pct}"></span></div>
          <div class="pfoot">
            <small>${done} من ${mine.length} مهام (${pct}%)</small>
            <div class="actions">
              <button type="button" class="ghost small" data-edit="${esc(id)}">تعديل</button>
              ${canDelete ? `<button type="button" class="danger small" data-del="${esc(id)}">حذف</button>` : ""}
            </div>
          </div>
        </div>
      </article>`;
    })
    .join("");

  // تعبئة أشرطة التقدم بعد الرسم (عشان تشتغل الحركة)
  requestAnimationFrame(() =>
    grid.querySelectorAll(".progress span").forEach((el) => (el.style.width = el.dataset.w + "%"))
  );
}

// ----- فتح / إغلاق النافذة -----
function openForm(p) {
  form.reset();
  if (p) {
    editingId = String(get(p, F.id));
    document.getElementById("pName").value = get(p, F.name);
    document.getElementById("pDesc").value = get(p, F.desc);
    document.getElementById("pStart").value = dateOnly(get(p, F.start));
    document.getElementById("pEnd").value = dateOnly(get(p, F.end));
    formTitle.textContent = "تعديل المشروع";
  } else {
    editingId = null;
    formTitle.textContent = "مشروع جديد";
  }
  dialog.showModal();
}
document.getElementById("pSearch").addEventListener("input", render);
document.getElementById("newBtn").addEventListener("click", () => openForm(null));
document.getElementById("cancelBtn").addEventListener("click", () => dialog.close());

// ----- أزرار التعديل والحذف -----
grid.addEventListener("click", async (e) => {
  const editId = e.target.dataset.edit;
  const delId = e.target.dataset.del;

  if (editId) {
    const p = projects.find((x) => String(get(x, F.id)) === editId);
    if (p) openForm(p);
  }

  if (delId) {
    if (!confirm("متأكد بدك تحذف المشروع؟ رح تنحذف كل مهامه.")) return;
    try {
      await api("/Projects/" + delId, "DELETE");
      showMessage("تم حذف المشروع", true);
      load();
    } catch (err) {
      showMessage(err.message);
    }
  }
});

// ----- حفظ (إضافة أو تعديل) -----
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    name: document.getElementById("pName").value.trim(),
    description: document.getElementById("pDesc").value.trim(),
    startDate: document.getElementById("pStart").value || null,
    endDate: document.getElementById("pEnd").value || null,
    status: DEFAULT_PROJECT_STATUS,
    managerId: (getUser() || {}).userId, // المدير = المستخدم الحالي
  };
  try {
    if (editingId) {
      // الباك بيحتاج ManagerId والحالة، فبنجيب القيم الحالية للمشروع ونحافظ عليها
      const current = await api("/Projects/" + editingId);
      payload.managerId = current.managerId;
      payload.status = current.status || DEFAULT_PROJECT_STATUS;
      await api("/Projects/" + editingId, "PUT", payload);
      showMessage("تم تعديل المشروع", true);
    } else {
      await api("/Projects", "POST", payload);
      showMessage("تمت إضافة المشروع", true);
    }
    dialog.close();
    load();
  } catch (err) {
    showMessage(err.message);
  }
});

load();
