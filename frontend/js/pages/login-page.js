const LoginPage = {
  init() {
    $("#login-form").off("submit").on("submit", function (e) {
      e.preventDefault();
      LoginPage.submit();
    });
  },

  submit() {
    const email = $("#login-email").val().trim();
    const password = $("#login-password").val();
    $("#login-error").addClass("d-none");
    if (!email || !password) {
      $("#login-error").text("Enter your email and password.").removeClass("d-none");
      return;
    }
    $("#login-submit").prop("disabled", true);
    RestClient.post("auth/login", { email: email, password: password },
      function (response) {
        toastr.success("Welcome, " + response.user.first_name + "!");
        App.afterLogin(response.token);
      },
      function (status, message) {
        $("#login-submit").prop("disabled", false);
        $("#login-error").text(message).removeClass("d-none");
      });
  },
};
