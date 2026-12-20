const ProfilePage = {
  init() {
    $("#profile-form").off("submit").on("submit", function (e) { e.preventDefault(); ProfilePage.save(); });
    RestClient.get("auth/me", null, function (u) {
      $("#profile-first").val(u.first_name);
      $("#profile-last").val(u.last_name);
      $("#profile-email").val(u.email);
      $("#profile-phone").val(u.phone || "");
    });
    RestClient.get("memberships", null, function (list) {
      const me = Auth.user();
      const mine = list.filter((m) => m.user_id === me.id);
      $("#profile-membership").html(mine.length ? mine.map((m) =>
        "<p class='mb-1'><strong>" + Utils.esc(m.plan_name) + "</strong> " + Utils.statusBadge(m.status) +
        "<br><span class='small text-muted'>" + Utils.date(m.start_date) + " - " + Utils.date(m.end_date) + "</span></p>").join("")
        : '<p class="text-muted mb-0">No membership yet. <a href="#/plans">See the plans</a></p>');
    });
  },

  save() {
    const data = {
      first_name: $("#profile-first").val().trim(),
      last_name: $("#profile-last").val().trim(),
      phone: $("#profile-phone").val().trim(),
    };
    const password = $("#profile-password").val();
    if (password) data.password = password;
    $("#profile-error").addClass("d-none");
    RestClient.put("auth/me", data, function () {
      $("#profile-password").val("");
      toastr.success("Profile saved. Log in again to refresh your name in the menu.");
    }, function (status, message) {
      if (status === 400) $("#profile-error").text(message).removeClass("d-none");
    });
  },
};
