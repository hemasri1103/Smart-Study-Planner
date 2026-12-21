
import { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, BookOpen, CalendarDays, ChartNoAxesCombined,
  Settings, Bell, Search, Plus, Clock, CheckCircle2,
  Circle, Flame, Target, TrendingUp, Trash2, LogOut, Pencil, X,
  User, Mail, CalendarCheck, Timer, AlertCircle
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, Tooltip
} from "recharts";

import "./App.css";
import Login from "./Login";

import {
  getSessions,
  addSession,
  updateSessionStatus,
  deleteSession,
  updateSession
} from "./api/api";

const routes = {
  Dashboard: "/dashboard",
  "My Sessions": "/sessions",
  Calendar: "/calendar",
  Progress: "/progress",
  Settings: "/settings",
};

function dateKey(value) {
  if (!value) return "";
  return String(value).slice(0, 10);
}

function todayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value) {
  if (!value) return "No date";
  return new Date(`${dateKey(value)}T00:00:00`).toLocaleDateString(
    "en-US",
    { day: "numeric", month: "short", year: "numeric" }
  );
}

// Calculate the reminder date and time using the user's local time.
function getReminderDateTime(session) {
  const day = dateKey(session.date);
  const time = session.reminderTime || "09:00";

  if (!day) return null;

  return new Date(`${day}T${time}:00`);
}

