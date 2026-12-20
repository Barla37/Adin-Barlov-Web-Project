// Everybody can see the trainers; only admins get the add / edit / delete buttons (and the API checks it too).
const TrainersPage = {
  trainers: [],

  init() {
    Utils.loading("#trainers-list");
    $("#add-trainer").off("click").on("click", () => this.openForm(null));
    $("#trainer-form").off("submit").on("submit", function (e) { e.preventDefault(); TrainersPage.save(); });
    $("#trainers-list").off("click").on("click", "[data-action]", function () {
      const id = $(this).data("id");
      if ($(this).data("action") === "edit") TrainersPage.openForm(id);
      else TrainersPage.remove(id);
    });
    this.load();
  },

  load() {
    RestClient.get("trainers", null, function (trainers) {
      TrainersPage.trainers = trainers;
      TrainersPage.render();
    }, function (status, message) {
      $("#trainers-list").html('<div class="col-12"><div class="alert alert-warning">Could not load trainers: ' + Utils.esc(message) + "</div></div>");
    });
  },

  render() {
    if (!this.trainers.length) {
      $("#trainers-list").html('<div class="col-12"><p class="text-muted">No trainers yet.</p></div>');
      return;
    }
    $("#trainers-list").html(this.trainers.map((t) =>
      '<div class="col-md-6 col-lg-4"><div class="card h-100"><div class="card-body">' +
      '<h2 class="h5">' + Utils.esc(t.full_name) + "</h2>" +
      '<p class="text-muted small mb-1">Specialty: ' + Utils.esc(t.specialty) + "</p>" +
      '<p class="small">' + Utils.esc(t.bio || "") + "</p>" +
      '<div class="card-actions admin-only"><button class="btn btn-outline-secondary btn-sm" data-action="edit" data-id="' + t.id + '">Edit</button>' +
      '<button class="btn btn-outline-danger btn-sm" data-action="delete" data-id="' + t.id + '">Delete</button></div>' +
      "</div></div></div>").join(""));
  },

  openForm(id) {
    const t = this.trainers.find((x) => x.id === id) || { id: "", full_name: "", specialty: "", bio: "" };
    $("#trainer-modal-title").text(id ? "Edit trainer" : "Add trainer");
    $("#trainer-id").val(t.id);
    $("#trainer-name").val(t.full_name);
    $("#trainer-specialty").val(t.specialty);
    $("#trainer-bio").val(t.bio || "");
    $("#trainer-error").addClass("d-none");
    Utils.openModal("#trainerModal");
  },

  save() {
    const id = $("#trainer-id").val();
    const data = {
      full_name: $("#trainer-name").val().trim(),
      specialty: $("#trainer-specialty").val().trim(),
      bio: $("#trainer-bio").val().trim(),
    };
    const done = function () {
      Utils.closeModal("#trainerModal");
      toastr.success("Trainer saved.");
      TrainersPage.load();
    };
    const failed = function (status, message) {
      if (status === 400) $("#trainer-error").text(message).removeClass("d-none");
    };
    if (id) RestClient.put("trainers/" + id, data, done, failed);
    else RestClient.post("trainers", data, done, failed);
  },

  remove(id) {
    if (!Utils.confirm("Delete this trainer?")) return;
    RestClient.delete("trainers/" + id, function () {
      toastr.success("Trainer deleted.");
      TrainersPage.load();
    });
  },
};
