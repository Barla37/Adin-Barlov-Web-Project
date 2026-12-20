const AdminBookingsPage = {
  bookings: [],
  users: [],
  classes: [],

  init() {
    $("#bookings-body").html(Utils.emptyRow(5, "Loading..."));
    $("#add-booking").off("click").on("click", () => this.openForm());
    $("#booking-filter").off("change").on("change", () => this.render());
    $("#booking-form").off("submit").on("submit", function (e) { e.preventDefault(); AdminBookingsPage.save(); });
    $("#bookings-body").off("change").on("change", "select[data-id]", function () {
      AdminBookingsPage.setStatus($(this).data("id"), $(this).val());
    });
    $("#bookings-body").off("click").on("click", "[data-action='delete']", function () {
      AdminBookingsPage.remove($(this).data("id"));
    });
    RestClient.get("users", null, (users) => { this.users = users; });
    RestClient.get("classes", null, (classes) => { this.classes = classes; });
    this.load();
  },

  load() {
    RestClient.get("bookings", null, function (list) {
      AdminBookingsPage.bookings = list;
      AdminBookingsPage.render();
    }, function (status, message) {
      $("#bookings-body").html(Utils.emptyRow(5, "Could not load bookings: " + message));
    });
  },

  render() {
    const filter = $("#booking-filter").val();
    const items = this.bookings.filter((b) => !filter || b.status === filter);
    $("#bookings-body").html(items.length ? items.map((b) =>
      "<tr><td>" + Utils.esc(b.first_name + " " + b.last_name) + "</td><td>" + Utils.esc(b.class_name) + "</td><td>" + Utils.dateTime(b.starts_at) + "</td>" +
      '<td><select class="form-select form-select-sm w-auto" data-id="' + b.id + '">' +
      ["confirmed", "attended", "cancelled"].map((s) => '<option value="' + s + '"' + (s === b.status ? " selected" : "") + ">" + s + "</option>").join("") +
      '</select></td><td class="text-end"><button class="btn btn-outline-danger btn-sm" data-action="delete" data-id="' + b.id + '">Delete</button></td></tr>').join("")
      : Utils.emptyRow(5, "No bookings."));
  },

  setStatus(id, status) {
    RestClient.put("bookings/" + id, { status: status }, function () {
      toastr.success("Status changed.");
      AdminBookingsPage.load();
    }, function () {
      AdminBookingsPage.load();                       // put the old value back in the select
    });
  },

  openForm() {
    Utils.fillSelect("#booking-user", this.users.filter((u) => u.role === "member"), "id", (u) => u.first_name + " " + u.last_name, "");
    Utils.fillSelect("#booking-class", this.classes, "id", (c) => c.name + " - " + Utils.dateTime(c.starts_at), "");
    $("#booking-error").addClass("d-none");
    Utils.openModal("#bookingModal");
  },

  save() {
    RestClient.post("bookings", { user_id: Number($("#booking-user").val()), class_id: Number($("#booking-class").val()) }, function () {
      Utils.closeModal("#bookingModal");
      toastr.success("Booking added.");
      AdminBookingsPage.load();
    }, function (status, message) {
      if (status === 400) $("#booking-error").text(message).removeClass("d-none");
    });
  },

  remove(id) {
    if (!Utils.confirm("Delete this booking?")) return;
    RestClient.delete("bookings/" + id, function () {
      toastr.success("Booking deleted.");
      AdminBookingsPage.load();
    });
  },
};