// Determine whether a pending session is due or overdue.
function getSessionTiming(session, now) {
  if (session.status === "Completed") return "";

  const reminderDate = getReminderDateTime(session);

  if (!reminderDate || Number.isNaN(reminderDate.getTime())) {
    return "";
  }

  const difference = reminderDate.getTime() - now.getTime();

  if (difference < 0) return "Overdue";

  // Due Now means the reminder is within the next 60 minutes.
  if (difference <= 60 * 60 * 1000) return "Due Now";

  return "";
}

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const active =
    Object.keys(routes).find(
      (name) => routes[name] === location.pathname
    ) || "Dashboard";

  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState("60");
  const [reminderTime, setReminderTime] = useState("09:00");
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Refresh reminder labels every minute.
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (
      location.pathname === "/" ||
      !Object.values(routes).includes(location.pathname)
    ) {
      navigate("/dashboard", { replace: true });
    }
  }, [location.pathname, navigate]);

  useEffect(() => {
    if (token) loadSessions();
  }, [token]);

  async function loadSessions() {
    try {
      setLoading(true);
      const data = await getSessions(token);
      setItems(data);
      setError("");
    } catch (err) {
      setError(err.message);
      if (err.message.toLowerCase().includes("token")) logout();
    } finally {
      setLoading(false);
    }
  }

  function handleLogin(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    navigate("/dashboard");
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    setItems([]);
    setShowForm(false);
    navigate("/dashboard");
  }

  function resetForm() {
    setSubject("");
    setTopic("");
    setDate("");
    setDuration("60");
    setReminderTime("09:00");
    setEditingId(null);
    setShowForm(false);
  }

  async function handleAddSession(e) {
    e.preventDefault();

    try {
      const newSession = await addSession(
        {
          subject,
          topic,
          date,
          duration: Number(duration),
          reminderTime,
        },
        token
      );

      setItems((previous) => [...previous, newSession]);
      resetForm();
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  function handleEditSession(session) {
    setEditingId(session._id);
    setSubject(session.subject);
    setTopic(session.topic || "");
    setDate(dateKey(session.date));
    setDuration(String(session.duration));
    setReminderTime(session.reminderTime || "09:00");
    setShowForm(true);
    setError("");
    navigate("/sessions");
  }

  async function handleUpdateSession(e) {
    e.preventDefault();

    try {
      const updated = await updateSession(
        editingId,
        {
          subject,
          topic,
          date,
          duration: Number(duration),
          reminderTime,
        },
        token
      );

      setItems((previous) =>
        previous.map((item) =>
          item._id === updated._id ? updated : item
        )
      );

      resetForm();
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleSession(session) {
    const newStatus =
      session.status === "Completed" ? "Pending" : "Completed";

    try {
      const updated = await updateSessionStatus(
        session._id,
        newStatus,
        token
      );

      setItems((previous) =>
        previous.map((item) =>
          item._id === updated._id ? updated : item
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteSession(id) {
    if (!window.confirm("Are you sure you want to delete this session?")) {
      return;
    }

    try {
      await deleteSession(id, token);
      setItems((previous) =>
        previous.filter((item) => item._id !== id)
      );
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  const completedItems = items.filter(
    (session) => session.status === "Completed"
  );

  const pendingItems = items.filter(
    (session) => session.status !== "Completed"
  );

  const completed = completedItems.length;

  const progress = items.length
    ? Math.round((completed / items.length) * 100)
    : 0;

  const completedMinutes = completedItems.reduce(
    (total, session) => total + Number(session.duration || 0),
    0
  );

  const todaySessions = items.filter(
    (session) => dateKey(session.date) === todayKey()
  );

  const dueNowItems = pendingItems.filter(
    (session) => getSessionTiming(session, currentTime) === "Due Now"
  );

  const overdueItems = pendingItems.filter(
    (session) => getSessionTiming(session, currentTime) === "Overdue"
  );

  const upcomingSessions = pendingItems
    .filter((session) => {
      const reminderDate = getReminderDateTime(session);
      return reminderDate && reminderDate > currentTime;
    })
    .sort(
      (a, b) =>
        getReminderDateTime(a) - getReminderDateTime(b)
    );

  const weeklyData = useMemo(() => {
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setDate(day.getDate() - i);

      const key =
        `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;

      const hours = items
        .filter((session) => dateKey(session.date) === key)
        .reduce(
          (total, session) =>
            total + Number(session.duration || 0) / 60,
          0
        );

      days.push({
        day: day.toLocaleDateString("en-US", { weekday: "short" }),
        hours: Number(hours.toFixed(1)),
      });
    }

    return days;
  }, [items]);

  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  const displayName = user?.name || "Student";

  function openAddForm() {
    resetForm();
    setShowForm(true);
    navigate("/sessions");
  }

  function renderTimingBadge(session) {
    const timing = getSessionTiming(session, currentTime);

    if (!timing) return null;

    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "5px",
          width: "fit-content",
          padding: "5px 9px",
          marginTop: "6px",
          borderRadius: "6px",
          fontSize: "12px",
          fontWeight: "600",
          color: timing === "Overdue" ? "#f87171" : "#fbbf24",
          background:
            timing === "Overdue"
              ? "rgba(248, 113, 113, 0.12)"
              : "rgba(251, 191, 36, 0.12)",
        }}
      >
        <AlertCircle size={13} />
        {timing}
      </span>
    );
  }

  function renderSessionForm() {
    if (!showForm) return null;

    return (
      <form
        className="session-form"
        onSubmit={editingId ? handleUpdateSession : handleAddSession}
      >
        <input
          placeholder="Subject name"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
        />

        <input
          placeholder="Topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          required
        />

        <label>Study date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <label>Duration (minutes)</label>
        <input
          type="number"
          min="1"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          required
        />

        <label>Reminder time</label>
        <input
          type="time"
          value={reminderTime}
          onChange={(e) => setReminderTime(e.target.value)}
          required
        />

        <button className="primary-btn" type="submit">
          {editingId ? "Save Changes" : "Save Session"}
        </button>

        <button
          className="icon-btn"
          type="button"
          onClick={resetForm}
        >
          <X size={16} /> Cancel
        </button>
      </form>
    );
  }

  function renderSessionList(list) {
    if (loading) return <p>Loading sessions...</p>;

    if (list.length === 0) {
      return <p>No study sessions found.</p>;
    }

    return (
      <div className="session-list">
        {list.map((session) => (
          <div className="session-row" key={session._id}>
            <div className="subject-icon">
              <BookOpen />
            </div>

            <div className="session-info">
              <strong>{session.subject}</strong>

              <small>
                <Clock size={13} />
                {formatDate(session.date)} · {session.duration} minutes
              </small>

              <small>{session.topic}</small>

              {session.reminderTime && (
                <small>
                  <Bell size={13} /> Reminder: {session.reminderTime}
                </small>
              )}

              {renderTimingBadge(session)}
            </div>

            <button
              className={`status ${session.status.toLowerCase()}`}
              onClick={() => toggleSession(session)}
            >
              {session.status === "Completed"
                ? <CheckCircle2 size={14} />
                : <Circle size={14} />}
              {session.status}
            </button>

            <button
              className="icon-btn"
              title="Edit session"
              onClick={() => handleEditSession(session)}
            >
              <Pencil size={16} />
            </button>

            <button
              className="icon-btn"
              title="Delete session"
              onClick={() => handleDeleteSession(session._id)}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    );
  }

  function renderChart() {
    return (
      <div className="panel progress-panel">
        <div className="panel-heading">
          <div>
            <h3>Weekly Study Activity</h3>
            <p>Study hours from your saved sessions</p>
          </div>
          <TrendingUp color="#a78bfa" />
        </div>

        <div className="chart-area">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient
                  id="purpleFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
                </linearGradient>
              </defs>

              <XAxis
                dataKey="day"
                stroke="#77748a"
                tickLine={false}
                axisLine={false}
              />

              <Tooltip
                contentStyle={{
                  background: "#211b35",
                  border: "1px solid #44365e",
                  borderRadius: 10
                }}
              />

              <Area
                type="monotone"
                dataKey="hours"
                stroke="#a78bfa"
                strokeWidth={3}
                fill="url(#purpleFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  function renderDashboard() {
    return (
      <>
        <section className="stats-grid">
          <Stat
            icon={BookOpen}
            label="Total Sessions"
            value={items.length}
            note="Your study sessions"
          />
          <Stat
            icon={CheckCircle2}
            label="Completed"
            value={completed}
            note="Great work!"
          />
          <Stat
            icon={Clock}
            label="Pending"
            value={pendingItems.length}
            note="Keep going!"
          />
          <Stat
            icon={Target}
            label="Progress"
            value={`${progress}%`}
            note="Your completion rate"
          />
        </section>

        <section className="stats-grid" style={{ marginTop: "18px" }}>
          <Stat
            icon={Bell}
            label="Due Now"
            value={dueNowItems.length}
            note="Reminders within 60 minutes"
          />
          <Stat
            icon={AlertCircle}
            label="Overdue"
            value={overdueItems.length}
            note="Reminder time has passed"
          />
        </section>

        <section className="content-grid">
          <div className="panel sessions-panel">
            <div className="panel-heading">
              <div>
                <h3>Today's Sessions</h3>
                <p>Your study plan for today</p>
              </div>
              <button className="primary-btn" onClick={openAddForm}>
                <Plus size={17} /> Add Session
              </button>
            </div>

            {renderSessionList(todaySessions)}
          </div>

          {renderChart()}
        </section>

        <section className="bottom-grid">
          <div className="panel quick-panel">
            <h3>Quick Actions</h3>
            <div className="quick-actions">
              <button onClick={openAddForm}>
                <Plus /> Add New Session
              </button>
              <button onClick={() => navigate("/sessions")}>
                <BookOpen /> View All Sessions
              </button>
              <button onClick={() => navigate("/progress")}>
                <ChartNoAxesCombined /> View Progress
              </button>
            </div>
          </div>

          <div className="panel reminder-panel">
            <h3>Upcoming Reminder 🔔</h3>
            {upcomingSessions.length > 0 ? (
              <div className="reminder">
                <div className="reminder-icon"><Clock /></div>
                <div>
                  <strong>{upcomingSessions[0].subject}</strong>
                  <small>
                    {formatDate(upcomingSessions[0].date)} ·
                    {" "}{upcomingSessions[0].reminderTime || "No reminder time"}
                  </small>
                </div>
              </div>
            ) : (
              <p>No upcoming pending sessions.</p>
            )}
            <p className="reminder-note">
              Stay focused. Every small step counts!
            </p>
          </div>
        </section>
      </>
    );
  }

  function renderMySessions() {
    return (
      <div className="panel sessions-panel">
        <div className="panel-heading">
          <div>
            <h3>All Study Sessions</h3>
            <p>Manage your complete study schedule</p>
          </div>
          <button className="primary-btn" onClick={() => {
            resetForm();
            setShowForm(true);
          }}>
            <Plus size={17} /> Add Session
          </button>
        </div>

        {renderSessionForm()}
        {renderSessionList(items)}
      </div>
    );
  }

  function renderCalendar() {
    const grouped = [...items]
      .sort((a, b) => dateKey(a.date).localeCompare(dateKey(b.date)))
      .reduce((groups, session) => {
        const key = dateKey(session.date);
        if (!groups[key]) groups[key] = [];
        groups[key].push(session);
        return groups;
      }, {});

    const dates = Object.keys(grouped);

    return (
      <div className="panel sessions-panel">
        <div className="panel-heading">
          <div>
            <h3>Study Calendar</h3>
            <p>Your sessions arranged by study date</p>
          </div>
          <button className="primary-btn" onClick={openAddForm}>
            <Plus size={17} /> Add Session
          </button>
        </div>

        {renderSessionForm()}

        {dates.length === 0 ? (
          <p>No sessions scheduled. Add a session to your calendar.</p>
        ) : (
          <div style={{ display: "grid", gap: "20px" }}>
            {dates.map((day) => (
              <div key={day}>
                <h3 style={{ marginBottom: "12px" }}>
                  <CalendarDays
                    size={18}
                    style={{ verticalAlign: "middle", marginRight: "8px" }}
                  />
                  {formatDate(day)}
                  {day === todayKey() ? " (Today)" : ""}
                </h3>
                {renderSessionList(grouped[day])}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  function renderProgress() {
    return (
      <>
        <section className="stats-grid">
          <Stat
            icon={BookOpen}
            label="Total Sessions"
            value={items.length}
            note="Sessions planned"
          />
          <Stat
            icon={CheckCircle2}
            label="Completed"
            value={completed}
            note="Sessions finished"
          />
          <Stat
            icon={Timer}
            label="Study Minutes"
            value={completedMinutes}
            note="Minutes completed"
          />
          <Stat
            icon={Target}
            label="Completion"
            value={`${progress}%`}
            note="Overall progress"
          />
        </section>

        {renderChart()}

        <div className="panel progress-panel" style={{ marginTop: "20px" }}>
          <h3>Overall Completion</h3>
          <p>{completed} out of {items.length} sessions completed</p>
          <div className="progress-track">
            <div style={{ width: `${progress}%` }} />
          </div>
          <div className="progress-footer">
            <span>Study progress</span>
            <strong>{progress}%</strong>
          </div>
        </div>
      </>
    );
  }

  function renderSettings() {
    return (
      <div className="panel sessions-panel">
        <div className="panel-heading">
          <div>
            <h3>Account Settings</h3>
            <p>View your account information</p>
          </div>
          <Settings color="#a78bfa" />
        </div>

        <div style={{ display: "grid", gap: "22px", maxWidth: "600px" }}>
          <div className="reminder">
            <div className="avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{displayName}</strong>
              <small>Student Account</small>
            </div>
          </div>

          <div>
            <p><User size={17} style={{ verticalAlign: "middle" }} /> Name</p>
            <strong>{user?.name || "Student"}</strong>
          </div>

          <div>
            <p><Mail size={17} style={{ verticalAlign: "middle" }} /> Email</p>
            <strong>{user?.email || "Email not available"}</strong>
          </div>

          <div>
            <p><CalendarCheck size={17} style={{ verticalAlign: "middle" }} /> Account</p>
            <strong>Smart Study Planner Student Account</strong>
          </div>

          <div className="panel" style={{ padding: "18px" }}>
            <h3>Study Summary</h3>
            <p>Total sessions: {items.length}</p>
            <p>Completed sessions: {completed}</p>
            <p>Pending sessions: {pendingItems.length}</p>
            <p>Due now: {dueNowItems.length}</p>
            <p>Overdue: {overdueItems.length}</p>
            <p>Completion rate: {progress}%</p>
          </div>

          <button className="primary-btn" onClick={logout}>
            <LogOut size={17} /> Logout
          </button>
        </div>
      </div>
    );
  }

  const pageTitles = {
    Dashboard: "Today's Dashboard",
    "My Sessions": "My Sessions",
    Calendar: "Study Calendar",
    Progress: "Study Progress",
    Settings: "Settings",
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><BookOpen /></div>
          <span>Study<span className="purple">Flow</span></span>
        </div>

        <p className="nav-label">MENU</p>

        {[
          ["Dashboard", LayoutDashboard],
          ["My Sessions", BookOpen],
          ["Calendar", CalendarDays],
          ["Progress", ChartNoAxesCombined],
          ["Settings", Settings]
        ].map(([name, Icon]) => (
          <button
            key={name}
            className={`nav-item ${active === name ? "selected" : ""}`}
            onClick={() => navigate(routes[name])}
          >
            <Icon size={19} /> {name}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="streak-card">
            <Flame color="#fb923c" />
            <div>
              <strong>Keep Learning!</strong>
              <small>Stay consistent!</small>
            </div>
          </div>

          <div className="profile">
            <div className="avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{displayName}</strong>
              <small>Student Account</small>
            </div>
          </div>

          <button className="nav-item" onClick={logout}>
            <LogOut size={19} /> Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="date-label">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric"
              }).toUpperCase()}
            </span>
            <h2>Welcome back, {displayName}! 👋</h2>
            <p>{pageTitles[active]}</p>
          </div>

          <div className="top-actions">
            <button
              className="icon-btn"
              title="My Sessions"
              onClick={() => navigate("/sessions")}
            >
              <Search />
            </button>
            <button
              className="icon-btn"
              title="Upcoming sessions"
              onClick={() => navigate("/calendar")}
            >
              <Bell />
            </button>
            <div className="avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {error && <p className="login-error">{error}</p>}

        {active === "Dashboard" && renderDashboard()}
        {active === "My Sessions" && renderMySessions()}
        {active === "Calendar" && renderCalendar()}
        {active === "Progress" && renderProgress()}
        {active === "Settings" && renderSettings()}
      </main>
    </div>
  );
}

function Stat({ icon: Icon, label, value, note }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <Icon size={20} />
      </div>
      <h2>{value}</h2>
      <small>{note}</small>
    </div>
  );
}

export default App;
