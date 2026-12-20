// Small helpers shared by the pages.
const Utils = {
  // Everything that comes from the API and goes into innerHTML is escaped first (XSS).
  esc(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  },

  // "2026-12-21 18:00:00" -> Date (MySQL DATETIME has no time zone, it is read as local time)
  toDate(value) {
    return new Date(String(value).replace(" ", "T"));
  },

  date(value) {
    if (!value) return "-";
    const d = this.toDate(value);
    return isNaN(d) ? "-" : d.toLocaleDateString("en-GB");
  },

  dateTime(value) {
    if (!value) return "-";
    const d = this.toDate(value);
    if (isNaN(d)) return "-";
    return d.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "2-digit" }) +
      " " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  },

  // "2026-12-21 18:00:00" -> "2026-12-21T18:00" for <input type="datetime-local">
  toInput(value) {
    return value ? String(value).replace(" ", "T").slice(0, 16) : "";
  },

  money(value) {
    return Number(value).toFixed(2) + " KM";
  },

  statusBadge(status) {
    const colors = { active: "success", confirmed: "success", attended: "primary", expired: "secondary", cancelled: "danger" };
    return '<span class="badge text-bg-' + (colors[status] || "secondary") + '">' + this.esc(status) + "</span>";
  },

  loading(selector) {
    $(selector).html('<div class="text-center text-muted py-4"><div class="spinner-border spinner-border-sm"></div> Loading...</div>');
  },

  emptyRow(columns, text) {
    return '<tr><td colspan="' + columns + '" class="text-center text-muted py-3">' + this.esc(text) + "</td></tr>";
  },

  // Fills a <select> with {value, label} options
  fillSelect(selector, items, valueKey, labelFn, selected) {
    const html = items.map((i) =>
      '<option value="' + this.esc(i[valueKey]) + '"' + (String(i[valueKey]) === String(selected) ? " selected" : "") + ">" +
      this.esc(labelFn(i)) + "</option>").join("");
    $(selector).html(html);
  },

  // Bootstrap modal helpers
  openModal(selector) { bootstrap.Modal.getOrCreateInstance($(selector)[0]).show(); },
  closeModal(selector) { bootstrap.Modal.getOrCreateInstance($(selector)[0]).hide(); },

  confirm(text) { return window.confirm(text); },
};
