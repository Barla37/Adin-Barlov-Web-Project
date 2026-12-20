// Hash-based SPA router. A route = an HTML view in /views + a page object in /js/pages that fills it
// with data from the API. The router also guards the routes and adapts the navbar to the role.
//   access: "guest" = only for logged-out users, "auth" = any logged-in user, "admin" = admins only
const ROUTES = {
  "login": { access: "guest", page: () => LoginPage },
  "register": { access: "guest", page: () => RegisterPage },
  "dashboard": { access: "auth", page: () => DashboardPage },
  "classes": { access: "auth", page: () => ClassesPage },
  "my-bookings": { access: "auth", page: () => MyBookingsPage },
  "trainers": { access: "auth", page: () => TrainersPage },
  "plans": { access: "auth", page: () => PlansPage },
  "exercises": { access: "auth", page: () => ExercisesPage },
  "profile": { access: "auth", page: () => ProfilePage },
  "admin/users": { access: "admin", page: () => AdminUsersPage },
  "admin/memberships": { access: "admin", page: () => AdminMembershipsPage },
  "admin/classes": { access: "admin", page: () => AdminClassesPage },
  "admin/bookings": { access: "admin", page: () => AdminBookingsPage },
};

const App = {
  loadCounter: 0,

  currentRoute() {
    const hash = window.location.hash.replace(/^#\/?/, "");
    return hash || (Auth.isLoggedIn() ? "dashboard" : "login");
  },

  // Role classes on <body> show or hide the .guest-only / .auth-only / .admin-only / .member-only elements.
  // This is only for looks - the backend checks the token and the role on every request.
  refreshChrome() {
    const loggedIn = Auth.isLoggedIn();
    const user = loggedIn ? Auth.user() : null;
    $("body").removeClass("role-guest role-admin role-member")
      .addClass(!loggedIn ? "role-guest" : user.role === "admin" ? "role-admin" : "role-member");
    $("#nav-user").text(user ? user.first_name : "");
  },

  setActiveLink(route) {
    $("[data-route]").each(function () {
      $(this).toggleClass("active", $(this).data("route") === route);
    });
  },

  async load() {
    const requested = this.currentRoute();
    const route = ROUTES[requested] ? requested : null;
    this.refreshChrome();

    // Route guards (UI only; the API does the real checks)
    if (route && ROUTES[route].access === "guest" && Auth.isLoggedIn()) {
      window.location.hash = "#/dashboard";
      return;
    }
    if (route && ROUTES[route].access !== "guest" && !Auth.isLoggedIn()) {
      window.location.hash = "#/login";
      return;
    }
    if (route && ROUTES[route].access === "admin" && !Auth.isAdmin()) {
      toastr.error("You do not have permission to open this page.");
      window.location.hash = "#/dashboard";
      return;
    }

    const name = route || "404";
    const ticket = ++this.loadCounter;
    try {
      const res = await fetch("views/" + name + ".html");
      if (!res.ok) throw new Error("View not found: " + name);
      const html = await res.text();
      if (ticket !== this.loadCounter) return;            // the user already went somewhere else
      $("#app").html(html);
      if (route) ROUTES[route].page().init();
    } catch (err) {
      $("#app").html('<div class="alert alert-danger">Could not load this page.</div>');
      console.error(err);
    }
    this.setActiveLink(requested);
    window.scrollTo(0, 0);
    const nav = document.getElementById("mainNav");
    if (nav && nav.classList.contains("show")) bootstrap.Collapse.getOrCreateInstance(nav).hide();
  },

  afterLogin(token) {
    Auth.save(token);
    this.refreshChrome();
    window.location.hash = "#/dashboard";
    if (this.currentRoute() === "dashboard") this.load();
  },
};

toastr.options = { positionClass: "toast-top-right", timeOut: 4000, closeButton: true };

$(document).on("click", "#logout-link", function (e) {
  e.preventDefault();
  Auth.logout();
  App.refreshChrome();
});

$(window).on("hashchange", () => App.load());
$(() => App.load());
