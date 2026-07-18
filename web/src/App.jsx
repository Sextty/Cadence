import { useEffect, useState } from "react";
import { api, getToken } from "./api.js";

const STATUSES = ["backlog", "todo", "inprogress", "done"];
const STATUS_LABEL = { backlog: "Backlog", todo: "To-do", inprogress: "In Progress", done: "Done" };

function Login({ onLoggedIn }) {
  const [email, setEmail] = useState("demo@cadence.app");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const user = await api.login(email, password);
      onLoggedIn(user);
    } catch (err) {
      setError(err.message === "401" ? "Invalid credentials" : "Could not sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <form className="auth-card" onSubmit={submit}>
        <h1>Cadence</h1>
        <p className="muted">Sign in with the seeded demo account.</p>
        <label>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        </label>
        <label>
          Password
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
        </label>
        {error && <div className="error">{error}</div>}
        <button type="submit" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <p className="hint">demo@cadence.app / demo1234 (seeded by prisma/seed.js)</p>
      </form>
    </div>
  );
}

function Board({ tasks, onMove, onDelete }) {
  return (
    <div className="board">
      {STATUSES.map((status) => (
        <div className="column" key={status}>
          <div className="column-title">{STATUS_LABEL[status]}</div>
          {tasks
            .filter((t) => t.status === status)
            .map((t) => (
              <div className="card" key={t.id}>
                <div className="card-title">{t.title}</div>
                <div className="card-row">
                  <span className={`priority priority-${t.priority}`}>{t.priority}</span>
                  <select value={t.status} onChange={(e) => onMove(t.id, e.target.value)}>
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABEL[s]}
                      </option>
                    ))}
                  </select>
                  <button className="ghost" onClick={() => onDelete(t.id)}>
                    ×
                  </button>
                </div>
              </div>
            ))}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [draft, setDraft] = useState("");
  const [booted, setBooted] = useState(false);

  const loadAll = async () => {
    const [t, e] = await Promise.all([api.getTasks(), api.getEvents()]);
    setTasks(t);
    setEvents(e);
  };

  useEffect(() => {
    if (getToken()) {
      loadAll()
        .then(() => setUser({ email: "demo@cadence.app" }))
        .catch(() => api.logout())
        .finally(() => setBooted(true));
    } else {
      setBooted(true);
    }
  }, []);

  const onLoggedIn = async (u) => {
    setUser(u);
    await loadAll();
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    const task = await api.createTask(draft.trim(), "medium");
    setTasks((prev) => [task, ...prev]);
    setDraft("");
  };

  const moveTask = async (id, status) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    await api.updateTask(id, { status });
  };

  const deleteTask = async (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    await api.deleteTask(id);
  };

  if (!booted) return null;
  if (!user) return <Login onLoggedIn={onLoggedIn} />;

  return (
    <div className="app">
      <header className="topbar">
        <span className="brand">Cadence</span>
        <button
          className="ghost"
          onClick={() => {
            api.logout();
            setUser(null);
          }}
        >
          Sign out
        </button>
      </header>
      <main>
        <form className="add-task" onSubmit={addTask}>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Quick add a task…" />
          <button type="submit">Add</button>
        </form>
        <Board tasks={tasks} onMove={moveTask} onDelete={deleteTask} />

        <h2>This week</h2>
        <div className="events">
          {events.map((ev) => (
            <div key={ev.id} className="event" style={{ borderLeftColor: ev.color }}>
              <span>{ev.title}</span>
              <span className="muted">
                {new Date(ev.startsAt).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          ))}
          {events.length === 0 && <p className="muted">No events yet.</p>}
        </div>
      </main>
    </div>
  );
}
