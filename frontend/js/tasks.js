// ===== صفحة المهام (عرض، فلترة، إضافة، تعديل، تغيير الحالة، حذف) =====
requireLogin();
setupNav();

// أسماء الحقول كما يرجعها الـ API. إذا اسم عندكم مختلف، عدّلوه هون فقط.
const T = {
  id: ["taskId", "id"],
  title: ["title", "taskTitle", "name"],
  desc: ["description"],
  project: ["projectId"],
  status: ["statusId"],
  priority: ["priorityId"],
  due: ["dueDate"],
  assigned: ["assignedToId"],
  assignedName: ["assignedTo"],
  projectName: ["project"],
};
const PROJECT_NAME = ["projectName", "name", "title"];
const PROJECT_ID = ["projectId", "id"];

const get = (obj, keys) => {
  for (const k of keys) if (obj[k] !== undefined && obj[k] !== null) return obj[k];
  return "";
};
const dateOnly = (v) => (v ? String(v).slice(0, 10) : "");

const body = document.getElementById("tasksBody");
const dialog = document.getElementById("taskDialog");
const form = document.getElementById("taskForm");
const formTitle = document.getElementById("formTitle");
const fProject = document.getElementById("fProject");
const fStatus = document.getElementById("fStatus");
const fPriority = document.getElementById("fPriority");
const fSearch = document.getElementById("fSearch");
const tProject = document.getElementById("tProject");

let projects = []; // [{id, name}]
let users = []; // [{userId, fullName, ...}]
let tasks = [];
let editingId = null;
let editingAssigned = null; // المستخدم المكلّف بالمهمة (بنحافظ عليه عند التعديل)

// لو جاي من صفحة المشاريع: tasks.html?projectId=3
const urlProjectId = new URLSearchParams(location.search).get("projectId");

const projectName = (id) => (projects.find((p) => String(p.id) === String(id)) || {}).name || "-";
const priorityName = (id) => (PRIORITIES.find((p) => p.id === Number(id)) || {}).name || "-";

// قائمة المكلّفين: أول خيار "غير مكلّفة"
function fillAssigned(selectedId) {
  const sel = document.getElementById("tAssigned");
  sel.innerHTML =
    `<option value="">غير مكلّفة</option>` +
    users
      .map((u) => `<option value="${esc(u.userId)}" ${String(u.userId) === String(selectedId) ? "selected" : ""}>${esc(u.fullName)}</option>`)
      .join("");
}

// ----- تجهيز القوائم -----
function setupSelects() {
  fillSelect(document.getElementById("tStatus"), STATUSES, 1);
  fillSelect(document.getElementById("tPriority"), PRIORITIES, 2);
  fillSelect(tProject, projects, urlProjectId ? Number(urlProjectId) : undefined);
  fillAssigned("");

  // فلاتر: أول خيار "الكل"
  fProject.innerHTML =
    `<option value="">كل المشاريع</option>` +
    projects
      .map((p) => `<option value="${esc(p.id)}" ${String(p.id) === urlProjectId ? "selected" : ""}>${esc(p.name)}</option>`)
      .join("");
  fStatus.innerHTML =
    `<option value="">كل الحالات</option>` +
    STATUSES.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("");
  fPriority.innerHTML =
    `<option value="">كل الأولويات</option>` +
    PRIORITIES.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("");
}
fProject.addEventListener("change", render);
fPriority.addEventListener("change", render);
fSearch.addEventListener("input", render);
fStatus.addEventListener("change", render);

// ----- تحميل البيانات -----
async function init() {
  try {
    const list = (await api("/Projects")) || [];
    projects = list.map((p) => ({ id: get(p, PROJECT_ID), name: get(p, PROJECT_NAME) }));
    try {
      users = (await api("/Users")) || [];
    } catch {
      users = []; // لو فشل جلب المستخدمين، بنكمل بدونهم
    }
    setupSelects();
    await loadTasks();
  } catch (err) {
    showMessage(err.message);
  }
}

async function loadTasks() {
  try {
    tasks = (await api("/Tasks")) || [];
    render();
  } catch (err) {
    showMessage(err.message);
  }
}

