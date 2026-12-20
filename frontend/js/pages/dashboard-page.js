// The same endpoint GET /dashboard gives different data to admins and members.
const DashboardPage = {
  init() {
    const user = Auth.user();
    $("#dash-name").text(user.first_name);
    RestClient.get("dashboard", null,
      function (data) {
        if (data.role === "admin") DashboardPage.renderAdmin(data);
        else DashboardPage.renderMember(data);
      },
      function (status, message) {
        $("#dash-subtitle").text("");
        $("#dash-error").text("Could not load the dashboard: " + message).removeClass("d-none");
      });
    this.loadExercise();
  },

  stat(label, value, note) {
    return '<div class="col-6 col-lg-3"><div class="card stat-card"><div class="card-body">' +
      '<div class="text-muted small">' + Utils.esc(label) + '</div><div class="stat-value">' + Utils.esc(value) + "</div>" +
      (note ? '<div class="small">' + Utils.esc(note) + "</div>" : "") + "</div></div></div>";
  },

  renderAdmin(data) {
    const s = data.stats;
    $("#dash-subtitle").text("Overview of the whole gym.");
    $("#dash-stats").html(
      this.stat("Members", s.members) + this.stat("Active memberships", s.active_memberships) +
      this.stat("Upcoming classes", s.upcoming_classes) + this.stat("Confirmed bookings", s.confirmed_bookings));

    Highcharts.chart("plans-chart", {
      chart: { type: "column" },
      title: { text: null },
      xAxis: { categories: data.plans.map((p) => p.name) },
      yAxis: { title: { text: "Active members" }, allowDecimals: false },
      legend: { enabled: false },
      credits: { enabled: false },
      series: [{ name: "Active members", data: data.plans.map((p) => Number(p.active_members)), color: "#ffb400" }],
    });

    const rows = data.popular_classes.map((c) =>
      "<tr><td>" + Utils.esc(c.name) + "</td><td>" + Utils.dateTime(c.starts_at) + "</td><td>" + Utils.esc(c.trainer_name) +
      "</td><td>" + Utils.esc(c.booked) + " / " + Utils.esc(c.capacity) + "</td></tr>").join("");
    $("#popular-classes").html(rows
      ? '<table class="table table-sm mb-0"><thead><tr><th>Class</th><th>When</th><th>Trainer</th><th>Booked</th></tr></thead><tbody>' + rows + "</tbody></table>"
      : '<p class="text-muted mb-0">No upcoming classes.</p>');
  },

  renderMember(data) {
    const m = data.membership;
    const next = data.upcoming_bookings[0];
    $("#dash-subtitle").html(next
      ? "Your next class: <strong>" + Utils.esc(next.class_name) + "</strong> &middot; " + Utils.dateTime(next.starts_at) + " &middot; " + Utils.esc(next.room)
      : "You have no booked classes yet.");
    $("#dash-stats").html(
      this.stat("Membership", m ? "Active" : "None", m ? m.plan_name + " · ends " + Utils.date(m.end_date) : "Choose a plan to book classes") +
      this.stat("Upcoming bookings", data.upcoming_bookings.length) +
      this.stat("Classes attended", data.attended_count));

    const upcoming = data.upcoming_bookings.map((b) =>
      "<li class='list-group-item d-flex justify-content-between'><span>" + Utils.esc(b.class_name) + " &middot; " + Utils.esc(b.room) +
      "</span><span class='text-muted'>" + Utils.dateTime(b.starts_at) + "</span></li>").join("");
    $("#my-upcoming").html(upcoming
      ? '<ul class="list-group list-group-flush">' + upcoming + "</ul>"
      : '<p class="text-muted mb-0">Nothing booked. <a href="#/classes">Browse classes</a></p>');

    const classes = data.next_classes.map((c) =>
      "<li class='list-group-item d-flex justify-content-between'><span>" + Utils.esc(c.name) + " &middot; " + Utils.esc(c.room) +
      "</span><span class='text-muted'>" + Utils.dateTime(c.starts_at) + "</span></li>").join("");
    $("#next-classes").html(classes
      ? '<ul class="list-group list-group-flush">' + classes + "</ul>"
      : '<p class="text-muted mb-0">No upcoming classes.</p>');
  },

  // The external API (wger). A different exercise every day; the app works even when wger is down.
  loadExercise() {
    Utils.loading("#exercise-of-day");
    const day = Math.floor(Date.now() / 86400000) % 100;
    RestClient.get("exercises", { limit: 1, offset: day },
      function (data) {
        const e = data.results[0];
        if (!e) {
          $("#exercise-of-day").html('<p class="small text-muted">No exercise today.</p>');
          return;
        }
        $("#exercise-of-day").html(
          "<p class='mb-1'><strong>" + Utils.esc(e.name) + "</strong>" +
          (e.category ? ' <span class="badge text-bg-secondary">' + Utils.esc(e.category) + "</span>" : "") + "</p>" +
          "<p class='small mb-1'>Muscles: " + Utils.esc(e.muscles.join(", ") || "-") + "</p>" +
          "<p class='small mb-2'>Equipment: " + Utils.esc(e.equipment.join(", ") || "none") + "</p>");
      },
      function () {
        $("#exercise-of-day").html('<p class="small text-muted">The exercise of the day is not available right now.</p>');
      });
  },
};
