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
  /* Outputs roll to new numbers and changed funnel bars pulse (skipped for reduce-motion). */
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function out(k, txt) {
    box.querySelectorAll('[data-o="' + k + '"]').forEach(function (n) {
      var m = /^(\$?)([\d,]+)$/.exec(txt);
      var to = m ? +m[2].replace(/,/g, "") : null;
      if (still || !m || !box.classList.contains("is-live")) { cancelAnimationFrame(n._raf); n.textContent = txt; n._v = to; return; }
      var from = n._v == null ? to : n._v;
      n._v = to;
      if (from === to) { if (!n._raf) n.textContent = txt; return; }
      cancelAnimationFrame(n._raf);
      var t0 = performance.now(), dur = box._countDur || 450;
      (function step(t) {
        var q = Math.min(1, (t - t0) / dur); q = 1 - Math.pow(1 - q, 3);
        n.textContent = m[1] + fmt(Math.round(from + (to - from) * q));
        n._raf = q < 1 ? requestAnimationFrame(step) : 0;
      })(t0);
      var bar = n.closest(".ns-fun__bar");
      if (bar && !box._countDur) { bar.classList.remove("is-bump"); void bar.offsetWidth; bar.classList.add("is-bump"); }
    });
  }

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
  // Funnel entrance: bars grow in and numbers count up the first time it scrolls into view.
  if (!still && "IntersectionObserver" in window) {
    box.classList.add("is-pre");
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      box.querySelectorAll("[data-o]").forEach(function (n) { if (n._v != null) n._v = 0; });
      box.classList.remove("is-pre"); box.classList.add("is-live");
      box._countDur = 1100; run(); box._countDur = 0;
    }, { threshold: 0.35 });
    io.observe(box.querySelector(".ns-fun") || box);
  }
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

/* How we build it: scroll timeline.
   Adds a rail with a fill line and one dot per stage, lights dots as you reach them,
   and slides each stage's text and steps in. Decorative only: without JS the section reads as before. */
(function () {
  var root = document.querySelector("#install .ns-bd");
  if (!root) return;
  var stages = [].slice.call(root.querySelectorAll(".ns-bd__stage"));
  var rail = document.createElement("div");
  rail.className = "ns-bd__rail"; rail.setAttribute("aria-hidden", "true");
  rail.innerHTML = '<span class="ns-bd__fill"></span>';
  root.appendChild(rail);
  var fill = rail.firstChild;
  var dots = stages.map(function (s, i) {
    var d = document.createElement("span");
    d.className = "ns-bd__dot" + (i === stages.length - 1 ? " ns-bd__dot--end" : "");
    d.setAttribute("aria-hidden", "true");
    s.insertBefore(d, s.firstChild);
    s.querySelectorAll(".ns-bd__head, .ns-bd__steps > li").forEach(function (el, j) { el.style.setProperty("--i", j); });
    return d;
  });
  root.classList.add("is-tl");

  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still && "IntersectionObserver" in window) {
    root.classList.add("is-anim");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -15% 0px" });
    stages.forEach(function (s) { io.observe(s); });
  }

  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight, mark = vh * 0.6;
    var r = root.getBoundingClientRect(), rr = rail.getBoundingClientRect();
    var p = Math.max(0, Math.min(1, (mark - rr.top) / rr.height));
    fill.style.height = (p * 100) + "%";
    dots.forEach(function (d, i) {
      var on = d.getBoundingClientRect().top + 9 <= mark;
      d.classList.toggle("is-on", on);
      stages[i].classList.toggle("is-reached", on);
    });
  }
  function ask() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  update();
})();

/* How we build it: pinned progress tracker + steps that tick off as you scroll.
   Built from the stages already on the page, so copy changes in the HTML carry through. */
