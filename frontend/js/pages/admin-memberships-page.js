const AdminMembershipsPage = {
  memberships: [],
  users: [],
  plans: [],

  init() {
    $("#memberships-body").html(Utils.emptyRow(6, "Loading..."));
    $("#add-membership").off("click").on("click", () => this.openForm(null));
    $("#membership-form").off("submit").on("submit", function (e) { e.preventDefault(); AdminMembershipsPage.save(); });
    $("#memberships-body").off("click").on("click", "[data-action]", function () {
      const id = $(this).data("id");
      if ($(this).data("action") === "edit") AdminMembershipsPage.openForm(id);
      else AdminMembershipsPage.remove(id);
    });
    RestClient.get("users", null, (users) => { this.users = users; });
    RestClient.get("membership-plans", null, (plans) => { this.plans = plans; });
    this.load();
  },

  load() {
    RestClient.get("memberships", null, function (list) {
      AdminMembershipsPage.memberships = list;
      $("#memberships-body").html(list.length ? list.map((m) =>
        "<tr><td>" + Utils.esc(m.first_name + " " + m.last_name) + "</td><td>" + Utils.esc(m.plan_name) + "</td><td>" + Utils.date(m.start_date) +
        "</td><td>" + Utils.date(m.end_date) + "</td><td>" + Utils.statusBadge(m.status) + "</td>" +
        '<td class="text-end"><button class="btn btn-outline-secondary btn-sm me-1" data-action="edit" data-id="' + m.id + '">Edit</button>' +
        '<button class="btn btn-outline-danger btn-sm" data-action="delete" data-id="' + m.id + '">Delete</button></td></tr>').join("")
        : Utils.emptyRow(6, "No memberships."));
    }, function (status, message) {
      $("#memberships-body").html(Utils.emptyRow(6, "Could not load memberships: " + message));
    });
  },

  openForm(id) {
    const m = this.memberships.find((x) => x.id === id) || { id: "", user_id: "", plan_id: "", start_date: "", end_date: "", status: "active" };
    $("#membership-modal-title").text(id ? "Edit membership" : "Add membership");
    $("#membership-id").val(m.id);
    Utils.fillSelect("#membership-user", this.users, "id", (u) => u.first_name + " " + u.last_name + " (" + u.email + ")", m.user_id);
    Utils.fillSelect("#membership-plan", this.plans, "id", (p) => p.name, m.plan_id);
    $("#membership-start").val(m.start_date);
    $("#membership-end").val(m.end_date);
    $("#membership-status").val(m.status);
    $("#membership-error").addClass("d-none");
    Utils.openModal("#membershipModal");
  },

  save() {
    const id = $("#membership-id").val();
    const data = {
      user_id: Number($("#membership-user").val()),
      plan_id: Number($("#membership-plan").val()),
      status: $("#membership-status").val(),
    };
    if ($("#membership-start").val()) data.start_date = $("#membership-start").val();
    if ($("#membership-end").val()) data.end_date = $("#membership-end").val();
    const done = function () {
      Utils.closeModal("#membershipModal");
      toastr.success("Membership saved.");
      AdminMembershipsPage.load();
    };
    const failed = function (status, message) {
      if (status === 400) $("#membership-error").text(message).removeClass("d-none");
    };
    if (id) RestClient.put("memberships/" + id, data, done, failed);
    else RestClient.post("memberships", data, done, failed);
  },

  remove(id) {
    if (!Utils.confirm("Delete this membership?")) return;
    RestClient.delete("memberships/" + id, function () {
      toastr.success("Membership deleted.");
      AdminMembershipsPage.load();
    });
  },
};
