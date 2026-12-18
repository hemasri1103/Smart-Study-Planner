
import { useState, useEffect } from "react";
import {
  LayoutDashboard, BookOpen, CalendarDays, ChartNoAxesCombined,
  Settings, Bell, Search, Plus, Clock, CheckCircle2,
  Circle, Flame, Target, TrendingUp, Trash2, LogOut, Pencil, X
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

const chartData = [
  { day: "Mon", hours: 2 },
  { day: "Tue", hours: 4 },
  { day: "Wed", hours: 3 },
  { day: "Thu", hours: 5 },
  { day: "Fri", hours: 4 },
  { day: "Sat", hours: 6 },
  { day: "Sun", hours: 5 },
];

function App() {
  const [active, setActive] = useState("Dashboard");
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

  useEffect(() => {
    if (token) {
      loadSessions();
    }
  }, [token]);

  async function loadSessions() {
    try {
      setLoading(true);
      const data = await getSessions(token);
      setItems(data);
      setError("");
    } catch (err) {
      setError(err.message);
      if (err.message.toLowerCase().includes("token")) {
        logout();
      }
    } finally {
      setLoading(false);
    }
  }

  function handleLogin(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    setItems([]);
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
    setDate(new Date(session.date).toISOString().slice(0, 10));
    setDuration(String(session.duration));
    setReminderTime(session.reminderTime || "09:00");
    setShowForm(true);
    setError("");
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
    try {
      await deleteSession(id, token);
      setItems((previous) =>
        previous.filter((item) => item._id !== id)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  const completed = items.filter(
    (session) => session.status === "Completed"
  ).length;

  const progress = items.length
    ? Math.round((completed / items.length) * 100)
    : 0;

  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  const displayName = user?.name || "Student";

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
            onClick={() => setActive(name)}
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
            <p>Let's make today productive.</p>
          </div>

          <div className="top-actions">
            <button className="icon-btn">
              <Search />
            </button>
            <button className="icon-btn">
              <Bell />
            </button>
            <div className="avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {error && (
          <p className="login-error">{error}</p>
        )}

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
            value={items.length - completed}
            note="Keep going!"
          />
          <Stat
            icon={Target}
            label="Progress"
            value={`${progress}%`}
            note="Your completion rate"
          />
        </section>

        <section className="content-grid">
          <div className="panel sessions-panel">
            <div className="panel-heading">
              <div>
                <h3>
                  {active === "My Sessions"
                    ? "My Sessions"
                    : "Today's Sessions"}
                </h3>
                <p>Your learning schedule</p>
              </div>

              <button
                className="primary-btn"
                onClick={() => {
                  if (showForm) {
                    resetForm();
                  } else {
                    setEditingId(null);
                    setShowForm(true);
                  }
                }}
              >
                <Plus size={17} /> Add Session
              </button>
            </div>

            {showForm && (
              <form
                className="session-form"
                onSubmit={
                  editingId ? handleUpdateSession : handleAddSession
                }
              >
                <input
                  placeholder="Subject name"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />

                <input
                  placeholder="Topic (optional)"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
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

                {editingId && (
                  <button
                    className="icon-btn"
                    type="button"
                    onClick={resetForm}
                  >
                    <X size={16} /> Cancel Edit
                  </button>
                )}
              </form>
            )}

            <div className="session-list">
              {loading ? (
                <p>Loading sessions...</p>
              ) : items.length === 0 ? (
                <p>No sessions yet. Add your first study session!</p>
              ) : (
                items.map((session) => (
                  <div className="session-row" key={session._id}>
                    <div className="subject-icon">
                      <BookOpen />
                    </div>

                    <div className="session-info">
                      <strong>{session.subject}</strong>
                      <small>
                        <Clock size={13} />
                        {new Date(session.date).toLocaleDateString()} ·
                        {" "}{session.duration} minutes
                      </small>
                      {session.topic && (
                        <small>{session.topic}</small>
                      )}
                      {session.reminderTime && (
                        <small>
                          <Bell size={13} /> Reminder: {session.reminderTime}
                        </small>
                      )}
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
                ))
              )}
            </div>
          </div>

          <div className="panel progress-panel">
            <div className="panel-heading">
              <div>
                <h3>Weekly Progress</h3>
                <p>Your study activity</p>
              </div>
              <TrendingUp color="#a78bfa" />
            </div>

            <div className="chart-area">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient
                      id="purpleFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#a78bfa"
                        stopOpacity={0.4}
                      />
                      <stop
                        offset="100%"
                        stopColor="#a78bfa"
                        stopOpacity={0}
                      />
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

            <div className="progress-footer">
              <span>Session completion</span>
              <strong>{progress}%</strong>
            </div>

            <div className="progress-track">
              <div style={{ width: `${progress}%` }} />
            </div>
          </div>
        </section>

        <section className="bottom-grid">
          <div className="panel quick-panel">
            <h3>Quick Actions</h3>
            <div className="quick-actions">
              <button onClick={() => setShowForm(true)}>
                <Plus /> Add New Session
              </button>
              <button onClick={() => setActive("My Sessions")}>
                <BookOpen /> View All Sessions
              </button>
              <button onClick={() => setActive("Progress")}>
                <ChartNoAxesCombined /> View Progress
              </button>
            </div>
          </div>

          <div className="panel reminder-panel">
            <h3>Upcoming Reminder 🔔</h3>
            <div className="reminder">
              <div className="reminder-icon"><Clock /></div>
              <div>
                <strong>Stay on schedule</strong>
                <small>Keep your next session ready</small>
              </div>
            </div>
            <p className="reminder-note">
              Stay focused. Every small step counts!
            </p>
          </div>
        </section>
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
