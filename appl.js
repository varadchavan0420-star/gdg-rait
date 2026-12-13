const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safe = u => /^https:\/\//.test(u) ? esc(u) : "";
const put = (sel, html) => { const el = $(sel); if (el) el.innerHTML = html; };
const colour = i => ["bg-blue","bg-red","bg-yellow","bg-green"][i % 4];
const sample = x => x.sample ? '<span class="tag sample">Sample</span>' : "";
const fmt = d => new Date(d).toLocaleString("en-IN", {timeZone:"Asia/Kolkata", day:"numeric", month:"short", year:"numeric", hour:"numeric", minute:"2-digit"});
const when = e => e.noTime ? new Date(e.start).toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata",day:"numeric",month:"short",year:"numeric"}) : fmt(e.start);
const status = e => Date.now() > new Date(e.end) ? "past" : Date.now() >= new Date(e.start) ? "live" : "upcoming";
const byStart = (a,b) => new Date(a.start) - new Date(b.start);

const page = document.body.dataset.page;
const NAV = [["index.html","Home","home"],["projects.html","Projects","projects"],["team.html","Team","team"],["competitions.html","Competitions","competitions"],["workshops.html","Workshops","workshops"]];
put("header", `<div class="wrap"><a class="brand" href="index.html" style="display:flex;gap:10px;align-items:center"><img src="logo.png" alt="" width="44" height="44" style="border-radius:10px"><span>GDG on Campus<small>Ramrao Adik Institute of Technology (RAIT)</small></span></a>
<nav>${NAV.map(([h,t,k]) => `<a href="${h}"${k===page?' aria-current="page"':""}>${t}</a>`).join("")}<a class="btn y" href="join.html">Join GDG</a></nav></div>`);

const socials = Object.entries(SITE.links).map(([n,u]) => safe(u) ? `<a class="btn" href="${safe(u)}" target="_blank" rel="noopener">${n}</a>` : `<span class="tag">${n}: soon</span>`).join("");
put("footer", `<div class="wrap"><h3>GDG on Campus RAIT</h3><p>A place for curious minds to connect, learn, and build together.</p><div class="row" style="margin-top:16px">${socials}</div></div>`);
put("#socials", socials);

function calendar(e){
  const d = t => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g,"");
  return "https://calendar.google.com/calendar/render?" + new URLSearchParams({action:"TEMPLATE", text:e.title, dates:d(e.start)+"/"+d(e.end), location:e.venue, details:e.about});
}
const eventCard = e => { const s = status(e); return `<article class="box card">
<div class="row"><span class="tag ${colour(e.type==="Workshop"?0:2)}">${esc(e.type)}</span>${s==="live"?'<span class="tag live">Live</span>':""}${sample(e)}</div>
<h3>${esc(e.title)}</h3><p><b>${when(e)}</b><br>${esc(e.venue)}</p><p>${esc(e.about)}</p>
${s==="past" ? '<span class="tag">Completed</span>' : `<a href="${esc(calendar(e))}" target="_blank" rel="noopener">Add to Google Calendar</a><button class="btn y" disabled>Registration opens soon</button>`}</article>`; };

function showEvents(sel, type){
  const list = SITE.events.filter(e => !type || e.type === type).sort(byStart);
  put(sel, [["live","Live now"],["upcoming","Upcoming"],["past","Past"]].map(([k,t]) => {
    const g = list.filter(e => status(e) === k);
    if (k === "past") g.reverse();
    if (!g.length) return k === "upcoming" ? `<h3 style="margin-top:28px">Upcoming</h3><p>New events will be announced soon.</p>` : "";
    return `<h3 style="margin-top:28px">${t}</h3><div class="grid">${g.map(eventCard).join("")}</div>`;
  }).join(""));
}

