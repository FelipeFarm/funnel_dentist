/* =====================================================================
   CONFIG: edit content and connections here.
   All results below come from theideafarm.net case studies. Only add new
   results once they're tracked and the client has approved them.
   ===================================================================== */
const CONFIG = {
  // GoHighLevel booking calendar (same one as theideafarm.net/strategy-session)
  calendarUrl: "https://link.theideafarm.net/widget/booking/ButmpMmjkQb6RH9nWoA5",
  // Optional: GHL inbound webhooks (Automation → Workflow → Inbound Webhook).
  // Without these, step-1 answers aren't sent anywhere; the calendar still books the call.
  leadWebhook: "",
  // Hero background video (full-bleed, muted, looping, behind the hero).
  // Stock clip from Pexels (free license): "Female Dentist and Assistant Working
  // with Patient" by Tima Miroshnichenko, pexels.com/video/5356404. Swap for the
  // client's own footage when there is some (10–20 s MP4, under ~5 MB).
  // Leave heroVideo empty to fall back to a slow-drifting still (heroFallbackImage).
  heroVideo: "https://videos.pexels.com/video-files/5356404/5356404-hd_1280_720_25fps.mp4",
  heroVideoPoster: "https://images.pexels.com/videos/5356404/pexels-photo-5356404.jpeg?auto=compress&cs=tinysrgb&w=1600",
  heroFallbackImage: "https://images.pexels.com/videos/5356404/pexels-photo-5356404.jpeg?auto=compress&cs=tinysrgb&w=1600",
  heroVideoIsPlaceholder: false,
  guideWebhook: "",

  // Scrolling bar under the hero
  ticker: [
    { name: "George Family & Cosmetic Dentistry", text: "136 inbound calls in one month" },
    { name: "Dental · Tennessee",                 text: "101 first-time callers, ~25 new patients" },
    { name: "Our rule",                           text: "Tracking tested before any spend" },
    { name: "Speed to lead",                      text: "A real person calls inside 5 minutes" },
    { name: "New-patient calls",                  text: "Counted apart from reschedules" },
    { name: "Reminders",                          text: "24 hours and 1 hour before every visit" },
    { name: "How we get paid",                    text: "Flat fee, quoted in writing" },
    { name: "Every engagement",                   text: "A real exit at day 90" },
  ],

  // "More dental practices" carousel. Dental only: George is featured above,
  // so this stays hidden until another practice's tracked result is approved, e.g.
  // { img: "assets/xyz.jpg", industry: "Dental · Google Ads", num: "42", unit: "new patients in 60 days",
  //   name: "Practice name", text: "...", url: "https://www.theideafarm.net/case-..." },
  caseStudies: [],

  // "Show me more" cards. Leave empty to hide the button.
  // Add tracked dental wins here as they come in, e.g.
  // { name: "Practice name", text: "<b>42 new patients</b> in 60 days, Google Ads, Jan 2027." }
  wins: [],
};

/* ===================================================================== */
const $  = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));

$("#year").textContent = new Date().getFullYear();

/* Hero background video */
(() => {
  const bg = $("#heroBg"), v = $("#heroVideo");
  if (!bg || !v) return;
  $("#heroTag").hidden = !CONFIG.heroVideoIsPlaceholder;
  bg.style.setProperty("--hero-img", `url("${CONFIG.heroFallbackImage}")`);
  if (!CONFIG.heroVideo) { bg.classList.add("no-video"); return; }
  if (CONFIG.heroVideoPoster) v.poster = CONFIG.heroVideoPoster;
  v.src = CONFIG.heroVideo;
  v.addEventListener("error", () => bg.classList.add("no-video"));
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  v.autoplay = true;
  v.play().catch(() => {});
  // Pause when the hero is off screen
  new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(bg);
})();

/* Section videos: load and play only while on screen */
(() => {
  const vids = $$(".js-inview");
  if (!vids.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const io = new IntersectionObserver(entries => entries.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) {
      if (!v.src) v.src = v.dataset.src;
      v.play().catch(() => {});
    } else if (v.src) v.pause();
  }), { rootMargin: "200px 0px" });
  vids.forEach(v => io.observe(v));
})();

/* Mobile nav */
const navToggle = $("#navToggle"), navLinks = $("#navLinks");
navToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", open);
});
$$("#navLinks a").forEach(a => a.addEventListener("click", () => {
  navLinks.classList.remove("is-open"); navToggle.setAttribute("aria-expanded", false);
}));

/* Ticker (duplicated for a seamless loop) */
const tick = CONFIG.ticker.map(t => `<span class="ticker__item"><b>${esc(t.name)}</b> · ${esc(t.text)}</span>`).join("");
$("#ticker").innerHTML = tick + tick;

/* Case study carousel (hidden while empty) */
if (CONFIG.caseStudies.length) $("#moreCases").hidden = false;
$("#caseTrack").innerHTML = CONFIG.caseStudies.map(c => `
  <article class="case">
    <img src="${c.img}" alt="${esc(c.name)} logo" width="800" height="450" loading="lazy">
    <div class="case__body">
      <span class="case__ind">${esc(c.industry)}</span>
      <p class="case__num">${esc(c.num)}<small>${esc(c.unit)}</small></p>
      <p class="case__name">${esc(c.name)}</p>
      <p>${esc(c.text)}</p>
      <a href="${c.url}" target="_blank" rel="noopener">Read the case study →</a>
    </div>
  </article>`).join("");

