import { useState } from "react";
import { api, setAccessToken } from "../api.js";

function AuthForm({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      if (mode === "register") {
        await api("/api/auth/register", {
          method: "POST",
          body: { email, password }
        });
      }
      const { token } = await api("/api/auth/login", {
        method: "POST",
        body: { email, password }
      });
      setAccessToken(token);
      const user = await api("/api/auth/me");
      onLogin(user);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{mode === "login" ? "Log in to add events" : "Create an account"}</h2>
      <label>
        Email
        <input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <label>
        Password
        <input
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      {error && <p className="error">{error}</p>}
      <button type="submit">{mode === "login" ? "Log in" : "Register"}</button>
      <button
        type="button"
        onClick={() => setMode(mode === "login" ? "register" : "login")}
      >
        {mode === "login" ? "No account? Register" : "Already registered? Log in"}
      </button>
    </form>
  );
}

export default AuthForm;
