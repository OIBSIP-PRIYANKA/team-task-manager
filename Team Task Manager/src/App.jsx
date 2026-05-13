import { useState, useEffect } from "react";

// ─── Fake Auth & Data Store ────────────────────────────────────────────────────
const MOCK_USERS = [
  { id: "u1", name: "Priyanka Sharma", email: "priyanka@gmail.com", password: "admin123", role: "Admin", avatar: "PS" },
  { id: "u2", name: "Rahul Verma", email: "rahul@gmail.com", password: "pass123", role: "Member", avatar: "RV" },
  { id: "u3", name: "Ankit Singh", email: "ankit@gmail.com", password: "pass123", role: "Member", avatar: "AS" },
];

const INIT_PROJECTS = [
  { id: "p1", title: "Website Redesign", description: "Full overhaul of marketing site", deadline: "2026-06-30", status: "Active", members: ["u1", "u2", "u3"] },
  { id: "p2", title: "Mobile App MVP", description: "iOS/Android launch build", deadline: "2026-07-15", status: "Active", members: ["u1", "u3"] },
];

const INIT_TASKS = [
  { id: "t1", projectId: "p1", title: "Design System Setup", description: "Define tokens & components", priority: "High", dueDate: "2026-05-20", assignedTo: "u2", status: "In Progress" },
  { id: "t2", projectId: "p1", title: "Homepage Hero Section", description: "Build hero with animations", priority: "High", dueDate: "2026-05-25", assignedTo: "u3", status: "Pending" },
  { id: "t3", projectId: "p1", title: "SEO Audit", description: "Run Lighthouse & fix issues", priority: "Medium", dueDate: "2026-04-30", assignedTo: "u2", status: "Pending" },
  { id: "t4", projectId: "p2", title: "Auth Flow", description: "JWT login/signup screens", priority: "High", dueDate: "2026-05-18", assignedTo: "u3", status: "Completed" },
  { id: "t5", projectId: "p2", title: "Push Notifications", description: "FCM integration", priority: "Low", dueDate: "2026-06-10", assignedTo: "u1", status: "Pending" },
  { id: "t6", projectId: "p1", title: "Analytics Setup", description: "GA4 + Mixpanel", priority: "Medium", dueDate: "2026-05-05", assignedTo: "u1", status: "Completed" },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 9);
const today = () => new Date().toISOString().split("T")[0];
const isOverdue = (d, status) => status !== "Completed" && d < today();

const priorityColor = { High: "#ef4444", Medium: "#f59e0b", Low: "#22c55e" };
const statusBg = {
  "Pending": { bg: "#1e293b", text: "#94a3b8", border: "#334155" },
  "In Progress": { bg: "#1e3a5f", text: "#60a5fa", border: "#1d4ed8" },
  "Completed": { bg: "#14532d", text: "#4ade80", border: "#16a34a" },
};

