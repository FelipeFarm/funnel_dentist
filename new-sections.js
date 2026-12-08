/* "6 ways" calculator, Future View from the Growth System sheet.
   Grey cells are inputs. It works back from the profit you want:
   Revenue = Profit / Margin · Patients = Revenue / (Avg # of sales × Avg $ sale)
   Leads = Patients / Conversion · Prospects = Leads / Conversion
   Possibilities (New #): each lever × (1 + Increase by %), then
   Leads = Prospects × Conv · Patients = Leads × Conv · Revenue = Patients × # × $ · Profit = Revenue × Margin */
(function () {
  var box = document.getElementById("sixways");
  if (!box) return;
  var row = function (k) { return box.querySelector('.ns-row[data-key="' + k + '"]'); };
  var num = function (k, w) { var el = row(k).querySelector("[data-" + w + "]"); return el ? (+el.value || 0) : 0; };
  var pct = ["conv1", "conv2", "margin"];
  var cur = function (k) { var v = num(k, "cur"); return pct.indexOf(k) > -1 ? v / 100 : v; };
  var grow = function (k) { return 1 + num(k, "inc") / 100; };
  var money = function (n) { return "$" + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var fmtN = function (n, d) { return isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: d }) : "–"; };
  function fmt(k, v) {
    if (!isFinite(v)) return "–";
    if (k === "revenue" || k === "profit" || k === "ticket") return money(v);
    if (pct.indexOf(k) > -1) return fmtN(v * 100, 2) + "%";
    if (k === "prospects") return fmtN(v, 0);
    return fmtN(v, 2);
  }
  function run() {
    var c = { conv1: cur("conv1"), conv2: cur("conv2"), sales: cur("sales"), ticket: cur("ticket"), margin: cur("margin"), profit: cur("profit") };
    c.revenue = c.profit / c.margin;
    c.customers = c.revenue / (c.sales * c.ticket);
    c.leads = c.customers / c.conv2;
    c.prospects = c.leads / c.conv1;
    var n = {
      prospects: c.prospects * grow("prospects"), conv1: c.conv1 * grow("conv1"), conv2: c.conv2 * grow("conv2"),
      sales: c.sales * grow("sales"), ticket: c.ticket * grow("ticket"), margin: c.margin * grow("margin")
    };
    n.leads = n.prospects * n.conv1;
    n.customers = n.leads * n.conv2;
    n.revenue = n.customers * n.sales * n.ticket;
    n.profit = n.revenue * n.margin;
    ["prospects", "leads", "customers", "revenue"].forEach(function (k) { row(k).querySelector(".ns-cur").textContent = fmt(k, c[k]); });
    Object.keys(n).forEach(function (k) { var o = row(k) && row(k).querySelector(".ns-new"); if (o) o.textContent = fmt(k, n[k]); });
    var up = function (a, b) { return isFinite(a) && a ? Math.round((b - a) / a * 100) + "%" : "–"; };
    document.getElementById("nsRevUp").textContent = fmt("revenue", n.revenue - c.revenue);
    document.getElementById("nsRevUpPct").textContent = up(c.revenue, n.revenue);
    document.getElementById("nsProfUp").textContent = fmt("profit", n.profit - c.profit);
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