const initials = n => n.split(/\s+/).map(w => w[0]).slice(0,2).join("").toUpperCase();
const person = (m,i) => `<article class="box person"><div class="face ${colour(i)}">${m.photo?`<img src="${esc(m.photo)}" alt="${esc(m.name)}">`:esc(initials(m.name))}</div>
<h3>${esc(m.name)}</h3><p>${esc(m.role)}</p>${sample(m)}
<p>${[["LinkedIn",m.linkedin]].filter(l=>safe(l[1])).map(l=>`<a href="${safe(l[1])}" target="_blank" rel="noopener">${l[0]}</a>`).join(" · ")}</p></article>`;
const group = g => SITE.team.filter(m => m.group === g);
put("#leaders", group("Leadership").map(person).join(""));
put("#team", [["Joint Core","Joint Core (JC)"],["Core team","Core team"],["Member","Members"]].filter(([g])=>group(g).length)
  .map(([g,t]) => `<h2 style="margin-top:50px">${t}</h2><div class="grid people">${group(g).map(person).join("")}</div>`).join(""));

put("#projects", SITE.projects.map((p,i) => `<article class="box card"><div class="row"><span class="tag ${colour(i)}">${esc(p.tag)}</span>${sample(p)}</div>
<h3>${esc(p.title)}</h3><p>${esc(p.about)}</p>${safe(p.link)?`<a class="btn" href="${safe(p.link)}" target="_blank" rel="noopener">View project</a>`:""}</article>`).join(""));

if (page === "workshops") showEvents("#events","Workshop");
if (page === "competitions") showEvents("#events","Competition");
if (page === "home") {
  showEvents("#events");
  const t = SITE.stats;
  put("#stats", [[t.upcoming,"Upcoming events","bg-blue"],[t.hosted,"Events hosted","bg-green"],[t.workshops,"Workshops","bg-yellow"],[t.team,"Team members","bg-red"]]
    .map(([n,l,c]) => `<div class="${c}"><b>${esc(n)}</b>${l}</div>`).join(""));
  const tick = () => {
    const e = SITE.events.filter(e => status(e) !== "past").sort(byStart)[0];
    const target = new Date(e ? e.start : SITE.nextDate);
    const s = Math.floor((target - Date.now())/1000);
    const parts = [[Math.floor(s/86400),"Days"],[Math.floor(s/3600)%24,"Hours"],[Math.floor(s/60)%60,"Mins"],[s%60,"Secs"]];
    const clock = s > 0 ? `<div class="clock">${parts.map(([n,l],i) => `<div class="${colour(i)}"><b>${String(n).padStart(2,"0")}</b>${l}</div>`).join("")}</div>`
      : `<h3>${e ? "Happening now" : "Date to be announced"}</h3>`;
    // Build the ticket once; afterwards only the numbers change, so animations are not restarted.
    const key = (e ? e.title : "") + (s > 0) + (e ? status(e) : "");
    const box = $("#next");
    if (box.dataset.key === key) { box.querySelectorAll(".clock b").forEach((b,i) => b.textContent = String(parts[i][0]).padStart(2,"0")); return; }
    box.dataset.key = key;
    put("#next", `<div class="blob"></div><div class="dot"></div>
    <div class="box ticket"><span class="tag">Upcoming event</span>
    <h3>${e ? esc(e.title) : "Something new is coming"}</h3><p>${e ? esc(e.venue)+" · "+when(e) : "Stay tuned. Details will be announced soon."}</p>
    ${clock}${!e && s > 0 ? '<p class="note">Tentative date</p>' : ""}
    <a class="btn y" href="join.html">Join GDG to stay updated</a></div>
    <span class="badge bg-green">Beginners welcome</span><span class="badge bg-red">Free to join</span>`);
  };
  $("#next").className = "stage";
  tick(); setInterval(tick, 1000);
}
const foot = $("footer .wrap");
if (foot) foot.insertAdjacentHTML("beforeend", '<p style="margin-top:16px"><a href="privacy.html">Privacy</a></p>');
document.head.insertAdjacentHTML("beforeend", '<link rel="icon" type="image/png" href="logo.png">');
document.head.insertAdjacentHTML("beforeend", `<style>
.stage{position:relative;padding:44px 0}
.ticket{position:relative;z-index:1;padding:28px;border-left-width:18px;border-left-color:var(--red);transform:rotate(1.5deg)}
.ticket h3{font-size:1.7rem;margin:14px 0 4px}
.ticket .btn{margin-top:18px}
.ticket .note{font-size:.85rem;margin-top:8px}
.clock{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:18px}
.clock div{border:3px solid var(--ink);border-radius:14px;text-align:center;padding:8px 2px;font-size:.75rem;font-weight:700}
.clock b{display:block;font:800 clamp(1.5rem,3vw,2.1rem) 'Bricolage Grotesque',sans-serif}
.blob,.dot{position:absolute;border:3px solid var(--ink);border-radius:50%}
.blob{width:250px;height:250px;background:#d6e4ff;top:-14px;right:0}
.dot{width:110px;height:110px;background:var(--yellow);bottom:0;left:-10px}
.badge{position:absolute;z-index:2;border:3px solid var(--ink);border-radius:99px;box-shadow:4px 4px 0 var(--ink);padding:5px 16px;font-weight:700;font-size:.9rem}
.badge.bg-green{top:22px;right:-6px;transform:rotate(7deg)}
.badge.bg-red{bottom:22px;right:14px;transform:rotate(-6deg)}
</style>`);
// Animated background behind every page: drifting grid and floating shapes.
const shapes = [[3,14,38,"blue",11],[14,72,22,"red",9],[24,34,16,"yellow",8],[34,88,34,"green",13],[46,8,20,"red",10],[49,58,26,"blue",12],[58,28,18,"green",8],[68,80,30,"yellow",11],[76,12,24,"blue",9],[84,48,40,"red",14],[92,24,20,"yellow",10],[95,76,28,"green",12]];
document.body.insertAdjacentHTML("afterbegin", '<div class="bg-grid" aria-hidden="true"></div><div class="shapes" aria-hidden="true">' +
  shapes.map(([x,y,s,c,t],i) => `<i class="bg-${c}" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;border-radius:${i%3===1?"7px":"50%"};animation-duration:${t}s;animation-delay:-${i*1.7}s"></i>`).join("") + '</div>');