// ─── CSS Injection ─────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg:      #080c14;
    --surface: #0f1623;
    --card:    #141c2e;
    --border:  #1e2d45;
    --accent:  #6366f1;
    --accent2: #818cf8;
    --text:    #e2e8f0;
    --muted:   #64748b;
    --danger:  #ef4444;
    --success: #22c55e;
    --warn:    #f59e0b;
  }
  body { background: var(--bg); color: var(--text); font-family: 'DM Sans', sans-serif; min-height: 100vh; }
  h1,h2,h3,h4 { font-family: 'Syne', sans-serif; }
 
  /* Scrollbar */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }
 
  /* Layout */
  .app-shell { display: flex; min-height: 100vh; }
  .sidebar {
    width: 240px; min-height: 100vh; background: var(--surface);
    border-right: 1px solid var(--border); display: flex; flex-direction: column;
    position: fixed; top: 0; left: 0; bottom: 0; z-index: 100;
    transition: transform 0.3s;
  }
  .main { margin-left: 240px; flex: 1; min-height: 100vh; display: flex; flex-direction: column; }
  .topbar {
    height: 60px; border-bottom: 1px solid var(--border);
    display: flex; align-items: center; padding: 0 28px;
    background: var(--surface); position: sticky; top: 0; z-index: 50;
    gap: 12px;
  }
  .page { padding: 32px 28px; flex: 1; }
 
  /* Sidebar */
  .logo { padding: 20px 20px 12px; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid var(--border); margin-bottom: 8px; }
  .logo-icon { width: 32px; height: 32px; background: var(--accent); border-radius: 8px; display: grid; place-items: center; font-family:'Syne',sans-serif; font-weight:800; font-size:14px; color:#fff; }
  .logo-text { font-family:'Syne',sans-serif; font-weight:700; font-size:15px; color:var(--text); }
  .nav-item {
    display: flex; align-items: center; gap: 10px; padding: 10px 20px;
    color: var(--muted); cursor: pointer; border-radius: 0; font-size: 14px;
    transition: all 0.15s; border-left: 3px solid transparent; font-weight:500;
  }
  .nav-item:hover { color: var(--text); background: rgba(99,102,241,0.07); }
  .nav-item.active { color: var(--accent2); border-left-color: var(--accent); background: rgba(99,102,241,0.12); }
  .nav-section { font-size: 10px; font-weight:700; letter-spacing:.12em; color:var(--muted); padding: 16px 20px 4px; text-transform:uppercase; }
  .sidebar-bottom { margin-top: auto; border-top: 1px solid var(--border); padding: 14px 20px; display:flex; align-items:center; gap:10px; cursor:pointer; }
  .sidebar-bottom:hover .logout-label { color: var(--danger); }
 
  /* Avatar */
  .avatar {
    width: 32px; height: 32px; border-radius: 50%; background: var(--accent);
    display: grid; place-items: center; font-size: 11px; font-weight:700;
    font-family:'Syne',sans-serif; color:#fff; flex-shrink:0;
    border: 2px solid var(--border);
  }
  .avatar.sm { width:26px; height:26px; font-size:9px; }
  .avatar.lg { width:40px; height:40px; font-size:13px; }
 
  /* Cards */
  .card {
    background: var(--card); border: 1px solid var(--border); border-radius: 12px;
    padding: 20px; transition: border-color 0.2s;
  }
  .card:hover { border-color: #2d3f5e; }
 
  /* Stats */
  .stats-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; margin-bottom: 28px; }
  .stat-card {
    background: var(--card); border: 1px solid var(--border); border-radius: 12px;
    padding: 18px 20px; position:relative; overflow:hidden;
  }
  .stat-card::before {
    content:''; position:absolute; top:0; left:0; right:0; height:3px;
    background: var(--accent-color, var(--accent));
  }
  .stat-val { font-family:'Syne',sans-serif; font-size:28px; font-weight:800; margin-bottom:2px; }
  .stat-label { font-size:12px; color:var(--muted); font-weight:500; }
 
  /* Buttons */
  .btn {
    display: inline-flex; align-items:center; gap:6px; padding: 8px 16px;
    border-radius: 8px; border: none; cursor: pointer; font-size: 13px; font-weight:600;
    font-family: 'DM Sans', sans-serif; transition: all 0.15s;
  }
  .btn-primary { background: var(--accent); color: #fff; }
  .btn-primary:hover { background: var(--accent2); }
  .btn-ghost { background: transparent; color: var(--muted); border: 1px solid var(--border); }
  .btn-ghost:hover { color: var(--text); border-color: #334155; }
  .btn-danger { background: rgba(239,68,68,0.15); color: var(--danger); border: 1px solid rgba(239,68,68,0.3); }
  .btn-danger:hover { background: rgba(239,68,68,0.25); }
  .btn-sm { padding: 5px 10px; font-size: 12px; }
 
  /* Badges */
  .badge {
    display: inline-flex; align-items:center; gap:4px; padding: 3px 8px;
    border-radius: 20px; font-size: 11px; font-weight:600; border: 1px solid;
  }
 
  /* Forms */
  .form-group { margin-bottom: 16px; }
  .form-label { display:block; font-size:12px; font-weight:600; color:var(--muted); margin-bottom:6px; text-transform:uppercase; letter-spacing:.06em; }
  .form-input {
    width:100%; background: var(--bg); border: 1px solid var(--border); border-radius: 8px;
    padding: 9px 12px; color: var(--text); font-size: 14px; font-family:'DM Sans',sans-serif;
    outline: none; transition: border-color 0.15s;
  }
  .form-input:focus { border-color: var(--accent); }
  .form-input option { background: var(--card); }
 
  /* Modal */
  .modal-backdrop {
    position:fixed; inset:0; background:rgba(0,0,0,0.7); backdrop-filter:blur(4px);
    z-index:200; display:flex; align-items:center; justify-content:center; padding:20px;
    animation: fadeIn 0.15s;
  }
  .modal {
    background: var(--card); border: 1px solid var(--border); border-radius: 16px;
    padding: 28px; width: 100%; max-width: 480px; max-height: 90vh; overflow-y:auto;
    animation: slideUp 0.2s;
  }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  @keyframes slideUp { from { transform:translateY(20px); opacity:0; } to { transform:translateY(0); opacity:1; } }
 
  /* Task list */
  .task-row {
    display: flex; align-items: center; gap: 12px; padding: 14px 16px;
    border: 1px solid var(--border); border-radius: 10px; margin-bottom: 8px;
    background: var(--card); transition: all 0.15s; cursor:pointer;
  }
  .task-row:hover { border-color: var(--accent); transform: translateX(2px); }
  .task-row.completed { opacity: 0.6; }
  .task-checkbox {
    width:18px; height:18px; border-radius:50%; border:2px solid var(--border);
    display:grid; place-items:center; flex-shrink:0; cursor:pointer; transition:all 0.15s;
  }
  .task-checkbox.done { border-color: var(--success); background: var(--success); }
 
  /* Priority dot */
  .prio-dot { width:8px; height:8px; border-radius:50%; flex-shrink:0; }
 
  /* Project card */
  .proj-card {
    background: var(--card); border: 1px solid var(--border); border-radius: 14px;
    padding: 20px; cursor:pointer; transition: all 0.2s;
    position: relative; overflow:hidden;
  }
  .proj-card::after {
    content:''; position:absolute; inset:0; opacity:0;
    background: linear-gradient(135deg, rgba(99,102,241,0.06), transparent);
    transition: opacity 0.2s;
  }
  .proj-card:hover { border-color: var(--accent); transform:translateY(-2px); }
  .proj-card:hover::after { opacity:1; }
  .proj-progress { height:4px; background: var(--border); border-radius:2px; margin-top:12px; overflow:hidden; }
  .proj-progress-fill { height:100%; background: linear-gradient(90deg, var(--accent), var(--accent2)); border-radius:2px; transition:width 0.6s; }
 
  /* Auth */
  .auth-wrap { min-height:100vh; display:flex; align-items:center; justify-content:center; background:var(--bg); }
  .auth-card { background:var(--surface); border:1px solid var(--border); border-radius:20px; padding:40px; width:100%; max-width:400px; }
  .auth-logo { display:flex; align-items:center; gap:12px; margin-bottom:32px; }
  .auth-logo-icon { width:44px; height:44px; background:var(--accent); border-radius:12px; display:grid; place-items:center; font-family:'Syne',sans-serif; font-weight:800; font-size:18px; color:#fff; }
  .auth-title { font-family:'Syne',sans-serif; font-size:24px; font-weight:800; color:var(--text); }
  .auth-sub { font-size:13px; color:var(--muted); margin-bottom:28px; }
  .auth-switch { text-align:center; margin-top:20px; font-size:13px; color:var(--muted); }
  .auth-switch span { color:var(--accent2); cursor:pointer; font-weight:600; }
  .auth-switch span:hover { text-decoration:underline; }
  .error-msg { background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.3); color:var(--danger); padding:10px 14px; border-radius:8px; font-size:13px; margin-bottom:16px; }
 
  /* Tabs */
  .tabs { display:flex; gap:4px; background:var(--surface); border-radius:10px; padding:4px; margin-bottom:24px; border:1px solid var(--border); width:fit-content; }
  .tab { padding:7px 16px; border-radius:7px; font-size:13px; font-weight:600; cursor:pointer; color:var(--muted); transition:all 0.15s; }
  .tab.active { background:var(--card); color:var(--text); box-shadow:0 1px 4px rgba(0,0,0,0.3); }
 
  /* Empty */
  .empty { text-align:center; padding:48px 20px; color:var(--muted); }
  .empty-icon { font-size:40px; margin-bottom:12px; }
 
  /* Topbar search */
  .search-bar { flex:1; max-width:340px; background:var(--bg); border:1px solid var(--border); border-radius:8px; padding:7px 12px; color:var(--text); font-size:13px; font-family:'DM Sans',sans-serif; outline:none; }
  .search-bar:focus { border-color:var(--accent); }
  .search-bar::placeholder { color:var(--muted); }
 
  /* Section header */
  .section-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:20px; }
  .section-title { font-family:'Syne',sans-serif; font-size:20px; font-weight:700; }
 
  /* Members chip */
  .member-chips { display:flex; gap:6px; flex-wrap:wrap; }
  .member-chip { display:flex; align-items:center; gap:6px; background:var(--surface); border:1px solid var(--border); border-radius:20px; padding:4px 10px 4px 5px; font-size:12px; }
 
  /* Role badge */
  .role-admin { background:rgba(99,102,241,0.15); color:var(--accent2); border:1px solid rgba(99,102,241,0.3); }
  .role-member { background:rgba(148,163,184,0.1); color:var(--muted); border:1px solid var(--border); }
 
  /* Overdue flash */
  .overdue-badge { background:rgba(239,68,68,0.12); color:#fca5a5; border:1px solid rgba(239,68,68,0.25); }
 
  /* Notification dot */
  .notif-dot { width:8px; height:8px; background:var(--danger); border-radius:50%; position:absolute; top:8px; right:8px; }
 
  /* Responsive */
  @media (max-width: 900px) {
    .stats-grid { grid-template-columns: repeat(2,1fr); }
    .sidebar { transform: translateX(-100%); }
    .sidebar.open { transform: translateX(0); }
    .main { margin-left: 0; }
  }
`;

// ─── Icon Components (SVG) ──────────────────────────────────────────────────
const Icon = ({ name, size = 16 }) => {
  const icons = {
    dashboard: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>,
    projects: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" /></svg>,
    tasks: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" /></svg>,
    team: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" /></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg>,
    logout: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" /></svg>,
    close: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
    edit: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>,
    trash: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" /></svg>,
    calendar: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
    bell: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 01-3.46 0" /></svg>,
    filter: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" /></svg>,
    alert: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
  };
  return icons[name] || null;
};

// ─── Auth Screen ────────────────────────────────────────────────────────────
function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "Member" });
  const [error, setError] = useState("");

  const handle = () => {
    setError("");
    if (mode === "login") {
      const user = MOCK_USERS.find(u => u.email === form.email && u.password === form.password);
      if (!user) return setError("Invalid email or password.");
      onLogin(user);
    } else {
      if (!form.name || !form.email || !form.password) return setError("All fields are required.");
      const newUser = { id: uid(), name: form.name, email: form.email, password: form.password, role: form.role, avatar: form.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) };
      MOCK_USERS.push(newUser);
      onLogin(newUser);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">TM</div>
          <div>
            <div style={{ fontFamily: "Syne", fontWeight: 800, fontSize: 18, color: "var(--text)" }}>TaskFlow</div>
            <div style={{ fontSize: 11, color: "var(--muted)" }}>Team Task Manager</div>
          </div>
        </div>
        <div className="auth-title">{mode === "login" ? "Welcome back" : "Create account"}</div>
        <div className="auth-sub" style={{ marginTop: 4 }}>{mode === "login" ? "Sign in to your workspace" : "Join your team workspace"}</div>
        {error && <div className="error-msg">{error}</div>}
        {mode === "signup" && (
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" placeholder="Alex Rivera" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
        )}
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-input" type="email" placeholder="you@team.io" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-input" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        </div>
        {mode === "signup" && (
          <div className="form-group">
            <label className="form-label">Role</label>
            <select className="form-input" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
              <option>Member</option>
              <option>Admin</option>
            </select>
          </div>
        )}
        <button className="btn btn-primary" style={{ width: "100%", padding: "11px", marginTop: 4, fontSize: 14 }} onClick={handle}>
          {mode === "login" ? "Sign In" : "Create Account"}
        </button>
        <div className="auth-switch">
          {mode === "login" ? <>No account? <span onClick={() => setMode("signup")}>Sign up</span></> : <>Have an account? <span onClick={() => setMode("login")}>Sign in</span></>}
        </div>
        {mode === "login" && (
          <div style={{ marginTop: 16, padding: "10px 14px", background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: 8, fontSize: 12, color: "var(--muted)" }}>
            <strong style={{ color: "var(--accent2)" }}>Demo:</strong> priyanka@gmail.com / admin123
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Modal ─────────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 17 }}>{title}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Task Form ──────────────────────────────────────────────────────────────
function TaskForm({ task, projects, onSave, onClose }) {
  const [f, setF] = useState(task || { title: "", description: "", priority: "Medium", dueDate: "", assignedTo: "", status: "Pending", projectId: projects[0]?.id || "" });
  return (
    <>
      <div className="form-group"><label className="form-label">Title</label><input className="form-input" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="Task title" /></div>
      <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" rows={3} value={f.description} onChange={e => setF({ ...f, description: e.target.value })} placeholder="Details..." style={{ resize: "vertical" }} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="form-group"><label className="form-label">Priority</label>
          <select className="form-input" value={f.priority} onChange={e => setF({ ...f, priority: e.target.value })}>
            {["High", "Medium", "Low"].map(p => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div className="form-group"><label className="form-label">Status</label>
          <select className="form-input" value={f.status} onChange={e => setF({ ...f, status: e.target.value })}>
            {["Pending", "In Progress", "Completed"].map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="form-group"><label className="form-label">Due Date</label><input className="form-input" type="date" value={f.dueDate} onChange={e => setF({ ...f, dueDate: e.target.value })} /></div>
        <div className="form-group"><label className="form-label">Assign To</label>
          <select className="form-input" value={f.assignedTo} onChange={e => setF({ ...f, assignedTo: e.target.value })}>
            <option value="">Unassigned</option>
            {MOCK_USERS.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>
      </div>
      <div className="form-group"><label className="form-label">Project</label>
        <select className="form-input" value={f.projectId} onChange={e => setF({ ...f, projectId: e.target.value })}>
          {projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={() => { if (!f.title) return; onSave(f); onClose(); }}>Save Task</button>
      </div>
    </>
  );
}

// ─── Project Form ───────────────────────────────────────────────────────────
function ProjectForm({ project, onSave, onClose }) {
  const [f, setF] = useState(project || { title: "", description: "", deadline: "", status: "Active", members: [] });
  const toggleMember = id => setF({ ...f, members: f.members.includes(id) ? f.members.filter(m => m !== id) : [...f.members, id] });
  return (
    <>
      <div className="form-group"><label className="form-label">Project Name</label><input className="form-input" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="My Awesome Project" /></div>
      <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" rows={3} value={f.description} onChange={e => setF({ ...f, description: e.target.value })} placeholder="What's this project about?" style={{ resize: "vertical" }} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="form-group"><label className="form-label">Deadline</label><input className="form-input" type="date" value={f.deadline} onChange={e => setF({ ...f, deadline: e.target.value })} /></div>
        <div className="form-group"><label className="form-label">Status</label>
          <select className="form-input" value={f.status} onChange={e => setF({ ...f, status: e.target.value })}>
            {["Active", "On Hold", "Completed"].map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div className="form-group"><label className="form-label">Team Members</label>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {MOCK_USERS.map(u => (
            <label key={u.id} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", padding: "6px 0" }}>
              <input type="checkbox" checked={f.members.includes(u.id)} onChange={() => toggleMember(u.id)} style={{ accentColor: "var(--accent)" }} />
              <div className="avatar sm" style={{ background: u.role === "Admin" ? "var(--accent)" : "#475569" }}>{u.avatar}</div>
              <span style={{ fontSize: 13 }}>{u.name}</span>
              <span className={`badge ${u.role === "Admin" ? "role-admin" : "role-member"}`} style={{ fontSize: 10, marginLeft: "auto" }}>{u.role}</span>
            </label>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={() => { if (!f.title) return; onSave(f); onClose(); }}>Save Project</button>
      </div>
    </>
  );
}

// ─── Dashboard Page ─────────────────────────────────────────────────────────
function DashboardPage({ user, tasks, projects }) {
  const myTasks = tasks.filter(t => t.assignedTo === user.id || user.role === "Admin");
  const completed = myTasks.filter(t => t.status === "Completed").length;
  const inProgress = myTasks.filter(t => t.status === "In Progress").length;
  const overdue = myTasks.filter(t => isOverdue(t.dueDate, t.status)).length;
  const pending = myTasks.filter(t => t.status === "Pending").length;

  const stats = [
    { label: "Total Tasks", val: myTasks.length, color: "#6366f1" },
    { label: "Completed", val: completed, color: "#22c55e" },
    { label: "In Progress", val: inProgress, color: "#60a5fa" },
    { label: "Overdue", val: overdue, color: "#ef4444" },
  ];

  const recent = [...myTasks].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 5);

  return (
    <div className="page">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Good day, {user.name.split(" ")[0]} 👋</h1>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>Here's what's happening with your team today.</p>
      </div>

      <div className="stats-grid">
        {stats.map(s => (
          <div className="stat-card" key={s.label} style={{ "--accent-color": s.color }}>
            <div className="stat-val" style={{ color: s.color }}>{s.val}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {overdue > 0 && (
        <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 10, padding: "12px 16px", marginBottom: 24, display: "flex", alignItems: "center", gap: 10 }}>
          <Icon name="alert" size={16} /><span style={{ fontSize: 13, color: "#fca5a5" }}><strong>{overdue}</strong> task{overdue > 1 ? "s" : ""} {overdue > 1 ? "are" : "is"} overdue. Review and update them.</span>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div>
          <div className="section-header"><h2 className="section-title">Recent Tasks</h2></div>
          {recent.length === 0 ? <div className="empty"><div className="empty-icon">📋</div><p>No tasks yet</p></div> :
            recent.map(t => <TaskRow key={t.id} task={t} />)}
        </div>
        <div>
          <div className="section-header"><h2 className="section-title">Active Projects</h2></div>
          {projects.filter(p => p.status === "Active").map(p => {
            const ptasks = tasks.filter(t => t.projectId === p.id);
            const pct = ptasks.length ? Math.round(ptasks.filter(t => t.status === "Completed").length / ptasks.length * 100) : 0;
            return (
              <div className="card" key={p.id} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{p.title}</div>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>{pct}%</div>
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 10 }}>{ptasks.length} tasks</div>
                <div className="proj-progress"><div className="proj-progress-fill" style={{ width: `${pct}%` }} /></div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Task Row ───────────────────────────────────────────────────────────────
function TaskRow({ task, onToggle, onClick }) {
  const user = MOCK_USERS.find(u => u.id === task.assignedTo);
  const overdue = isOverdue(task.dueDate, task.status);
  const sb = statusBg[task.status];
  return (
    <div className={`task-row ${task.status === "Completed" ? "completed" : ""}`} onClick={onClick}>
      <div className={`task-checkbox ${task.status === "Completed" ? "done" : ""}`} onClick={e => { e.stopPropagation(); onToggle && onToggle(task); }}>
        {task.status === "Completed" && <Icon name="check" size={10} />}
      </div>
      <div className="prio-dot" style={{ background: priorityColor[task.priority] }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{task.title}</div>
        {task.dueDate && <div style={{ fontSize: 11, color: overdue ? "var(--danger)" : "var(--muted)", marginTop: 2, display: "flex", alignItems: "center", gap: 3 }}>
          <Icon name="calendar" size={10} /> {task.dueDate} {overdue && "· Overdue"}
        </div>}
      </div>
      <span className="badge" style={{ background: sb.bg, color: sb.text, borderColor: sb.border, fontSize: 10, whiteSpace: "nowrap" }}>{task.status}</span>
      {user && <div className="avatar sm" title={user.name}>{user.avatar}</div>}
    </div>
  );
}

// ─── Tasks Page ─────────────────────────────────────────────────────────────
function TasksPage({ user, tasks, setTasks, projects }) {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // null | "create" | task obj
  const [projFilter, setProjFilter] = useState("all");

  const mine = user.role === "Admin" ? tasks : tasks.filter(t => t.assignedTo === user.id);
  const filtered = mine
    .filter(t => filter === "All" || t.status === filter)
    .filter(t => projFilter === "all" || t.projectId === projFilter)
    .filter(t => !search || t.title.toLowerCase().includes(search.toLowerCase()));

  const toggleStatus = t => setTasks(prev => prev.map(x => x.id === t.id ? { ...x, status: x.status === "Completed" ? "Pending" : "Completed" } : x));
  const saveTask = f => {
    if (f.id) setTasks(prev => prev.map(x => x.id === f.id ? f : x));
    else setTasks(prev => [...prev, { ...f, id: uid() }]);
  };
  const deleteTask = id => setTasks(prev => prev.filter(t => t.id !== id));

  return (
    <div className="page">
      <div className="section-header">
        <h1 className="section-title">Tasks</h1>
        <button className="btn btn-primary" onClick={() => setModal("create")}><Icon name="plus" /> New Task</button>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <input className="search-bar" style={{ flex: 1, minWidth: 160, maxWidth: 280 }} placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="form-input" style={{ width: "auto", fontSize: 13 }} value={projFilter} onChange={e => setProjFilter(e.target.value)}>
          <option value="all">All Projects</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
      </div>

      <div className="tabs">
        {["All", "Pending", "In Progress", "Completed"].map(f => (
          <div key={f} className={`tab ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f}</div>
        ))}
      </div>

      {filtered.length === 0
        ? <div className="empty"><div className="empty-icon">✅</div><p>No tasks match your filters</p></div>
        : filtered.map(t => (
          <div key={t.id} style={{ position: "relative" }}>
            <TaskRow task={t} onToggle={toggleStatus} onClick={() => setModal(t)} />
            {user.role === "Admin" && (
              <button className="btn btn-danger btn-sm" style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)" }}
                onClick={e => { e.stopPropagation(); deleteTask(t.id); }}>
                <Icon name="trash" size={12} />
              </button>
            )}
          </div>
        ))
      }

      {modal && (
        <Modal title={modal === "create" ? "New Task" : "Edit Task"} onClose={() => setModal(null)}>
          <TaskForm task={modal === "create" ? null : modal} projects={projects} onSave={saveTask} onClose={() => setModal(null)} />
        </Modal>
      )}
    </div>
  );
}

