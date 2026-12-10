// These three values are public by design. Data is protected by the rules in the database.
const SUPABASE_URL = "https://oprmhmkxidmtujvvvkkq.supabase.co";
const SUPABASE_KEY = "sb_publishable_O2nPVeSNQlYWXSmX4MmuqA_KSagXdiY";
const GOOGLE_CLIENT_ID = "610241882826-qfdiq61npmg8lc13lbaciusq5u97o0u4.apps.googleusercontent.com";

(async () => {
  const box = document.querySelector("#auth");
  const msg = t => { document.querySelector("#msg").textContent = t; };
  if (!window.supabase) return msg("Sign-in could not load. Check your connection and refresh.");
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  async function signedOut() {
    box.innerHTML = '<h3>Sign in to join</h3><p>We save only what is listed in our <a href="privacy.html">privacy page</a>.</p><div id="gbtn" style="margin-top:14px;min-height:44px"></div>';
    if (!window.google) return msg("Google sign-in could not load. Turn off ad blockers and refresh.");
    const nonce = crypto.randomUUID();
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nonce));
    const hashed = [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2,"0")).join("");
    google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, nonce: hashed, callback: async r => {
      msg("Signing you in…");
      const { data, error } = await db.auth.signInWithIdToken({ provider: "google", token: r.credential, nonce });
      if (error) return msg("Sign-in failed: " + error.message);
      msg(""); signedIn(data.user);
    }});
    google.accounts.id.renderButton(document.querySelector("#gbtn"), { theme: "outline", size: "large", text: "signin_with" });
  }

  async function signedIn(user) {
    const { data, error } = await db.from("profiles").select("full_name,branch,year").eq("id", user.id).maybeSingle();
    if (error) msg("Could not load your profile: " + error.message);
    box.innerHTML = `<h3>${data ? "You're a member 🎉" : "Complete your profile"}</h3><p id="who"></p>
    <form id="pf">
      <label>Full name<input name="full_name" required minlength="2" maxlength="80" autocomplete="name"></label>
      <label>Branch<input name="branch" required minlength="2" maxlength="60" placeholder="e.g. AI &amp; ML"></label>
      <label>Year<select name="year" required><option value="">Choose</option><option>First year</option><option>Second year</option><option>Third year</option><option>Final year</option></select></label>
      <button class="btn y">Save profile</button>
    </form>
    <div class="row" style="margin-top:18px"><button class="btn" id="out">Sign out</button><button class="btn" id="del"${data ? "" : " hidden"}>Delete my profile</button></div>`;
    document.querySelector("#who").textContent = "Signed in as " + user.email;
    const f = document.querySelector("#pf");
    const meta = user.user_metadata || {};
    f.full_name.value = data?.full_name || meta.full_name || "";
    f.branch.value = data?.branch || "";
    f.year.value = data?.year || "";
    let exists = !!data;
    f.onsubmit = async ev => {
      ev.preventDefault();
      const row = { full_name: f.full_name.value.trim(), branch: f.branch.value.trim(), year: f.year.value };
      msg("Saving…");
      const { error } = exists ? await db.from("profiles").update(row).eq("id", user.id) : await db.from("profiles").insert(row);
      if (error) return msg("Could not save: " + error.message);
      exists = true; document.querySelector("#del").hidden = false; msg("Profile saved ✅");
    };
    document.querySelector("#out").onclick = async () => { await db.auth.signOut(); msg(""); signedOut(); };
    document.querySelector("#del").onclick = async () => {
      if (!confirm("Delete your profile?")) return;
      const { error } = await db.from("profiles").delete().eq("id", user.id);
      if (error) return msg("Could not delete: " + error.message);
      await db.auth.signOut(); msg("Your profile was deleted."); signedOut();
    };
  }

  const { data: { session } } = await db.auth.getSession();
  session ? signedIn(session.user) : signedOut();
})();
