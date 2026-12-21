// Data of the external API (wger) through GET /exercises?limit=&offset=
const ExercisesPage = {
  limit: 12,
  offset: 0,
  count: 0,

  init() {
    this.offset = 0;
    $("#exercises-prev").off("click").on("click", () => { this.offset = Math.max(0, this.offset - this.limit); this.load(); });
    $("#exercises-next").off("click").on("click", () => { this.offset += this.limit; this.load(); });
    $("#exercises-retry").off("click").on("click", () => this.load());
    this.load();
  },

  load() {
    $("#exercises-error").addClass("d-none");
    Utils.loading("#exercises-list");
    $("#exercises-prev, #exercises-next").prop("disabled", true);
    RestClient.get("exercises", { limit: this.limit, offset: this.offset },
      function (data) {
        ExercisesPage.count = data.count;
        ExercisesPage.render(data);
      },
      function (status, message) {
        $("#exercises-list").empty();
        $("#exercises-range").text("");
        $("#exercises-error-text").text(status === 503 ? message : "Exercises could not be loaded: " + message);
        $("#exercises-error").removeClass("d-none");
      });
  },

  render(data) {
    if (!data.results.length) {
      $("#exercises-list").html('<div class="col-12"><p class="text-muted">No exercises found.</p></div>');
    } else {
      $("#exercises-list").html(data.results.map((e) =>
        '<div class="col-md-6 col-lg-4"><div class="card h-100"><div class="card-body">' +
        '<div class="d-flex justify-content-between align-items-start"><h2 class="h6">' + Utils.esc(e.name) + "</h2>" +
        (e.category ? '<span class="badge text-bg-secondary">' + Utils.esc(e.category) + "</span>" : "") + "</div>" +
        '<p class="small text-muted mb-1">Muscles: ' + Utils.esc(e.muscles.join(", ") || "-") + "</p>" +
        '<p class="small text-muted mb-2">Equipment: ' + Utils.esc(e.equipment.join(", ") || "none") + "</p>" +
        '<p class="small mb-0 exercise-desc">' + Utils.esc(e.description) + "</p>" +
        "</div></div></div>").join(""));
    }
    const from = data.count ? data.offset + 1 : 0;
    const to = data.offset + data.results.length;
    $("#exercises-range").text(from + "-" + to + " of " + data.count);
    $("#exercises-prev").prop("disabled", data.offset <= 0);
    $("#exercises-next").prop("disabled", to >= data.count);
  },
};