// ─── Projects Page ──────────────────────────────────────────────────────────
function ProjectsPage({ user, projects, setProjects, tasks, setTasks }) {
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [taskModal, setTaskModal] = useState(false);

  const saveProject = f => {
    if (f.id) setProjects(prev => prev.map(p => p.id === f.id ? f : p));
    else setProjects(prev => [...prev, { ...f, id: uid() }]);
  };
  const saveTask = f => setTasks(prev => f.id ? prev.map(t => t.id === f.id ? f : t) : [...prev, { ...f, id: uid() }]);
  const toggleTask = t => setTasks(prev => prev.map(x => x.id === t.id ? { ...x, status: x.status === "Completed" ? "Pending" : "Completed" } : x));

  if (selected) {
    const proj = projects.find(p => p.id === selected);
    const ptasks = tasks.filter(t => t.projectId === selected);
    const members = MOCK_USERS.filter(u => proj.members?.includes(u.id));
    const pct = ptasks.length ? Math.round(ptasks.filter(t => t.status === "Completed").length / ptasks.length * 100) : 0;
    return (
      <div className="page">
        <button className="btn btn-ghost" style={{ marginBottom: 20 }} onClick={() => setSelected(null)}>← Back to Projects</button>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>{proj.title}</h1>
            <p style={{ color: "var(--muted)", fontSize: 14 }}>{proj.description}</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {user.role === "Admin" && <button className="btn btn-ghost btn-sm" onClick={() => setModal(proj)}><Icon name="edit" size={12} /> Edit</button>}
            <button className="btn btn-primary btn-sm" onClick={() => setTaskModal(true)}><Icon name="plus" size={12} /> Task</button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 24 }}>
          <div className="card">
            <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 4 }}>DEADLINE</div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{proj.deadline || "—"}</div>
          </div>
          <div className="card">
            <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 4 }}>STATUS</div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{proj.status}</div>
          </div>
          <div className="card">
            <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 4 }}>PROGRESS</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--accent2)" }}>{pct}%</div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
          <div>
            <h3 style={{ fontFamily: "Syne", fontWeight: 700, marginBottom: 12 }}>Tasks ({ptasks.length})</h3>
            {ptasks.length === 0
              ? <div className="empty"><div className="empty-icon">📌</div><p>No tasks yet</p></div>
              : ptasks.map(t => <TaskRow key={t.id} task={t} onToggle={toggleTask} onClick={() => { }} />)}
          </div>
          <div>
            <h3 style={{ fontFamily: "Syne", fontWeight: 700, marginBottom: 12 }}>Team ({members.length})</h3>
            {members.map(u => (
              <div key={u.id} className="member-chip" style={{ marginBottom: 8 }}>
                <div className="avatar sm">{u.avatar}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{u.name}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>{u.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {taskModal && (
          <Modal title="New Task" onClose={() => setTaskModal(false)}>
            <TaskForm projects={[proj]} onSave={saveTask} onClose={() => setTaskModal(false)} />
          </Modal>
        )}
        {modal && (
          <Modal title="Edit Project" onClose={() => setModal(null)}>
            <ProjectForm project={modal} onSave={saveProject} onClose={() => setModal(null)} />
          </Modal>
        )}
      </div>
    );
  }

  return (
    <div className="page">
      <div className="section-header">
        <h1 className="section-title">Projects</h1>
        {user.role === "Admin" && <button className="btn btn-primary" onClick={() => setModal("create")}><Icon name="plus" /> New Project</button>}
      </div>

      {projects.length === 0
        ? <div className="empty"><div className="empty-icon">📁</div><p>No projects yet</p></div>
        : <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }}>
          {projects.map(p => {
            const ptasks = tasks.filter(t => t.projectId === p.id);
            const pct = ptasks.length ? Math.round(ptasks.filter(t => t.status === "Completed").length / ptasks.length * 100) : 0;
            const members = MOCK_USERS.filter(u => p.members?.includes(u.id));
            return (
              <div className="proj-card" key={p.id} onClick={() => setSelected(p.id)}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 15 }}>{p.title}</h3>
                  <span className="badge" style={{ background: p.status === "Active" ? "rgba(34,197,94,0.12)" : "rgba(100,116,139,0.12)", color: p.status === "Active" ? "#4ade80" : "var(--muted)", borderColor: p.status === "Active" ? "rgba(34,197,94,0.3)" : "var(--border)", fontSize: 10 }}>{p.status}</span>
                </div>
                <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12, lineHeight: 1.5 }}>{p.description}</p>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>
                  <span>{ptasks.length} tasks</span>
                  <span>{pct}% complete</span>
                </div>
                <div className="proj-progress"><div className="proj-progress-fill" style={{ width: `${pct}%` }} /></div>
                <div style={{ display: "flex", marginTop: 12, gap: -4 }}>
                  {members.slice(0, 4).map((u, i) => (
                    <div key={u.id} className="avatar sm" title={u.name} style={{ marginLeft: i > 0 ? -6 : 0, border: "2px solid var(--card)" }}>{u.avatar}</div>
                  ))}
                  {members.length > 4 && <div className="avatar sm" style={{ marginLeft: -6, background: "var(--border)", fontSize: 9 }}>+{members.length - 4}</div>}
                </div>
              </div>
            );
          })}
        </div>
      }

      {modal && (
        <Modal title={modal === "create" ? "New Project" : "Edit Project"} onClose={() => setModal(null)}>
          <ProjectForm project={modal === "create" ? null : modal} onSave={saveProject} onClose={() => setModal(null)} />
        </Modal>
      )}
    </div>
  );
}

