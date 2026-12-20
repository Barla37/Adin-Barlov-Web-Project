// Members book and cancel classes here. The API decides if a booking is allowed (membership, capacity, ...).
const ClassesPage = {
  classes: [],
  myBookings: {},          // class_id -> booking (confirmed)

  init() {
    Utils.loading("#classes-list");
    $("#class-search").off("input").on("input", () => this.render());
    $("#classes-list").off("click").on("click", "[data-action]", function () {
      const id = $(this).data("id");
      if ($(this).data("action") === "book") ClassesPage.book(id);
      else ClassesPage.cancel(id);
    });
    this.load();
  },

  load() {
    RestClient.get("classes", null, function (classes) {
      ClassesPage.classes = classes;
      RestClient.get("bookings", null, function (bookings) {
        ClassesPage.myBookings = {};
        bookings.forEach((b) => { if (b.status === "confirmed") ClassesPage.myBookings[b.class_id] = b; });
        ClassesPage.render();
      });
    }, function (status, message) {
      $("#classes-list").html('<div class="col-12"><div class="alert alert-warning">Could not load classes: ' + Utils.esc(message) + "</div></div>");
    });
  },

  render() {
    const q = $("#class-search").val().toLowerCase();
    const now = Date.now();
    const items = this.classes.filter((c) => Utils.toDate(c.starts_at) > now && (c.name + " " + c.trainer_name).toLowerCase().indexOf(q) !== -1);
    if (!items.length) {
      $("#classes-list").html('<div class="col-12"><p class="text-muted">No upcoming classes found.</p></div>');
      return;
    }
    const isAdmin = Auth.isAdmin();
    $("#classes-list").html(items.map((c) => {
      const left = c.capacity - c.booked;
      const mine = this.myBookings[c.id];
      let action = "";
      if (!isAdmin) {
        if (mine) action = '<span class="badge text-bg-success me-2">Booked</span><button class="btn btn-outline-danger btn-sm" data-action="cancel" data-id="' + mine.id + '">Cancel</button>';
        else if (left <= 0) action = '<button class="btn btn-secondary btn-sm" disabled>Full</button>';
        else action = '<button class="btn btn-warning btn-sm" data-action="book" data-id="' + c.id + '">Book</button>';
      }
      return '<div class="col-md-6 col-lg-4"><div class="card h-100"><div class="card-body">' +
        '<h2 class="h5">' + Utils.esc(c.name) + "</h2>" +
        '<p class="text-muted small mb-1"><i class="bi bi-person"></i> Trainer: ' + Utils.esc(c.trainer_name) + "</p>" +
        '<p class="text-muted small mb-1"><i class="bi bi-clock"></i> ' + Utils.dateTime(c.starts_at) + " &middot; " + Utils.esc(c.duration_min) + " min &middot; " + Utils.esc(c.room) + "</p>" +
        '<p class="small">Spots left: <strong>' + Math.max(left, 0) + " / " + Utils.esc(c.capacity) + "</strong></p>" + action +
        "</div></div></div>";
    }).join(""));
  },

  book(class_id) {
    RestClient.post("bookings", { class_id: class_id }, function () {
      toastr.success("Class booked.");
      ClassesPage.load();
    });
  },

  cancel(booking_id) {
    RestClient.put("bookings/" + booking_id, { status: "cancelled" }, function () {
      toastr.success("Booking cancelled.");
      ClassesPage.load();
    });
  },
};
