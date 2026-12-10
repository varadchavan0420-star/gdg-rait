// ALL website content lives here. Replace the samples, set sample:false on real items.
const SITE = {
  // Paste real links. An empty link shows as "soon".
  links: { WhatsApp:"", Discord:"", LinkedIn:"", Instagram:"", GitHub:"", YouTube:"" },

  // type: "Workshop" or "Competition". Times are India time. Live/Upcoming/Past is automatic.
  events: [
    {type:"Workshop", title:"Build Your First Web App", venue:"Campus, Seminar Hall", start:"2026-12-19T16:00+05:30", end:"2026-12-19T18:00+05:30", about:"A friendly place to start building.", sample:true},
    {type:"Competition", title:"Campus Build Day", venue:"Campus", start:"2027-01-16T09:00+05:30", end:"2027-01-16T18:00+05:30", about:"Make something with a new team.", sample:true},
    {type:"Workshop", title:"Intro to Git and GitHub", venue:"Campus", start:"2026-10-10T16:00+05:30", end:"2026-10-10T18:00+05:30", about:"Version control from zero.", sample:true}
  ],

  // tag examples: Web, App, AI & ML. link can stay empty.
  projects: [
    {title:"Project name", tag:"Web", about:"One or two lines on what it does and who built it.", link:"", sample:true},
    {title:"Project name", tag:"AI & ML", about:"One or two lines on what it does and who built it.", link:"", sample:true},
    {title:"Project name", tag:"App", about:"One or two lines on what it does and who built it.", link:"", sample:true}
  ],

  // group: "Leadership", "Joint Core", "Core team" or "Member". photo example: "photos/asha.jpg"
  team: [
    {name:"Name Surname", group:"Leadership", role:"President", photo:"", linkedin:"", github:"", sample:true},
    {name:"Name Surname", group:"Leadership", role:"Vice President", photo:"", linkedin:"", github:"", sample:true},
    {name:"Name Surname", group:"Leadership", role:"Faculty Coordinator", photo:"", linkedin:"", github:"", sample:true},
    {name:"Name Surname", group:"Joint Core", role:"Tech", photo:"", linkedin:"", github:"", sample:true},
    {name:"Name Surname", group:"Joint Core", role:"Design", photo:"", linkedin:"", github:"", sample:true},
    {name:"Name Surname", group:"Joint Core", role:"Events", photo:"", linkedin:"", github:"", sample:true},
    {name:"Name Surname", group:"Core team", role:"Marketing", photo:"", linkedin:"", github:"", sample:true},
    {name:"Name Surname", group:"Member", role:"Member", photo:"", linkedin:"", github:"", sample:true}
  ]
};