// ─── Team Page ──────────────────────────────────────────────────────────────
function TeamPage({ user, tasks }) {
  return (
    <div className="page">
      <div className="section-header"><h1 className="section-title">Team</h1></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 16 }}>
        {MOCK_USERS.map(u => {
          const utasks = tasks.filter(t => t.assignedTo === u.id);
          const done = utasks.filter(t => t.status === "Completed").length;
          return (
            <div className="card" key={u.id} style={{ textAlign: "center", padding: "28px 20px" }}>
              <div className="avatar lg" style={{ margin: "0 auto 12px", width: 52, height: 52, fontSize: 16, background: u.role === "Admin" ? "var(--accent)" : "#475569" }}>{u.avatar}</div>
              <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{u.name}</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12 }}>{u.email}</div>
              <span className={`badge ${u.role === "Admin" ? "role-admin" : "role-member"}`}>{u.role}</span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 16 }}>
                <div style={{ background: "var(--surface)", borderRadius: 8, padding: "8px", border: "1px solid var(--border)" }}>
                  <div style={{ fontFamily: "Syne", fontWeight: 800, fontSize: 20, color: "var(--accent2)" }}>{utasks.length}</div>
                  <div style={{ fontSize: 10, color: "var(--muted)" }}>Tasks</div>
                </div>
                <div style={{ background: "var(--surface)", borderRadius: 8, padding: "8px", border: "1px solid var(--border)" }}>
                  <div style={{ fontFamily: "Syne", fontWeight: 800, fontSize: 20, color: "var(--success)" }}>{done}</div>
                  <div style={{ fontSize: 10, color: "var(--muted)" }}>Done</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Sidebar ────────────────────────────────────────────────────────────────
