1. bcrypt includes the salt in its encoded hash string, along with the algorithm and cost. `compare` reads that salt from the stored hash.

2. `bcrypt.compare` returns a Promise. Without `await`, the `if` tests the Promise object rather than the eventual boolean; Promise objects are truthy, so the wrong password is incorrectly accepted.

3. Returning different responses would let someone discover which email addresses have accounts. The same status and message avoid that account-enumeration leak.

4. The session cookie has `Path=/`, an expiry about one hour in the future, `HttpOnly`, and `SameSite=Lax`; it is host-only and has no `Secure` attribute because this lab uses HTTP. `HttpOnly` prevents JavaScript from reading the cookie, reducing cookie theft through XSS. `SameSite=Lax` limits the browser from sending it on most cross-site requests, helping mitigate CSRF.

5. The default `express-session` MemoryStore loses its sessions when the server restarts, so the old cookie no longer identifies a session. A real app should use a durable shared session store (such as Redis or a database) and persist user records rather than keeping them in memory.

6. `ownerId` comes from the authenticated `req.user.id`. Trusting `req.body.ownerId` would let a client claim another user's identity and create events on their behalf. Building the event with `ownerId: req.user.id` makes Fatou's submitted `"u1"` value irrelevant.

7. `requireAuth` must run before `requireRole("admin")`, so it establishes `req.user` before the role middleware reads it. Reversing them means `req.user` is missing and role checking cannot work correctly.

8. A role check only says whether the user is an admin; it does not establish that a non-admin owns the particular event. Delete must check both ownership and the admin exception.

9. A wildcard origin would allow any website to read the response, which is incompatible with exposing credentialed, user-specific data. Browsers require the server to name the exact allowed origin when credentials are enabled.

10. With the Vite proxy, the browser sends requests to its own origin (`localhost:5173`); Vite forwards them to Express. Same-origin fetch sends cookies by default, so browser CORS permission and `credentials: "include"` are unnecessary in the app.

11. As Fatou, deleting `e1` returns `403`, and requesting `/api/admin/users` also returns `403`. Hiding buttons or panels in React is only a UI choice; anyone can make requests directly, so server-side ownership and role checks are what enforce access.