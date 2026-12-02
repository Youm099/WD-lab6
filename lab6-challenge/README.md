# JWT and Refresh-Token Design

- Login verifies the bcrypt password and returns a signed access JWT with `sub` and `role`.
- Access tokens expire after 15 minutes by default; `JWT_ACCESS_TTL` can shorten the lifetime for the expiry test.
- A cryptographically random refresh token is stored in a server-side map and sent only in an HttpOnly, SameSite=Lax cookie scoped to `/api/auth`.
- Refresh rotates the token: it invalidates the old map entry and issues a new cookie and access JWT.
- Protected API requests use a bearer token held only in JavaScript memory; `api()` refreshes once after a 401 and retries.
- The Vite proxy keeps browser requests same-origin, so the refresh cookie is sent without exposing it to client JavaScript.
- To test expiry, start the server with `JWT_ACCESS_TTL=20s`, log in, wait 30 seconds, then add an event; the request should refresh and succeed.
- To test logout, log out and try the old refresh cookie; refresh should return 401 because its server-side entry was deleted.
