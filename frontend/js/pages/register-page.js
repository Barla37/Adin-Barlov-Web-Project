const RegisterPage = {
  init() {
    $("#register-form").off("submit").on("submit", function (e) {
      e.preventDefault();
      RegisterPage.submit();
    });
  },

  submit() {
    const data = {
      first_name: $("#reg-first").val().trim(),
      last_name: $("#reg-last").val().trim(),
      email: $("#reg-email").val().trim(),
      phone: $("#reg-phone").val().trim(),
      password: $("#reg-password").val(),
    };
    if (!data.phone) delete data.phone;
    $("#register-error").addClass("d-none");
    $("#register-submit").prop("disabled", true);
    RestClient.post("auth/register", data,
      function (response) {
        toastr.success("Account created. Welcome, " + response.user.first_name + "!");
        App.afterLogin(response.token);
      },
      function (status, message) {
        $("#register-submit").prop("disabled", false);
        $("#register-error").text(message).removeClass("d-none");
      });
  },
};
