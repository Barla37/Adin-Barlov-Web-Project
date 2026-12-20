// Where the backend lives. The page is served from  .../<project>/frontend/index.html  and the API from
// .../<project>/backend/  so the address is computed from the address of the page.
//
// VS Code Live Server serves only the frontend folder (e.g. http://127.0.0.1:5500), so the API address
// cannot be computed there. Put the address of the XAMPP backend into API_URL_OVERRIDE, for example:
//   const API_URL_OVERRIDE = "http://localhost/Adin-Barlov-Web-Project/backend/";
const API_URL_OVERRIDE = "";

const Config = {
  API_BASE_URL: API_URL_OVERRIDE ||
    (window.location.origin + window.location.pathname.replace(/frontend\/.*$/, "backend/")),
};