document.head.insertAdjacentHTML("beforeend", `<style>
.bg-grid,.shapes{position:fixed;pointer-events:none;z-index:-1}
.shapes{inset:0;overflow:hidden}
.bg-grid{inset:-28px 0 0 -28px;background-image:linear-gradient(#e4eaf5 1px,transparent 1px),linear-gradient(90deg,#e4eaf5 1px,transparent 1px);background-size:28px 28px;animation:grid 6s linear infinite}
.shapes i{position:absolute;border:3px solid var(--ink);opacity:.6;animation:float ease-in-out infinite alternate}
.hero{background-image:none}
.mist{background:rgba(222,233,255,.55)}
.yellow{background:rgba(251,188,5,.88)}
.blob{animation:float 7s ease-in-out infinite alternate}
.dot{animation:float 5s ease-in-out -2s infinite alternate}
.badge{animation:bob 3s ease-in-out infinite alternate}
.badge.bg-red{animation-delay:-1.5s}
@keyframes grid{to{transform:translate(28px,28px)}}
@keyframes float{from{transform:translate(0,0) rotate(0)}to{transform:translate(30px,-60px) rotate(70deg)}}
@keyframes bob{to{translate:0 -9px}}
@media (max-width:760px){.shapes i:nth-child(even){display:none}}
@media (prefers-reduced-motion:reduce){.bg-grid,.shapes i,.blob,.dot,.badge{animation:none}}
</style>`);

