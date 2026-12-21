const AdminClassesPage = {
  classes: [],
  trainers: [],

  init() {
    $("#classes-body").html(Utils.emptyRow(6, "Loading..."));
    $("#add-class").off("click").on("click", () => this.openForm(null));
    $("#class-form").off("submit").on("submit", function (e) { e.preventDefault(); AdminClassesPage.save(); });
    $("#classes-body").off("click").on("click", "[data-action]", function () {
      const id = $(this).data("id");
      if ($(this).data("action") === "edit") AdminClassesPage.openForm(id);
      else AdminClassesPage.remove(id);
    });
    RestClient.get("trainers", null, (trainers) => { this.trainers = trainers; });
    this.load();
  },

  load() {
    RestClient.get("classes", null, function (list) {
      AdminClassesPage.classes = list;
      $("#classes-body").html(list.length ? list.map((c) =>
        "<tr><td>" + Utils.esc(c.name) + "</td><td>" + Utils.esc(c.trainer_name) + "</td><td>" + Utils.dateTime(c.starts_at) +
        "</td><td>" + Utils.esc(c.room) + "</td><td>" + Utils.esc(c.booked) + " / " + Utils.esc(c.capacity) + "</td>" +
        '<td class="text-end"><button class="btn btn-outline-secondary btn-sm me-1" data-action="edit" data-id="' + c.id + '">Edit</button>' +
        '<button class="btn btn-outline-danger btn-sm" data-action="delete" data-id="' + c.id + '">Delete</button></td></tr>').join("")
        : Utils.emptyRow(6, "No classes."));
    }, function (status, message) {
      $("#classes-body").html(Utils.emptyRow(6, "Could not load classes: " + message));
    });
  },

  openForm(id) {
    const c = this.classes.find((x) => x.id === id) || { id: "", name: "", trainer_id: "", starts_at: "", duration_min: 45, capacity: 15, room: "", description: "" };
    $("#class-modal-title").text(id ? "Edit class" : "Add class");
    $("#class-id").val(c.id);
    $("#class-name").val(c.name);
    Utils.fillSelect("#class-trainer", this.trainers, "id", (t) => t.full_name, c.trainer_id);
    $("#class-starts").val(Utils.toInput(c.starts_at));
    $("#class-duration").val(c.duration_min);
    $("#class-capacity").val(c.capacity);
    $("#class-room").val(c.room);
    $("#class-description").val(c.description || "");
    $("#class-error").addClass("d-none");
    Utils.openModal("#classModal");
  },

  save() {
    const id = $("#class-id").val();
    const starts = $("#class-starts").val();
    const data = {
      name: $("#class-name").val().trim(),
      trainer_id: Number($("#class-trainer").val()),
      starts_at: starts ? starts.replace("T", " ") + ":00" : "",
      duration_min: $("#class-duration").val(),
      capacity: $("#class-capacity").val(),
      room: $("#class-room").val().trim(),
      description: $("#class-description").val().trim(),
    };
    const done = function () {
      Utils.closeModal("#classModal");
      toastr.success("Class saved.");
      AdminClassesPage.load();
    };
    const failed = function (status, message) {
      if (status === 400) $("#class-error").text(message).removeClass("d-none");
    };
    if (id) RestClient.put("classes/" + id, data, done, failed);
    else RestClient.post("classes", data, done, failed);
  },

  remove(id) {
    if (!Utils.confirm("Delete this class?")) return;
    RestClient.delete("classes/" + id, function () {
      toastr.success("Class deleted.");
      AdminClassesPage.load();
    });
  },
};
