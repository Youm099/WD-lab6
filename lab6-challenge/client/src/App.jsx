
import { useEffect, useState } from "react";
import EventForm from "./components/EventForm.jsx";
import AuthForm from "./components/AuthForm.jsx";
import AdminPanel from "./components/AdminPanel.jsx";
import { api, setAccessToken } from "./api.js";

function App() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/events");
        if (!res.ok) {
          throw new Error(`Server answered ${res.status}.`);
        }
        setEvents(await res.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    let active = true;
    api("/api/auth/refresh", { method: "POST" })
      .then(({ token, user: currentUser }) => {
        setAccessToken(token);
        if (active) setUser(currentUser);
      })
      .catch(() => {
        setAccessToken(null);
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function handleCreated(newEvent) {
    setEvents((prev) => [...prev, newEvent]);
  }

  function handleUnauthorized() {
    setAccessToken(null);
    setUser(null);
    setError("Please log in.");
  }

  async function handleDelete(id) {
    setError("");
    try {
      await api(`/api/events/${id}`, { method: "DELETE" });
      setEvents((prev) => prev.filter((event) => event.id !== id));
    } catch (err) {
      if (err.status === 401) {
        setAccessToken(null);
        setUser(null);
      }
      setError(err.message);
    }
  }

  async function handleLogout() {
    setError("");
    try {
      await api("/api/auth/logout", { method: "POST" });
      setAccessToken(null);
      setUser(null);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main>
      <h1>Campus Events</h1>

      {user && (
        <header>
          <span>{user.email} ({user.role})</span>
          <button type="button" onClick={handleLogout}>Log out</button>
        </header>
      )}
      {!checking && (user
        ? <>
            <EventForm onCreated={handleCreated} onUnauthorized={handleUnauthorized} />
            {user.role === "admin" && <AdminPanel />}
          </>
        : <AuthForm onLogin={setUser} />)}

      {loading && <p>Loading events…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && events.length === 0 && <p>No events yet.</p>}

      <ul className="events">
        {events.map((event) => (
          <li key={event.id}>
            <span>
              <strong>{event.title}</strong>
              <br />
              <small>{event.date} · {event.place}</small>
            </span>
            {user && (user.role === "admin" || event.ownerId === user.id) && (
              <button onClick={() => handleDelete(event.id)}>Delete</button>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App;