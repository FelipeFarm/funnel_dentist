/* "6 ways" calculator: the Future View from the Growth sheet, as sliders.
   It works back from the profit you want:
   Revenue = Profit / Margin
   Patients = Revenue / (Average number of sales × Average dollar sale)   (average number of sales is 1)
   Leads = Patients / Conversion (leads to patients)
   Prospects = Leads / Conversion (prospects to leads)
   Each slider has a number box next to it; typing a value past the slider's end is allowed. */
(function () {
  var box = document.getElementById("sixways");
  if (!box) return;
  var keys = ["profit", "ticket", "conv1", "conv2", "margin"];
  var money = ["profit", "ticket"];
  var ok = function (n) { return isFinite(n) && !isNaN(n) && n > 0; };
  var fmt = function (n, d) { return n.toLocaleString("en-US", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var parse = function (s) { return parseFloat(String(s).replace(/[^0-9.]/g, "")); };
  var state = {};
  var el = function (k) { var w = box.querySelector('.ns-sl[data-key="' + k + '"]'); return { range: w.querySelector('input[type="range"]'), box: w.querySelector('input[type="text"]') }; };

  function paint(k) {
    var e = el(k), v = state[k], min = +e.range.min, max = +e.range.max;
    e.range.value = Math.min(Math.max(v, min), max);
    e.range.style.setProperty("--p", ((Math.min(Math.max(v, min), max) - min) / (max - min) * 100) + "%");
    if (document.activeElement !== e.box) e.box.value = money.indexOf(k) > -1 ? fmt(v) : String(v);
  }
  function out(k, txt) { box.querySelectorAll('[data-o="' + k + '"]').forEach(function (n) { n.textContent = txt; }); }

  function run() {
    var revenue = state.profit / (state.margin / 100);
    var patients = revenue / (1 * state.ticket);
    var leads = patients / (state.conv2 / 100);
    var prospects = leads / (state.conv1 / 100);
    var good = ok(revenue) && ok(patients) && ok(leads) && ok(prospects);
    var up = function (n) { return good ? fmt(Math.ceil(n - 1e-9)) : "–"; };
    out("profit", "$" + fmt(state.profit));
    out("customers", up(patients));
    out("week", good ? fmt(Math.max(1, Math.round(patients / 4.33))) : "–");
    out("leads", up(leads));
    out("prospects", up(prospects));
    out("revenue", good ? "$" + fmt(revenue) : "–");
    out("conv1", state.conv1 + "%");
    out("conv2", state.conv2 + "%");
    out("margin", state.margin + "%");
    var sum = box.querySelector(".ns-more__sum");
    if (sum) sum.textContent = state.conv1 + "% · " + state.conv2 + "% · " + state.margin + "% margin";
    box.classList.toggle("is-changed", keys.some(function (k) { return state[k] !== +el(k).range.dataset.def; }));
  }

  keys.forEach(function (k) {
    var e = el(k);
    state[k] = +e.range.dataset.def;
    e.range.addEventListener("input", function () { state[k] = +e.range.value; paint(k); run(); });
    e.box.addEventListener("input", function () { var v = parse(e.box.value); if (ok(v)) { state[k] = v; paint(k); run(); } });
    e.box.addEventListener("blur", function () { paint(k); });
    e.box.addEventListener("keydown", function (ev) { if (ev.key === "Enter") e.box.blur(); });
    paint(k);
  });
  box.querySelector(".ns-cx__reset").addEventListener("click", function () {
    keys.forEach(function (k) { state[k] = +el(k).range.dataset.def; paint(k); }); run();
  });
  run();
})();

/* Menu: solid after scrolling, and while the mobile menu is open */
(function () {
  var nav = document.querySelector(".nav.ns-nav"), links = document.getElementById("navLinks"), toggle = document.getElementById("navToggle");
  if (!nav) return;
  var set = function () { nav.classList.toggle("ns-scrolled", window.scrollY > 40); };
  set(); window.addEventListener("scroll", set, { passive: true });
  if (toggle && links) {
    toggle.addEventListener("click", function () { setTimeout(function () { nav.classList.toggle("ns-open", links.classList.contains("is-open")); }, 0); });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) nav.classList.remove("ns-open"); });
  }
})();

/* Hero video: play with sound on click, then show the normal video controls */
(function () {
  document.querySelectorAll(".ns-hv").forEach(function (box) {
    var v = box.querySelector("video"), btn = box.querySelector(".ns-hv__play");
    if (!v || !btn) return;
    btn.addEventListener("click", function () {
      v.muted = false; v.controls = true; box.classList.add("is-playing");
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
    v.addEventListener("ended", function () { v.controls = false; box.classList.remove("is-playing"); });
  });
})();

/* Logo line: copy the logos once so the scroll loops without a gap */
(function () {
  var box = document.querySelector(".ns-marquee"), row = box && box.querySelector(".ns-logos__row");
  if (!row) return;
  Array.prototype.slice.call(row.children).forEach(function (li) {
    var copy = li.cloneNode(true); copy.setAttribute("aria-hidden", "true");
    var img = copy.querySelector("img"); if (img) img.alt = "";
    row.appendChild(copy);
  });
  box.style.setProperty("--ns-dur", (row.children.length * 3.5) + "s");
  box.classList.add("is-running");
})();
