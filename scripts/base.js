const $ = (id) => document.getElementById(id);
const all = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = (x) =>
  String(x).replace(
    /[&<>"']/g,
    (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k]
  );