// Right-side visual for the Team and Projects headings. No other page is affected.
if (page === "team" || page === "projects") {
  const hero = $(".hero"), wrap = $(".hero .wrap");
  hero.classList.add("has-art");
  const art = document.createElement("div");
  art.className = "art art-" + page;
  art.setAttribute("aria-hidden", "true");

  if (page === "team") {
    // Uses the Leadership entries in data.js; a photo added there shows up here too.
    const spots = [[140,6,180],[12,34,120],[328,34,120],[0,160,88],[372,160,88]];
    const lead = group("Leadership").slice(0, spots.length);
    art.innerHTML = lead.map((m,i) => { const [x,y,s] = spots[i];
      return `<div class="av ${colour([1,0,2,3,0][i])}" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;font-size:${s*.3}px;z-index:${i?1:2}">${m.photo?`<img src="${esc(m.photo)}" alt="">`:esc(initials(m.name))}</div>`;
    }).join("") + (lead[0] ? `<span class="tag role">${esc(lead[0].role)}</span>` : "");
    wrap.appendChild(art);
  } else {
    art.innerHTML = '<div class="bar"><i class="bg-red"></i><i class="bg-yellow"></i><i class="bg-green"></i></div><pre><span></span><b>▌</b></pre>';
    wrap.appendChild(art);
    const out = art.querySelector("span");
    const code = 'const club = "GDG RAIT";\n\nfunction build(idea) {\n  return ship(idea, club);\n}\nbuild("your project");';
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) out.textContent = code;
    else { let n = 0; (function type(){ out.textContent = code.slice(0, ++n);
      setTimeout(() => { if (n >= code.length) n = 0; type(); }, n < code.length ? 45 : 4000); })(); }
  }
}

// Right-side card for the Competitions and Workshops headings.
// Reads data.js: shows the next event of that type, or "Announcing soon" if there is none.
if (page === "competitions" || page === "workshops") {
  const type = page === "competitions" ? "Competition" : "Workshop";
  const next = SITE.events.filter(e => e.type === type && status(e) !== "past").sort(byStart)[0];
  const days = next ? Math.ceil((new Date(next.start) - Date.now()) / 864e5) : 0;
  const soon = !next ? "" : status(next) === "live" ? "Live now" : days <= 1 ? "Starts within a day" : `In ${days} days`;
  const trophy = '<svg viewBox="0 0 100 100"><g stroke="#12141A" stroke-width="3" stroke-linejoin="round" fill="#FBBC05"><path d="M28 16H12c0 20 8 30 24 30M72 16h16c0 20-8 30-24 30" fill="none"/><path d="M28 10h44v28c0 16-10 26-22 26S28 54 28 38z"/><path d="M43 63h14v15H43z"/><path d="M30 78h40v12H30z"/></g><path d="M50 20l4 9 10 1-8 7 2 10-8-5-8 5 2-10-8-7 10-1z" fill="#fff" stroke="#12141A" stroke-width="2" stroke-linejoin="round"/></svg>';
  if (page === "competitions") {
    // Big animated trophy with confetti: [left, top, colour, delay]
    const bits = [[40,30,"blue",0],[90,150,"red",.7],[60,230,"green",1.4],[140,70,"yellow",2.1],[330,50,"red",.3],[400,120,"green",1],[350,210,"blue",1.7],[300,10,"yellow",2.4],[20,120,"yellow",1.2],[425,30,"blue",2]];
    $(".hero").classList.add("has-art");
    $(".hero .wrap").insertAdjacentHTML("beforeend", `<div class="art art-trophy" aria-hidden="true">${bits.map(([x,y,c,d]) => `<i class="bg-${c}" style="left:${x}px;top:${y}px;animation-delay:-${d}s"></i>`).join("")}<div class="cup">${trophy}</div><span class="tag bg-red">${next ? esc(next.title) + " · " + soon : "Next competition: announcing soon"}</span></div>`);
  } else {
    $(".hero").classList.add("has-art");
  $(".hero .wrap").insertAdjacentHTML("beforeend", `<div class="art art-event art-${page}" aria-hidden="true">
<div class="main"><div><span class="tag bg-green">Next ${type.toLowerCase()}</span>
<h3>${next ? esc(next.title) : "Announcing soon"}</h3><p>${next ? `${when(next)}<br>${esc(next.venue)}` : "Watch this space."}</p>${soon ? `<span class="tag bg-yellow">${soon}</span>` : ""}</div></div>
${page === "workshops" ? '<div class="stub">ADMIT ONE</div>' : ""}</div>`);
  }
}