function Sidebar({ user, page, setPage, onLogout }) {
  const nav = [
    { id: "dashboard", label: "Dashboard", icon: "dashboard" },
    { id: "tasks", label: "Tasks", icon: "tasks" },
    { id: "projects", label: "Projects", icon: "projects" },
    { id: "team", label: "Team", icon: "team" },
  ];
  return (
    <div className="sidebar">
      <div className="logo">
        <div className="logo-icon">TM</div>
        <div>
          <div className="logo-text">TaskFlow</div>
          <div style={{ fontSize: 10, color: "var(--muted)" }}>Workspace</div>
        </div>
      </div>
      <div className="nav-section">Navigation</div>
      {nav.map(n => (
        <div key={n.id} className={`nav-item ${page === n.id ? "active" : ""}`} onClick={() => setPage(n.id)}>
          <Icon name={n.icon} size={15} />{n.label}
        </div>
      ))}
      <div className="sidebar-bottom" onClick={onLogout}>
        <div className="avatar sm" style={{ background: user.role === "Admin" ? "var(--accent)" : "#475569" }}>{user.avatar}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</div>
          <div style={{ fontSize: 10, color: "var(--muted)" }}>{user.role}</div>
        </div>
        <div className="logout-label" style={{ color: "var(--muted)", transition: "color 0.15s" }}><Icon name="logout" size={14} /></div>
      </div>
    </div>
  );
}