// ----- عرض المهام حسب الفلاتر -----
function render() {
  const pf = fProject.value;
  const sf = fStatus.value;
  const prf = fPriority.value;
  const q = fSearch.value.trim().toLowerCase();
  const shown = tasks.filter(
    (t) =>
      (!pf || String(get(t, T.project)) === pf) &&
      (!sf || String(get(t, T.status)) === sf) &&
      (!prf || String(get(t, T.priority)) === prf) &&
      (!q ||
        (String(get(t, T.title)) + " " + String(get(t, T.desc)) + " " + projectName(get(t, T.project)) + " " + String(get(t, T.assignedName)))
          .toLowerCase()
          .includes(q))
  );

  if (!shown.length) {
    body.innerHTML = `<tr><td colspan="7" class="empty"><span class="big">✨</span>ما في مهام هون</td></tr>`;
    return;
  }

  const today = new Date().toISOString().slice(0, 10);

  body.innerHTML = shown
    .map((t, i) => {
      const id = get(t, T.id);
      const st = Number(get(t, T.status));
      const pr = Number(get(t, T.priority));
      const due = dateOnly(get(t, T.due));
      const late = due && due < today && st !== 3;
      const statusSelect = `<select class="status" data-s="${st}" data-status="${esc(id)}">${STATUSES.map(
        (s) => `<option value="${s.id}" ${s.id === st ? "selected" : ""}>${esc(s.name)}</option>`
      ).join("")}</select>`;
      return `<tr style="animation-delay:${Math.min(i, 12) * 45}ms">
        <td><div class="ttl">${esc(get(t, T.title))}</div><div class="sub">${esc(get(t, T.desc))}</div></td>
        <td>${esc(get(t, T.projectName) || projectName(get(t, T.project)))}</td>
        <td>${esc(get(t, T.assignedName)) || "—"}</td>
        <td>${statusSelect}</td>
        <td><span class="pill pri-${pr}">${esc(priorityName(pr))}</span></td>
        <td class="${late ? "late" : ""}">${esc(due) || "—"}${late ? " (متأخرة)" : ""}</td>
        <td>
          <div class="actions">
            <button type="button" class="ghost small" data-edit="${esc(id)}">تعديل</button>
            <button type="button" class="danger small" data-del="${esc(id)}">حذف</button>
          </div>
        </td>
      </tr>`;
    })
    .join("");
}

// ----- فتح النافذة -----
function openForm(t) {
  form.reset();
  fillSelect(tProject, projects, urlProjectId ? Number(urlProjectId) : undefined);
  fillSelect(document.getElementById("tStatus"), STATUSES, 1);
  fillSelect(document.getElementById("tPriority"), PRIORITIES, 2);
  fillAssigned(t ? get(t, T.assigned) : "");
  if (t) {
    editingId = String(get(t, T.id));
    editingAssigned = get(t, T.assigned) || null;
    document.getElementById("tTitle").value = get(t, T.title);
    document.getElementById("tDesc").value = get(t, T.desc);
    tProject.value = get(t, T.project);
    document.getElementById("tStatus").value = get(t, T.status);
    document.getElementById("tPriority").value = get(t, T.priority);
    document.getElementById("tDue").value = dateOnly(get(t, T.due));
    formTitle.textContent = "تعديل المهمة";
  } else {
    editingId = null;
    editingAssigned = null;
    formTitle.textContent = "مهمة جديدة";
  }
  dialog.showModal();
}
document.getElementById("newBtn").addEventListener("click", () => openForm(null));
document.getElementById("cancelBtn").addEventListener("click", () => dialog.close());

// بيبني الـ body اللي بنرسله للـ API
function buildPayload() {
  return {
    title: document.getElementById("tTitle").value.trim(),
    description: document.getElementById("tDesc").value.trim(),
    projectId: Number(tProject.value),
    statusId: Number(document.getElementById("tStatus").value),
    priorityId: Number(document.getElementById("tPriority").value),
    dueDate: document.getElementById("tDue").value || null,
    assignedToId: document.getElementById("tAssigned").value ? Number(document.getElementById("tAssigned").value) : null,
  };
}

// ----- تعديل / حذف -----
body.addEventListener("click", async (e) => {
  const editId = e.target.dataset.edit;
  const delId = e.target.dataset.del;

  if (editId) {
    const t = tasks.find((x) => String(get(x, T.id)) === editId);
    if (t) openForm(t);
  }

  if (delId) {
    if (!confirm("متأكد بدك تحذف المهمة؟")) return;
    try {
      await api("/Tasks/" + delId, "DELETE");
      showMessage("تم حذف المهمة", true);
      loadTasks();
    } catch (err) {
      showMessage(err.message);
    }
  }
});

// ----- تغيير الحالة مباشرة من الجدول -----
body.addEventListener("change", async (e) => {
  const id = e.target.dataset.status;
  if (!id) return;
  const t = tasks.find((x) => String(get(x, T.id)) === id);
  if (!t) return;
  try {
    // الباك فيه endpoint مخصص لتغيير الحالة بس
    await api("/Tasks/" + id + "/status/" + e.target.value, "PATCH");
    showMessage("تم تحديث الحالة", true);
    loadTasks();
  } catch (err) {
    showMessage(err.message);
    loadTasks(); // رجّع القيمة القديمة بالعرض
  }
});

// ----- حفظ (إضافة أو تعديل) -----
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    if (editingId) {
      await api("/Tasks/" + editingId, "PUT", buildPayload());
      showMessage("تم تعديل المهمة", true);
    } else {
      await api("/Tasks", "POST", buildPayload());
      showMessage("تمت إضافة المهمة", true);
    }
    dialog.close();
    loadTasks();
  } catch (err) {
    showMessage(err.message);
  }
});

init();
