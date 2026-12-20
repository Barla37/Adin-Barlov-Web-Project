// The ONLY place in the frontend that calls $.ajax. Pages use RestClient.get/post/put/delete.
// It adds the JWT to every request and handles the errors that are the same everywhere:
//   401 -> the session is over: forget the token and go to the login page
//   403 -> the user is logged in but not allowed to do this: show a message
//   0   -> the server cannot be reached
const RestClient = {
  request(method, url, data, onSuccess, onError) {
    const options = {
      url: Config.API_BASE_URL + url,
      type: method,
      dataType: "json",
      headers: {},
    };
    const token = Auth.token();
    if (token) options.headers["Authorization"] = "Bearer " + token;
    if (data !== undefined && data !== null && method !== "GET") {
      options.contentType = "application/json";
      options.data = JSON.stringify(data);
    } else if (data) {
      options.data = data;
    }

    $.ajax(options)
      .done(function (response) {
        if (onSuccess) onSuccess(response);
      })
      .fail(function (xhr) {
        const message = (xhr.responseJSON && xhr.responseJSON.error) || null;
        const isAuthCall = url.indexOf("auth/login") === 0 || url.indexOf("auth/register") === 0;

        if (xhr.status === 401 && !isAuthCall) {
          Auth.clear();
          App.refreshChrome();
          toastr.warning(message || "Please log in again.");
          window.location.hash = "#/login";
          return;
        }
        if (xhr.status === 403) {
          toastr.error(message || "You do not have permission to do this.");
        } else if (xhr.status === 0) {
          toastr.error("Cannot reach the server. Is the backend running?");
        } else if (!onError) {
          toastr.error(message || "Something went wrong. Please try again.");
        }
        if (onError) onError(xhr.status, message || "Request failed", xhr);
      });
  },

  get(url, params, onSuccess, onError) { this.request("GET", url, params, onSuccess, onError); },
  post(url, data, onSuccess, onError) { this.request("POST", url, data, onSuccess, onError); },
  put(url, data, onSuccess, onError) { this.request("PUT", url, data, onSuccess, onError); },
  delete(url, onSuccess, onError) { this.request("DELETE", url, null, onSuccess, onError); },
};