(function () {
  var root = document.querySelector("#install .ns-bd");
  if (!root) return;
  var stages = [].slice.call(root.querySelectorAll(".ns-bd__stage"));
  var steps = [].slice.call(root.querySelectorAll(".ns-bd__steps > li"));
  if (!stages.length || !steps.length) return;
  var info = stages.map(function (s) {
    return { name: s.querySelector("h3").textContent.trim(), when: (s.querySelector(".ns-bd__when") || {}).textContent || "", steps: [].slice.call(s.querySelectorAll(".ns-bd__steps > li")) };
  });

  var pt = document.createElement("div");
  pt.className = "ns-pt"; pt.setAttribute("aria-hidden", "true");
  pt.innerHTML =
    '<div class="ns-pt__top"><span class="ns-pt__status"><i class="ns-pt__live"></i><b class="ns-pt__stage"></b><span class="ns-pt__when"></span></span>' +
    '<span class="ns-pt__count">Step <b class="ns-pt__n">1</b> of ' + steps.length + '<span class="ns-pt__pct"></span></span></div>' +
    '<div class="ns-pt__bar">' + info.map(function (s, i) {
      return '<div class="ns-pt__seg' + (i === info.length - 1 ? " ns-pt__seg--end" : "") + '"><span class="ns-pt__track"><span class="ns-pt__fill"></span></span><span class="ns-pt__lbl">' + s.name + '</span></div>';
    }).join("") + '</div>';
  root.insertBefore(pt, root.firstChild);
  root.classList.add("has-pt");
  var segs = [].slice.call(pt.querySelectorAll(".ns-pt__seg"));
  var nav = document.querySelector(".nav");

  var ticking = false;
  function update() {
    ticking = false;
    if (nav) root.style.setProperty("--ns-navh", nav.offsetHeight + "px");
    root.style.setProperty("--ns-pt-h", (pt.offsetHeight + parseFloat(getComputedStyle(pt).marginBottom)) + "px");
    var mark = window.innerHeight * 0.6, done = 0, cur = 0;
    steps.forEach(function (li) {
      var d = li.getBoundingClientRect().top + 14 <= mark;
      li.classList.toggle("is-done", d);
      if (d) done++;
    });
    info.forEach(function (s, i) {
      var n = s.steps.filter(function (li) { return li.classList.contains("is-done"); }).length;
      segs[i].querySelector(".ns-pt__fill").style.width = (n / s.steps.length * 100) + "%";
      segs[i].classList.toggle("is-full", n === s.steps.length);
      if (n > 0) cur = i;
    });
    segs.forEach(function (sg, i) { sg.classList.toggle("is-cur", i === cur && done < steps.length); });
    stages.forEach(function (st, i) { st.classList.toggle("is-current", i === cur && done > 0); });
    pt.querySelector(".ns-pt__stage").textContent = info[cur].name;
    pt.querySelector(".ns-pt__when").textContent = info[cur].when;
    pt.querySelector(".ns-pt__n").textContent = Math.max(1, done);
    pt.querySelector(".ns-pt__pct").textContent = Math.round(done / steps.length * 100) + "%";
    pt.classList.toggle("is-complete", done === steps.length);
  }
  function ask() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  update();
})();

/* "Three things we do": click a point to show its text and photo.
   Rotates on its own every few seconds until someone clicks, hovers or focuses it.
   Without JS all three texts show, with the first photo. */
(function () {
  var box = document.querySelector(".ns-df");
  if (!box) return;
  var items = [].slice.call(box.querySelectorAll(".ns-df__item"));
  var tabs = items.map(function (it) { return it.querySelector(".ns-df__tab"); });
  var imgs = [].slice.call(box.querySelectorAll(".ns-df__media img"));
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var delay = +box.dataset.autoplay || 0, cur = 0, timer = null, stopped = still || !delay;

  function show(i, focus) {
    cur = (i + items.length) % items.length;
    items.forEach(function (it, j) {
      var on = j === cur;
      it.classList.toggle("is-on", on);
      tabs[j].setAttribute("aria-selected", on ? "true" : "false");
      tabs[j].tabIndex = on ? 0 : -1;
    });
    imgs.forEach(function (im, j) { im.classList.toggle("is-on", j === cur); });
    if (focus) tabs[cur].focus();
    restart();
  }
  function restart() {
    clearTimeout(timer);
    var bar = items[cur].querySelector(".ns-df__bar i");
    items.forEach(function (it) { it.classList.remove("is-timing"); });
    if (stopped) return;
    void bar.offsetWidth; // restart the CSS fill
    items[cur].classList.add("is-timing");
    bar.style.animationDuration = delay + "ms";
    timer = setTimeout(function () { if (!stopped) show(cur + 1); }, delay);
  }
  function stop() { stopped = true; box.classList.add("is-stopped"); clearTimeout(timer); items.forEach(function (it) { it.classList.remove("is-timing"); }); }

  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { stop(); show(i); });
    t.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === "ArrowDown" || k === "ArrowRight") { e.preventDefault(); stop(); show(cur + 1, true); }
      else if (k === "ArrowUp" || k === "ArrowLeft") { e.preventDefault(); stop(); show(cur - 1, true); }
      else if (k === "Home") { e.preventDefault(); stop(); show(0, true); }
      else if (k === "End") { e.preventDefault(); stop(); show(items.length - 1, true); }
    });
  });
  box.addEventListener("mouseenter", function () { if (!stopped) { clearTimeout(timer); box.classList.add("is-paused"); } });
  box.addEventListener("mouseleave", function () { if (!stopped) { box.classList.remove("is-paused"); restart(); } });
  box.addEventListener("focusin", stop);

  // Only start rotating once the section is on screen.
  box.classList.add("is-ready");
  show(0);
  clearTimeout(timer);
  items.forEach(function (it) { it.classList.remove("is-timing"); });
  if (!stopped && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); restart(); }
    }, { threshold: 0.4 });
    io.observe(box);
  } else if (!stopped) restart();
})();