// ─── App Root ────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [tasks, setTasks] = useState(INIT_TASKS);
  const [projects, setProjects] = useState(INIT_PROJECTS);

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  if (!user) return <AuthScreen onLogin={setUser} />;

  const pages = {
    dashboard: <DashboardPage user={user} tasks={tasks} projects={projects} />,
    tasks: <TasksPage user={user} tasks={tasks} setTasks={setTasks} projects={projects} />,
    projects: <ProjectsPage user={user} projects={projects} setProjects={setProjects} tasks={tasks} setTasks={setTasks} />,
    team: <TeamPage user={user} tasks={tasks} />,
  };

  const overdueCnt = tasks.filter(t => isOverdue(t.dueDate, t.status) && (t.assignedTo === user.id || user.role === "Admin")).length;

  return (
    <div className="app-shell">
      <Sidebar user={user} page={page} setPage={setPage} onLogout={() => setUser(null)} />
      <div className="main">
        <div className="topbar">
          <input className="search-bar" placeholder="Search anything..." style={{ flex: 1, maxWidth: 320 }} />
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ position: "relative", cursor: "pointer", color: "var(--muted)" }} onClick={() => setPage("tasks")}>
              <Icon name="bell" size={18} />
              {overdueCnt > 0 && <div className="notif-dot">{overdueCnt > 9 ? "9+" : overdueCnt}</div>}
            </div>
            <div className="avatar" style={{ background: user.role === "Admin" ? "var(--accent)" : "#475569", cursor: "pointer" }}>{user.avatar}</div>
          </div>
        </div>
        {pages[page]}
      </div>
    </div>
  );
}