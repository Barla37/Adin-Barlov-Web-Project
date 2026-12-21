const AdminUsersPage = {
  users: [],

  init() {
    $("#users-body").html(Utils.emptyRow(5, "Loading..."));
    $("#add-user").off("click").on("click", () => this.openForm(null));
    $("#user-form").off("submit").on("submit", function (e) { e.preventDefault(); AdminUsersPage.save(); });
    $("#users-body").off("click").on("click", "[data-action]", function () {
      const id = $(this).data("id");
      if ($(this).data("action") === "edit") AdminUsersPage.openForm(id);
      else AdminUsersPage.remove(id);
    });
    this.load();
  },

  load() {
    RestClient.get("users", null, function (users) {
      AdminUsersPage.users = users;
      $("#users-body").html(users.length ? users.map((u) =>
        "<tr><td>" + Utils.esc(u.first_name + " " + u.last_name) + "</td><td>" + Utils.esc(u.email) + "</td><td>" + Utils.esc(u.phone || "-") +
        '</td><td><span class="badge text-bg-' + (u.role === "admin" ? "warning" : "secondary") + '">' + Utils.esc(u.role) + "</span></td>" +
        '<td class="text-end"><button class="btn btn-outline-secondary btn-sm me-1" data-action="edit" data-id="' + u.id + '">Edit</button>' +
        '<button class="btn btn-outline-danger btn-sm" data-action="delete" data-id="' + u.id + '">Delete</button></td></tr>').join("")
        : Utils.emptyRow(5, "No users."));
    }, function (status, message) {
      $("#users-body").html(Utils.emptyRow(5, "Could not load users: " + message));
    });
  },

  openForm(id) {
    const u = this.users.find((x) => x.id === id) || { id: "", first_name: "", last_name: "", email: "", phone: "", role: "member" };
    $("#user-modal-title").text(id ? "Edit user" : "Add user");
    $("#user-id").val(u.id);
    $("#user-first").val(u.first_name);
    $("#user-last").val(u.last_name);
    $("#user-email").val(u.email);
    $("#user-phone").val(u.phone || "");
    $("#user-role").val(u.role);
    $("#user-password").val("").attr("placeholder", id ? "Empty = unchanged" : "Required");
    $("#user-error").addClass("d-none");
    Utils.openModal("#userModal");
  },

  save() {
    const id = $("#user-id").val();
    const data = {
      first_name: $("#user-first").val().trim(),
      last_name: $("#user-last").val().trim(),
      email: $("#user-email").val().trim(),
      phone: $("#user-phone").val().trim(),
      role: $("#user-role").val(),
    };
    const password = $("#user-password").val();
    if (password) data.password = password;
    const done = function () {
      Utils.closeModal("#userModal");
      toastr.success("User saved.");
      AdminUsersPage.load();
    };
    const failed = function (status, message) {
      if (status === 400) $("#user-error").text(message).removeClass("d-none");
    };
    if (id) RestClient.put("users/" + id, data, done, failed);
    else RestClient.post("users", data, done, failed);
  },

  remove(id) {
    if (!Utils.confirm("Delete this user and all of his memberships and bookings?")) return;
    RestClient.delete("users/" + id, function () {
      toastr.success("User deleted.");
      AdminUsersPage.load();
    });
  },
};
