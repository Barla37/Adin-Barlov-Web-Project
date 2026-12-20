// Everything about the logged-in user lives here: the JWT in localStorage and the data inside it.
// The data is only used to adapt the UI. The real checks are always done by the backend.
const Auth = {
  KEY: "barla_token",

  token() {
    try { return localStorage.getItem(this.KEY); } catch (e) { return null; }
  },

  save(token) {
    try { localStorage.setItem(this.KEY, token); } catch (e) { /* private mode: user stays logged out */ }
  },

  clear() {
    try { localStorage.removeItem(this.KEY); } catch (e) { /* nothing to remove */ }
  },

  // The payload of the JWT is {user: {id, email, first_name, last_name, role}, iat, exp}
  payload() {
    const token = this.token();
    if (!token) return null;
    try {
      const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      const json = decodeURIComponent(atob(part).split("").map(
        (c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join(""));
      return JSON.parse(json);
    } catch (e) {
      return null;
    }
  },

  user() {
    const p = this.payload();
    return p && p.user ? p.user : null;
  },

  isLoggedIn() {
    const p = this.payload();
    if (!p || !p.user) return false;
    if (p.exp && p.exp * 1000 < Date.now()) { this.clear(); return false; }
    return true;
  },

  isAdmin() {
    return this.isLoggedIn() && this.user().role === "admin";
  },

  logout() {
    this.clear();
    window.location.hash = "#/login";
  },
};