$$(".carousel__btn").forEach(btn => btn.addEventListener("click", () => {
  const track = $("#caseTrack");
  track.scrollBy({ left: Number(btn.dataset.dir) * (track.clientWidth * 0.8), behavior: "smooth" });
}));

/* Verified wins (only shown when CONFIG.wins has entries) */
if (CONFIG.wins.length) {
  $("#winsGrid").innerHTML = CONFIG.wins.map(w => `
    <div class="win"><div class="win__top"><b>${esc(w.name)}</b><span class="badge">tracked</span></div><p>${w.text}</p></div>`).join("");
  const more = $("#showMore");
  more.hidden = false;
  more.addEventListener("click", () => {
    const grid = $("#winsGrid");
    grid.hidden = !grid.hidden;
    more.textContent = grid.hidden ? "Show me more" : "Show less";
  });
}

/* Animate the call-to-patient bars when they scroll into view */
const barIO = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { $$(".bar", e.target).forEach(b => b.classList.add("is-in")); barIO.unobserve(e.target); }
}), { threshold: 0.3 });
$$(".funnel-chart").forEach(el => barIO.observe(el));

/* Pillar tabs */
$$(".tab").forEach(tab => tab.addEventListener("click", () => {
  $$(".tab").forEach(t => t.classList.toggle("is-active", t === tab));
  $$(".panel").forEach(p => p.classList.toggle("is-active", p.dataset.panel === tab.dataset.tab));
}));

/* Lead problem or front desk problem? */
function calc() {
  const cost = +$("#cCost").value || 0, value = Math.max(+$("#cValue").value || 1, 1);
  const leads = +$("#cLeads").value || 0, won = +$("#cWon").value || 0;
  const need = Math.ceil(cost / value);
  const rate = leads ? won / leads : 0;
  $("#cNeed").textContent = need.toLocaleString();
  $("#cRate").textContent = leads ? Math.round(rate * 100) + "%" : "–";
  let v;
  if (won >= need) v = "You're covering costs. The question is which source is doing it, and that's a tracking question.";
  else if (leads < need) v = "Lead problem: even if every lead booked, you'd fall short. Start with ads.";
  else if (rate < 0.3) v = "Front desk problem: the calls are there but too few become patients. More ads won't fix it. Start with speed to lead.";
  else v = "Both: you're converting well, you just need more calls. Start with ads.";
  $("#cVerdict").textContent = v;
}
$$("#calc input").forEach(i => i.addEventListener("input", calc));
calc();

/* UTM + click IDs, passed to the CRM */
const params = new URLSearchParams(location.search);
const attribution = {};
["utm_source","utm_medium","utm_campaign","utm_term","utm_content","gclid","fbclid"].forEach(k => {
  if (params.get(k)) attribution[k] = params.get(k);
});
attribution.landing_page = location.href;

async function postLead(url, data) {
  if (!url) { console.info("[funnel] No webhook set. Payload:", data); return; }
  try {
    await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  } catch (err) { console.warn("[funnel] Webhook failed:", err); }
}

function validate(form) {
  let ok = true;
  $$("[required]", form).forEach(f => {
    const bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
    f.classList.toggle("invalid", bad);
    if (bad) ok = false;
  });
  return ok;
}

/* Booking modal (2-step: qualify → calendar) */
const modal = $("#bookModal");
function openModal() {
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  setTimeout(() => $("#qualifyForm input")?.focus(), 50);
}
function closeModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
$$(".js-book").forEach(b => b.addEventListener("click", e => { e.preventDefault(); openModal(); }));
$$("[data-close]", modal).forEach(el => el.addEventListener("click", closeModal));
document.addEventListener("keydown", e => { if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal(); });

$("#qualifyForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.currentTarget;
  if (!validate(form)) { $("#formError").hidden = false; return; }
  $("#formError").hidden = true;

  const data = Object.fromEntries(new FormData(form));
  await postLead(CONFIG.leadWebhook, { ...data, ...attribution, funnel: "dental" });
  if (typeof fbq === "function") fbq("track", "Lead");

  const mount = $("#calendarMount");
  if (CONFIG.calendarUrl) {
    const q = new URLSearchParams({ first_name: data.first_name, last_name: data.last_name, email: data.email, phone: data.phone });
    mount.innerHTML = `<iframe src="${CONFIG.calendarUrl}?${q}" title="Book a 20-minute call" loading="lazy"></iframe>`;
  }
  form.classList.remove("is-active");
  $("#calendarStep").classList.add("is-active");
  $("#progressBar").style.width = "100%";
});

/* Setup-guide signup */
$("#newsletterForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.currentTarget;
  if (!validate(form)) return;
  await postLead(CONFIG.guideWebhook, { ...Object.fromEntries(new FormData(form)), ...attribution, list: "dental-setup-guide" });
  form.hidden = true;
  $("#newsletterSuccess").hidden = false;
});

/* Sticky mobile CTA: show after the hero */
const sticky = $(".sticky-cta");
new IntersectionObserver(([entry]) => sticky.classList.toggle("is-visible", !entry.isIntersecting)).observe($(".hero"));
