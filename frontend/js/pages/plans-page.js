// Everybody sees the plans. A member can choose one (buys it for himself), an admin manages them.
const PlansPage = {
  plans: [],

  init() {
    Utils.loading("#plans-list");
    $("#add-plan").off("click").on("click", () => this.openForm(null));
    $("#plan-form").off("submit").on("submit", function (e) { e.preventDefault(); PlansPage.save(); });
    $("#plans-list").off("click").on("click", "[data-action]", function () {
      const id = $(this).data("id");
      const action = $(this).data("action");
      if (action === "choose") PlansPage.choose(id);
      else if (action === "edit") PlansPage.openForm(id);
      else PlansPage.remove(id);
    });
    this.load();
  },

  load() {
    RestClient.get("membership-plans", null, function (plans) {
      PlansPage.plans = plans;
      PlansPage.render();
    }, function (status, message) {
      $("#plans-list").html('<div class="col-12"><div class="alert alert-warning">Could not load plans: ' + Utils.esc(message) + "</div></div>");
    });
    if (!Auth.isAdmin()) {
      RestClient.get("memberships", null, function (list) {
        const active = list.filter((m) => m.status === "active" && Utils.toDate(m.end_date + " 23:59:59") >= Date.now());
        $("#current-membership").html(active.length
          ? '<div class="alert alert-success">Your membership: <strong>' + Utils.esc(active[0].plan_name) + "</strong>, valid until " + Utils.date(active[0].end_date) + ".</div>"
          : '<div class="alert alert-info">You have no active membership. Choose a plan below.</div>');
      });
    }
  },

  render() {
    if (!this.plans.length) {
      $("#plans-list").html('<div class="col-12"><p class="text-muted">No plans yet.</p></div>');
      return;
    }
    $("#plans-list").html(this.plans.map((p) =>
      '<div class="col-md-6 col-lg-4"><div class="card plan-card h-100"><div class="card-body text-center">' +
      '<h2 class="h5">' + Utils.esc(p.name) + "</h2>" +
      '<p class="display-6 fw-bold">' + Utils.esc(Number(p.price).toFixed(2)) + ' KM<small class="fs-6 text-muted"> / ' + Utils.esc(p.duration_days) + " days</small></p>" +
      '<p class="small">' + Utils.esc(p.description || "") + "</p>" +
      '<p class="small text-muted">' + (Number(p.includes_classes) ? "Group classes included" : "No group classes") + "</p>" +
      '<button class="btn btn-warning member-only" data-action="choose" data-id="' + p.id + '">Choose</button>' +
      '<div class="card-actions justify-content-center admin-only"><button class="btn btn-outline-secondary btn-sm" data-action="edit" data-id="' + p.id + '">Edit</button>' +
      '<button class="btn btn-outline-danger btn-sm" data-action="delete" data-id="' + p.id + '">Delete</button></div>' +
      "</div></div></div>").join(""));
  },

  choose(id) {
    const plan = this.plans.find((p) => p.id === id);
    if (!Utils.confirm("Buy the " + plan.name + " plan for " + Utils.money(plan.price) + "?")) return;
    RestClient.post("memberships", { plan_id: id }, function () {
      toastr.success("Membership started.");
      PlansPage.load();
    });
  },

  openForm(id) {
    const p = this.plans.find((x) => x.id === id) || { id: "", name: "", price: "", duration_days: 30, description: "", includes_classes: 1 };
    $("#plan-modal-title").text(id ? "Edit plan" : "Add plan");
    $("#plan-id").val(p.id);
    $("#plan-name").val(p.name);
    $("#plan-price").val(p.price);
    $("#plan-days").val(p.duration_days);
    $("#plan-description").val(p.description || "");
    $("#plan-classes").prop("checked", !!Number(p.includes_classes));
    $("#plan-error").addClass("d-none");
    Utils.openModal("#planModal");
  },

  save() {
    const id = $("#plan-id").val();
    const data = {
      name: $("#plan-name").val().trim(),
      price: $("#plan-price").val(),
      duration_days: $("#plan-days").val(),
      description: $("#plan-description").val().trim(),
      includes_classes: $("#plan-classes").is(":checked") ? 1 : 0,
    };
    const done = function () {
      Utils.closeModal("#planModal");
      toastr.success("Plan saved.");
      PlansPage.load();
    };
    const failed = function (status, message) {
      if (status === 400) $("#plan-error").text(message).removeClass("d-none");
    };
    if (id) RestClient.put("membership-plans/" + id, data, done, failed);
    else RestClient.post("membership-plans", data, done, failed);
  },

  remove(id) {
    if (!Utils.confirm("Delete this plan?")) return;
    RestClient.delete("membership-plans/" + id, function () {
      toastr.success("Plan deleted.");
      PlansPage.load();
    });
  },
};
