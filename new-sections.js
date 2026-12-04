/* "6 ways" calculator, same formulas as the Growth System sheet:
   Leads = Prospects × Conversion · Customers = Leads × Conversion
   Revenue = Customers × Avg # of sales × Avg $ sale · Profit = Revenue × Margin
   New # = input × (1 + Increase by %) */
(function () {
  var box = document.getElementById("sixways");
  if (!box) return;
  var row = function (k) { return box.querySelector('.ns-row[data-key="' + k + '"]'); };
  var get = function (k, w) { var el = row(k).querySelector("[data-" + w + "]"); return el ? (+el.value || 0) : 0; };
  var pct = ["conv1", "conv2", "margin"];
  var money = function (n) { return "$" + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var num = function (n, d) { return n.toLocaleString(undefined, { maximumFractionDigits: d || 0 }); };
  function model(newer) {
    var m = {};
    ["prospects", "conv1", "conv2", "sales", "ticket", "margin"].forEach(function (k) {
      var v = get(k, "cur"); if (pct.indexOf(k) > -1) v /= 100;
      m[k] = newer ? v * (1 + get(k, "inc") / 100) : v;
    });
    m.leads = m.prospects * m.conv1;
    m.customers = m.leads * m.conv2;
    m.revenue = m.customers * m.sales * m.ticket;
    m.profit = m.revenue * m.margin;
    return m;
  }
  function fmt(k, v) {
    if (k === "revenue" || k === "profit" || k === "ticket") return money(v);
    if (pct.indexOf(k) > -1) return num(v * 100, 2) + "%";
    return num(v, k === "sales" || k === "customers" ? 2 : 0);
  }
  function up(a, b) { return (a ? Math.round((b - a) / a * 100) : 0) + "%"; }
  function run() {
    var c = model(false), n = model(true);
    ["leads", "customers", "revenue", "profit"].forEach(function (k) { row(k).querySelector(".ns-cur").textContent = fmt(k, c[k]); });
    ["prospects", "conv1", "leads", "conv2", "customers", "sales", "ticket", "revenue", "margin", "profit"].forEach(function (k) {
      row(k).querySelector(".ns-new").textContent = fmt(k, n[k]);
    });
    document.getElementById("nsRevUp").textContent = money(n.revenue - c.revenue);
    document.getElementById("nsRevUpPct").textContent = up(c.revenue, n.revenue);
    document.getElementById("nsProfUp").textContent = money(n.profit - c.profit);
    document.getElementById("nsProfUpPct").textContent = up(c.profit, n.profit);
  }
  box.addEventListener("input", run);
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
