const MyBookingsPage = {
  init() {
    $("#my-bookings-body").html(Utils.emptyRow(5, "Loading..."));
    $("#my-bookings-body").off("click").on("click", "[data-action='cancel']", function () {
      MyBookingsPage.cancel($(this).data("id"));
    });
    this.load();
  },

  load() {
    // For a member the API returns only his own bookings (no user_id in them); an admin gets all, so filter
    RestClient.get("bookings", null, function (bookings) {
      const me = Auth.user();
      const mine = bookings.filter((b) => b.user_id === undefined || b.user_id === me.id);
      mine.sort((a, b) => String(b.starts_at).localeCompare(String(a.starts_at)));
      $("#my-bookings-body").html(mine.length ? mine.map((b) => {
        const canCancel = b.status === "confirmed" && Utils.toDate(b.starts_at) > Date.now();
        return "<tr><td>" + Utils.esc(b.class_name) + "</td><td>" + Utils.esc(b.trainer_name || "-") + "</td><td>" + Utils.dateTime(b.starts_at) +
          "</td><td>" + Utils.statusBadge(b.status) + "</td><td>" +
          (canCancel ? '<button class="btn btn-outline-danger btn-sm" data-action="cancel" data-id="' + b.id + '">Cancel</button>' : "") + "</td></tr>";
      }).join("") : Utils.emptyRow(5, "You have no bookings yet."));
    }, function (status, message) {
      $("#my-bookings-body").html(Utils.emptyRow(5, "Could not load bookings: " + message));
    });
  },

  cancel(id) {
    if (!Utils.confirm("Cancel this booking?")) return;
    RestClient.put("bookings/" + id, { status: "cancelled" }, function () {
      toastr.success("Booking cancelled.");
      MyBookingsPage.load();
    });
  },
};
