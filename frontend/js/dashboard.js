// ===== لوحة المؤشرات: إحصائيات المشاريع والمهام =====
requireLogin();
setupNav();

// أسماء الحقول كما يرجعها الـ API (نفس اللي بالصفحات الثانية)
const P = { id: ["projectId", "id"], name: ["name", "projectName", "title"] };
const T = {
  id: ["taskId", "id"],
  title: ["title", "taskTitle", "name"],
  project: ["projectId"],
  status: ["statusId"],
  priority: ["priorityId"],
  due: ["dueDate"],
};
const get = (obj, keys) => {
  for (const k of keys) if (obj[k] !== undefined && obj[k] !== null) return obj[k];
  return "";
};
const dateOnly = (v) => (v ? String(v).slice(0, 10) : "");

// ألوان الحالات والأولويات (نفس الثيم النودي)
const STATUS_COLORS = { 1: "#cdb9a5", 2: "#d6a14f", 3: "#8fa08a" };
const PRIORITY_COLORS = { 1: "#8fa08a", 2: "#d6a14f", 3: "#c0684f" };

let projects = [];
let tasks = [];
let users = [];

async function load() {
  try {
    projects = (await api("/Projects")) || [];
    tasks = (await api("/Tasks")) || [];
    try {
      users = (await api("/Users")) || [];
    } catch {
      users = [];
    }
    render();
  } catch (err) {
    showMessage(err.message);
  }
}

// أرقام تعد تصاعدياً
function countUp(el, target) {
  const start = performance.now();
  function step(now) {
    const t = Math.min((now - start) / 900, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function render() {
  const today = new Date().toISOString().slice(0, 10);
  const total = tasks.length;
  const countBy = (key, id) => tasks.filter((t) => Number(get(t, key)) === id).length;
  const done = countBy(T.status, 3);
  const late = tasks.filter((t) => {
    const d = dateOnly(get(t, T.due));
    return d && d < today && Number(get(t, T.status)) !== 3;
  }).length;

  // --- الأرقام الرئيسية ---
  const values = {
    projects: projects.length,
    tasks: total,
    donePct: total ? Math.round((done / total) * 100) : 0,
    late,
  };
  document.querySelectorAll("[data-count]").forEach((el) => countUp(el, values[el.dataset.count]));

  // --- دائرة الحالات ---
  const donut = document.getElementById("donut");
  document.getElementById("donutTotal").textContent = total;
  let offset = 0;
  const segs = STATUSES.map((s) => {
    const n = countBy(T.status, s.id);
    const pct = total ? (n / total) * 100 : 0;
    const seg = { s, n, pct, offset };
    offset += pct;
    return seg;
  });
  segs.forEach(({ s, pct, offset }) => {
    if (!pct) return;
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("cx", 18);
    c.setAttribute("cy", 18);
    c.setAttribute("r", 15.9155);
    c.setAttribute("stroke", STATUS_COLORS[s.id]);
    c.setAttribute("stroke-dasharray", "0 100");
    c.setAttribute("stroke-dashoffset", -offset);
    donut.appendChild(c);
    requestAnimationFrame(() => requestAnimationFrame(() => c.setAttribute("stroke-dasharray", `${pct} ${100 - pct}`)));
  });
  document.getElementById("statusLegend").innerHTML = segs
    .map(({ s, n }) => `<div><i style="background:${STATUS_COLORS[s.id]}"></i>${esc(s.name)}<span>${n}</span></div>`)
    .join("");

  // --- أشرطة الأولويات ---
  document.getElementById("priorityBars").innerHTML = PRIORITIES.slice()
    .reverse()
    .map((p) => {
      const n = countBy(T.priority, p.id);
      const w = total ? Math.round((n / total) * 100) : 0;
      return `<div class="hbar"><div class="top"><span>${esc(p.name)}</span><span>${n}</span></div>
        <div class="track"><div class="fill" data-w="${w}" style="background:${PRIORITY_COLORS[p.id]}"></div></div></div>`;
    })
    .join("");

  // --- تقدم المشاريع ---
  document.getElementById("projectBars").innerHTML = projects.length
    ? projects
        .map((p) => {
          const id = get(p, P.id);
          const mine = tasks.filter((t) => String(get(t, T.project)) === String(id));
          const d = mine.filter((t) => Number(get(t, T.status)) === 3).length;
          const w = mine.length ? Math.round((d / mine.length) * 100) : 0;
          return `<div class="hbar"><div class="top"><span>${esc(get(p, P.name))}</span><span>${d} / ${mine.length} (${w}%)</span></div>
            <div class="track"><div class="fill" data-w="${w}" style="background:linear-gradient(90deg,#d6b48a,#b9835f)"></div></div></div>`;
        })
        .join("")
    : `<div class="empty">ما في مشاريع بعد</div>`;

  // --- توزيع المهام على المستخدمين ---
  const perUser = users
    .map((u) => ({ name: u.fullName, n: tasks.filter((t) => String(get(t, ["assignedToId"])) === String(u.userId)).length }))
    .sort((a, b) => b.n - a.n);
  const unassigned = tasks.filter((t) => !get(t, ["assignedToId"])).length;
  if (unassigned) perUser.push({ name: "غير مكلّفة", n: unassigned });
  const maxN = Math.max(1, ...perUser.map((x) => x.n));
  document.getElementById("userBars").innerHTML = perUser.length
    ? perUser
        .map((x) => `<div class="hbar"><div class="top"><span>${esc(x.name)}</span><span>${x.n}</span></div>
          <div class="track"><div class="fill" data-w="${Math.round((x.n / maxN) * 100)}" style="background:linear-gradient(90deg,#d9a99a,#b07a68)"></div></div></div>`)
        .join("")
    : `<div class="empty">ما في بيانات</div>`;

  // --- أقرب المهام تسليماً ---
  const upcoming = tasks
    .filter((t) => dateOnly(get(t, T.due)) && Number(get(t, T.status)) !== 3)
    .sort((a, b) => dateOnly(get(a, T.due)).localeCompare(dateOnly(get(b, T.due))))
    .slice(0, 5);
  document.getElementById("upcoming").innerHTML = upcoming.length
    ? upcoming
        .map((t) => {
          const d = dateOnly(get(t, T.due));
          const isLate = d < today;
          return `<div class="item ${isLate ? "late" : ""}"><span class="t">${esc(get(t, T.title))}</span>
            <small>${esc(d)}${isLate ? " (متأخرة)" : ""}</small></div>`;
        })
        .join("")
    : `<div class="empty">ما في مهام قادمة</div>`;

  // تشغيل حركة الأشرطة
  requestAnimationFrame(() =>
    document.querySelectorAll(".fill").forEach((el) => (el.style.width = el.dataset.w + "%"))
  );
}

load();
