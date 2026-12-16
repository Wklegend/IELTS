/* RPI IELTS platform: connection to RPI's own backend.
   Gives the platform the same services it uses inside Claude (database, signed-in user, AI grading,
   voice input, downloads), backed by either:
     - a Google Sheet with the RPI Apps Script (config.js: sheetsUrl), or
     - a Supabase project, cloud or on an RPI server (config.js: supabaseUrl + supabaseAnonKey).
   With neither set, the platform runs on its own and keeps results on each device. */
(function () {
  "use strict";
  var C = window.RPI_CONFIG || {};
  var filled = function (v) { return v && !/YOUR|PASTE/i.test(String(v)); };
  var MODE = filled(C.sheetsUrl) ? "sheets" : (filled(C.supabaseUrl) && filled(C.supabaseAnonKey) && window.supabase) ? "supabase" : "";
  if (!MODE) return;

  (function () {
    var st = document.createElement("style");
    st.textContent = "#rpiAuth{position:fixed;inset:0;z-index:500;background:var(--bg,#f2f4f7);display:grid;place-items:center;padding:16px;overflow:auto}" +
      ".ra-box{background:var(--card,#fff);border-radius:12px;border-top:5px solid var(--ac,#b5122b);box-shadow:0 24px 60px rgb(0 0 0/.18);padding:26px 28px;width:100%;max-width:440px}" +
      ".ra-top{display:flex;gap:14px;align-items:flex-start;margin-bottom:18px}.ra-top i{flex:none;display:grid;place-items:center;width:46px;height:38px;border-radius:5px;background:var(--ac,#b5122b);color:#fff;font:700 16px/1 'IBM Plex Sans',sans-serif;font-style:normal}" +
      ".ra-top h2{margin:0 0 4px;font-size:21px}.ra-top p{margin:0;color:var(--mu,#5a6777);font-size:15px}.ra-err{color:var(--bad,#b42318);font-size:14px;min-height:1.2em;margin:10px 0 0}" +
      ".ra-pw{position:relative;display:block}.ra-pw input{padding-right:48px!important}.ra-eye{position:absolute;right:2px;bottom:2px;width:44px;height:40px;border:0;background:none;color:var(--mu,#5a6777);cursor:pointer;display:grid;place-items:center}.ra-eye svg{width:20px;height:20px}.ra-eye.on{color:var(--ac,#b5122b)}" +
      ".ra-chk{display:flex;align-items:center;gap:10px;min-height:44px;margin:-4px 0 8px;font-size:15px;cursor:pointer}.ra-chk input{width:20px;height:20px;accent-color:var(--ac,#b5122b)}" +
      ".ra-links{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 16px;margin:12px 0 0;font-size:14px}.ra-links a{color:var(--ac,#b5122b)}" +
      "#raDp{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:10px max(4vw,16px);background:#fff4d6;color:#4a3500;border-bottom:1px solid #e8c766;font-size:15px}#raDp span{flex:1 1 260px}.ra-dpb{min-height:40px;padding:0 14px;border:0;border-radius:8px;background:var(--ac,#b5122b);color:#fff;font:600 14px/1 inherit;cursor:pointer}.ra-dpx{width:40px;height:40px;border:0;background:none;font-size:22px;color:inherit;cursor:pointer}" +
      ".ra-sync{font-weight:600;color:var(--ok,#137a4b)}.ra-sync.wait{color:var(--warn,#8a5a00)}" +
      "#raAcct{position:relative;display:flex;align-items:center;flex:none}" +
      ".ra-ab{display:inline-flex;align-items:center;gap:9px;min-height:44px;max-width:240px;padding:3px 10px 3px 3px;border:1px solid var(--bd,#d9dee5);border-radius:24px;background:var(--card,#fff);color:var(--ink,#16202c);font:600 14px/1.2 inherit;cursor:pointer}" +
      ".ra-ab:hover{border-color:var(--ac,#b5122b)}.ra-ab:focus-visible,.ra-mi:focus-visible,.ra-sb:focus-visible{outline:3px solid var(--ac,#b5122b);outline-offset:2px}" +
      ".ra-lb{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ra-cv{width:16px;height:16px;flex:none;color:var(--mu,#5a6777)}" +
      ".ra-av{width:36px;height:36px;flex:none;border-radius:50%;object-fit:cover;display:grid;place-items:center}.ra-av.lg{width:56px;height:56px;font-size:20px}" +
      ".ra-ini{background:var(--ac,#b5122b);color:#fff;font-weight:700;font-size:14px;letter-spacing:.02em}" +
      ".ra-menu{position:absolute;right:0;top:calc(100% + 8px);z-index:60;width:min(310px,calc(100vw - 24px));background:var(--card,#fff);border:1px solid var(--bd,#d9dee5);border-radius:10px;box-shadow:0 18px 40px rgb(0 0 0/.16);padding:16px}" +
      ".ra-menu[hidden]{display:none}.ra-mh{display:flex;gap:12px;align-items:center;margin-bottom:12px}.ra-mh>div{min-width:0}.ra-menu b{display:block;font-size:16px;overflow-wrap:anywhere}.ra-menu .em{color:var(--mu,#5a6777);font-size:13px;overflow-wrap:anywhere;margin-top:2px}" +
      ".ra-adm{display:inline-block;margin-top:5px;padding:2px 8px;border-radius:10px;background:var(--ac,#b5122b);color:#fff;font-size:12px;font-weight:600}.ra-adm[hidden]{display:none}" +
      ".ra-ph{display:flex;gap:8px;flex-wrap:wrap}.ra-sb{flex:1;min-height:40px;padding:0 12px;border:1px solid var(--bd,#d9dee5);border-radius:8px;background:var(--card,#fff);color:var(--ink,#16202c);font:600 14px/1 inherit;white-space:nowrap;cursor:pointer}.ra-sb:hover{border-color:var(--ac,#b5122b)}.ra-sb[hidden]{display:none}" +
      ".ra-mi{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:44px;margin-top:12px;border:0;border-radius:8px;background:var(--ac,#b5122b);color:#fff;font:600 15px/1 inherit;cursor:pointer}.ra-mi svg{width:18px;height:18px}" +
      "@media(max-width:820px){.ra-ab .ra-lb,.ra-ab .ra-cv{display:none}.ra-ab{padding:3px;border-radius:50%;margin-left:auto}}";
    (document.head || document.documentElement).appendChild(st);
  })();

  var DOMAINS = (C.allowedDomains || ["rpi.edu.sa"]).map(function (d) { return String(d).toLowerCase().trim(); });
  var QKEY = "rpi_ielts_queue_v1";
  var session = null, isAdmin = false, profileName = "", lastUid = null, photo = "";
  var okImg = function (u) { return typeof u === "string" && u.length < 200000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(u); };
  var uidNow = function () { return session ? session.uid : lastUid; };
  var readyResolve, ready = new Promise(function (r) { readyResolve = r; });
  var ver = Object.create(null);           // last version read for each record
  var cache = Object.create(null);         // last copy read or saved, so unchanged records are not downloaded again
  var flushing = false, lastState = "";

  /* ---------------- helpers ---------------- */
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var emailOk = function (e) { e = String(e || "").trim().toLowerCase(); return /^[^@\s]+@[^@\s]+$/.test(e) && DOMAINS.some(function (d) { return e.endsWith("@" + d); }); };
  function netError(e) {
    var m = String((e && (e.message || e.details || e.hint)) || e || "");
    return (e && (e.name === "TypeError" || e.status === 0 || e.code === "unavailable")) || /Failed to fetch|NetworkError|network|fetch failed|Load failed|timeout|503|502|504/i.test(m);
  }
  // Errors after which a save must be kept and retried, never dropped
  var RETRY = { unavailable: 1, unauthenticated: 1, upstream_error: 1, rate_limited: 1 };
  function snap(path, row) {
    var id = path.split("/").pop(), data = row ? row.data : undefined;
    return { id: id, exists: !!row, metadata: { fromCache: false }, data: function () { return data === undefined ? undefined : JSON.parse(JSON.stringify(data)); } };
  }
  function toastMsg(t) { var el = $("toast"); if (!el) return; el.textContent = t; el.classList.add("on"); clearTimeout(toastMsg.t); toastMsg.t = setTimeout(function () { el.classList.remove("on"); }, 5000); }

  /* =====================================================================
     Transports: the same small set of operations on each backend.
     Every operation resolves with its result or rejects with {code, message}:
     unavailable | unauthenticated | aborted | permission_denied | too_large | invalid_argument | rate_limited | upstream_error
     ===================================================================== */

  function supabaseTransport() {
    var sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "rpi-ielts-auth" }
    });
    function mapErr(e) {
      if (!e) return { code: "upstream_error", message: "Unknown error" };
      if (netError(e)) return { code: "unavailable", message: "No connection to the server" };
      var c = String(e.code || ""), m = String(e.message || "");
      if (c === "40001" || /conflict/i.test(m)) return { code: "aborted", message: "Saved elsewhere in the meantime" };
      if (c === "42501" || /permission denied|row-level security/i.test(m)) return { code: "permission_denied", message: "Not allowed" };
      if (c === "54000" || /too large/i.test(m)) return { code: "too_large", message: "Record too large" };
      if (/^22|^23/.test(c)) return { code: "invalid_argument", message: m };
      if (/^PGRST30/.test(c) || /JWT|token|not authenticated/i.test(m) || e.status === 401) return { code: "unauthenticated", message: "Signed out" };
      return { code: "upstream_error", message: m || String(e) };
    }
    var wrap = async function (p) { var r; try { r = await p; } catch (e) { throw mapErr(e); } if (r && r.error) throw mapErr(r.error); return r ? r.data : null; };
    var toSess = function (s) { return s && s.user ? { uid: s.user.id, email: String(s.user.email || "").toLowerCase() } : null; };
    var T = {
      name: "supabase", client: sb,
      init: function (cb) {
        sb.auth.onAuthStateChange(function (ev, s) { if (s && s.user) cb(toSess(s)); else if (ev === "SIGNED_OUT") cb(null, true); });
        sb.auth.getSession().then(function (r) { var s = r && r.data && r.data.session; cb(toSess(s)); }, function () { cb(null); });
      },
      sendCode: async function (email) {
        var r = await sb.auth.signInWithOtp({ email: email, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } });
        if (r.error) {
          var m = String(r.error.message || r.error);
          if (/rate|limit|too many|seconds/i.test(m)) throw { code: "rate_limited", message: "Too many codes requested. Please wait a minute and try again." };
          if (/Database error|RPI/i.test(m)) throw { code: "permission_denied", message: "Only RPI email addresses can sign in." };
          throw mapErr(r.error);
        }
      },
      verify: async function (email, code, password) {
        var r = await sb.auth.verifyOtp({ email: email, token: code, type: "email" });
        if (r.error) { var m = mapErr(r.error); if (m.code !== "unavailable") m = { code: "invalid_argument", message: "That code didn't work. Check it, or send a new one." }; throw m; }
        if (password) { var u = await sb.auth.updateUser({ password: password }); if (u.error) throw { code: "invalid_argument", message: "Signed in, but the password couldn't be saved: " + (u.error.message || "") }; }
        return toSess(r.data && r.data.session);
      },
      login: async function (email, password) {
        var r = await sb.auth.signInWithPassword({ email: email, password: password });
        if (r.error) { var m = mapErr(r.error); if (m.code !== "unavailable") m = /rate|too many/i.test(r.error.message || "") ? { code: "rate_limited", message: "Too many attempts. Please wait a few minutes." } : { code: "invalid_argument", message: "Wrong email or password. First time here? Verify your email to create a password." }; throw m; }
        return toSess(r.data && r.data.session);
      },
      refresh: async function () { try { var r = await sb.auth.refreshSession(); return toSess(r && r.data && r.data.session); } catch (e) { if (netError(e)) throw mapErr(e); return null; } },
      signOut: async function () { await sb.auth.signOut(); },
      me: async function (s) {
        var admin = false, name = s.email.split("@")[0];
        try { admin = (await wrap(sb.rpc("is_admin"))) === true; } catch (e) {}
        try { var p = await wrap(sb.from("profiles").select("name").eq("id", s.uid).maybeSingle()); if (p && p.name) name = p.name; } catch (e) {}
        return { admin: admin, name: name };
      },
      touch: function () { return wrap(sb.rpc("touch_profile", {})).catch(function () {}); },
      get: async function (path) { var d = await wrap(sb.from("docs").select("data,version").eq("path", path).maybeSingle()); return d ? { data: d.data, version: Number(d.version) } : null; },
      version: async function (path) { var v = await wrap(sb.rpc("doc_version", { p_path: path })); return v == null ? null : Number(v); },
      put: async function (path, data, expected) { return Number(await wrap(sb.rpc("put_doc", { p_path: path, p_data: data, p_expected: expected }))); },
      list: async function (parent) {
        var rows = [], from = 0, size = 1000;
        for (;;) {
          var d = await wrap(sb.from("docs").select("path,data,version").eq("parent", parent).order("path").range(from, from + size - 1));
          rows = rows.concat(d || []); if (!d || d.length < size) break; from += size;
        }
        return rows.map(function (x) { return { path: x.path, data: x.data, version: Number(x.version) }; });
      },
      del: async function (path) { await wrap(sb.from("docs").delete().eq("path", path)); },
      profiles: async function (ids) {
        var out = {};
        for (var i = 0; i < ids.length; i += 200) {
          var d = await wrap(sb.from("profiles").select("id,email,name").in("id", ids.slice(i, i + 200)));
          (d || []).forEach(function (p) { out[p.id] = { name: p.name || "", email: p.email || "" }; });
        }
        return out;
      },
      grade: async function (prompt, tier) {
        var r = await sb.functions.invoke("grade", { body: { prompt: String(prompt), tier: tier || "" } });
        if (r.error) {
          var msg = String(r.error.message || r.error);
          try { var ctx = r.error.context; if (ctx && typeof ctx.json === "function") { var b = await ctx.json(); if (b && b.error) msg = b.error; } } catch (e) {}
          throw { code: netError(r.error) ? "unavailable" : /limit/i.test(msg) ? "rate_limited" : "upstream_error", message: msg };
        }
        if (!r.data || r.data.error) throw { code: "upstream_error", message: String(r.data && r.data.error || "No answer") };
        return r.data.json;
      }
    };
    return T;
  }

  function sheetsTransport() {
    var TK = "rpi-ielts-sheets-session";
    var get = function (st) { try { return JSON.parse(st.getItem(TK) || "null"); } catch (e) { return null; } };
    var stored = function () { return get(localStorage) || get(sessionStorage); };
    var forget = function () { try { localStorage.removeItem(TK); } catch (e) {} try { sessionStorage.removeItem(TK); } catch (e) {} };
    var cb0 = null;
    async function call(action, args, noAuth) {
      var s = stored();
      if (!noAuth && !(s && s.token)) throw { code: "unauthenticated", message: "Please sign in." };
      var body = Object.assign({ action: action }, args || {}); if (!noAuth) body.token = s.token;
      var res;
      try {
        res = await fetch(C.sheetsUrl, { method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "text/plain;charset=utf-8" }, redirect: "follow" });
      } catch (e) { throw { code: "unavailable", message: "No connection to the server" }; }
      if (!res.ok) throw { code: res.status === 429 || res.status >= 500 ? "unavailable" : "upstream_error", message: "Server error " + res.status };
      var j; try { j = await res.json(); } catch (e) { throw { code: "unavailable", message: "The server sent an unreadable answer" }; }
      if (j && j.error) {
        if (j.error.code === "unauthenticated" && !noAuth) forget();
        throw { code: j.error.code || "upstream_error", message: j.error.message || "" };
      }
      return j ? j.result : null;
    }
    function keep(r, remember) {
      forget();
      (remember ? localStorage : sessionStorage).setItem(TK, JSON.stringify({ token: r.token, uid: r.uid, email: r.email, name: r.name, admin: r.admin }));
      try { if (r.defaultPw) localStorage.setItem("rpi-ielts-dp-" + r.uid, "1"); else localStorage.removeItem("rpi-ielts-dp-" + r.uid); } catch (e) {}
      var s = { uid: r.uid, email: r.email }; setTimeout(function () { cb0 && cb0(s); }, 0); return s;
    }
    return {
      name: "sheets",
      init: function (cb) { cb0 = cb; var s = stored(); cb(s ? { uid: s.uid, email: s.email } : null); },
      sendCode: function (email) { return call("sendCode", { email: email }, true); },
      verify: async function (email, code, password, remember) { return keep(await call("verify", { email: email, code: code, password: password, remember: remember }, true), remember); },
      login: async function (email, password, remember) { return keep(await call("login", { email: email, password: password, remember: remember }, true), remember); },
      refresh: async function () { var s = stored(); if (!s) return null; try { await call("me"); return { uid: s.uid, email: s.email }; } catch (e) { if (e.code === "unavailable") throw e; return null; } },
      signOut: async function () { try { await call("signOut"); } catch (e) {} forget(); cb0 && cb0(null, true); },
      me: async function () { var r = await call("me"); return { admin: !!r.admin, name: r.name || "" }; },
      touch: function () { return call("touch", {}).catch(function () {}); },
      get: async function (path) { var r = await call("get", { path: path }); return r && r.data != null ? { data: r.data, version: Number(r.version) } : null; },
      version: async function (path) { var v = await call("version", { path: path }); return v == null ? null : Number(v); },
      put: async function (path, data, expected) { return Number(await call("put", { path: path, data: data, expected: expected })); },
      list: function (parent) { return call("list", { parent: parent }); },
      del: function (path) { return call("delete", { path: path }); },
      profiles: function (ids) { return call("profiles", { ids: ids }); },
      grade: function (prompt) { return call("grade", { prompt: String(prompt) }); }
    };
  }

  var T = MODE === "sheets" ? sheetsTransport() : supabaseTransport();

  /* ---------------- sign-in screen ---------------- */
  var EK = "rpi-ielts-email";
  function signInScreen(msg, mode) {
    if ($("rpiAuth")) { if (msg) $("raErr").textContent = msg; return; }
    var saved = ""; try { saved = localStorage.getItem(EK) || ""; } catch (e) {}
    var d = document.createElement("div");
    d.id = "rpiAuth";
    var eye = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
    var pwField = function (id, label, ac) { return '<label class="f">' + label + '<span class="ra-pw"><input id="' + id + '" type="password" autocomplete="' + ac + '" minlength="8" maxlength="200"><button type="button" class="ra-eye" data-for="' + id + '" aria-label="Show password" title="Show password">' + eye + '</button></span></label>'; };
    d.innerHTML =
      '<div class="ra-box"><div class="ra-top"><i>RPI</i><div><h2 id="raTitle">IELTS Academic Practice</h2><p id="raLead">Sign in with your RPI email and password.</p></div></div>' +
      '<form id="raLogin" novalidate>' +
        '<label class="f">RPI email address<input id="raEmail" name="username" type="email" autocomplete="username" placeholder="name@' + esc(DOMAINS[0]) + '" value="' + esc(saved) + '"></label>' +
        pwField("raPw", "Password", "current-password") +
        '<label class="ra-chk"><input type="checkbox" id="raRem"' + (saved || !localStorage.getItem("rpi-ielts-rem-off") ? " checked" : "") + '> Remember me on this device</label>' +
        '<button class="btn" id="raGo" type="submit" style="width:100%">Sign in</button>' +
        '<p class="mu" style="font-size:14px;margin:10px 0 0">First time here? Use the default password from your administrator. You can change it any time.</p>' +
        '<p class="ra-links"><a href="#" id="raFirst">Change password by email</a><a href="#" id="raForgot">Forgot password?</a></p>' +
      '</form>' +
      '<form id="raSetup" hidden novalidate>' +
        '<div id="raS1"><label class="f">RPI email address<input id="raEmail2" type="email" autocomplete="username" placeholder="name@' + esc(DOMAINS[0]) + '"></label>' +
        '<button class="btn" id="raSend" type="submit" style="width:100%">Email me a code</button></div>' +
        '<div id="raS2" hidden><p style="margin:0 0 10px">We sent a code to <b id="raTo"></b>. Check your junk folder if it hasn\'t arrived.</p>' +
        '<input type="email" id="raUser2" autocomplete="username" hidden>' +
        '<label class="f">Code from the email<input id="raCode" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="6-digit code"></label>' +
        pwField("raNew", "New password (at least 8 characters)", "new-password") +
        pwField("raNew2", "Type the password again", "new-password") +
        '<label class="ra-chk"><input type="checkbox" id="raRem2"> Remember me on this device</label>' +
        '<button class="btn" id="raVerify" type="submit" style="width:100%">Save password and sign in</button>' +
        '<p class="ra-links"><a href="#" id="raResend">Send a new code</a></p></div>' +
        '<p class="ra-links"><a href="#" id="raBack">Back to sign in</a></p>' +
      '</form>' +
      '<p class="ra-err" id="raErr" role="alert">' + esc(msg || "") + '</p>' +
      '<p class="mu" style="font-size:13px;margin:6px 0 0" id="raFoot2">Only RPI staff email addresses can sign in.</p></div>';
    document.body.appendChild(d);
    var email = "", stage = "s1";
    var err = function (t) { $("raErr").textContent = t || ""; };
    var netMsg = "No internet connection. Check your connection and try again.";
    var busy = function (id, on, txt) { var b = $(id); b.disabled = on; b.textContent = txt; };
    var remember = function () { return $("raRem").checked; };
    var saveEmail = function (e) { try { if (remember()) { localStorage.setItem(EK, e); localStorage.removeItem("rpi-ielts-rem-off"); } else { localStorage.removeItem(EK); localStorage.setItem("rpi-ielts-rem-off", "1"); } } catch (x) {} };
    d.querySelectorAll(".ra-eye").forEach(function (b) {
      b.onclick = function () { var i = $(b.dataset.for), show = i.type === "password"; i.type = show ? "text" : "password"; b.setAttribute("aria-label", show ? "Hide password" : "Show password"); b.classList.toggle("on", show); };
    });
    function showSetup(forgot, e0) {
      $("raLogin").hidden = true; $("raSetup").hidden = false; $("raS1").hidden = false; $("raS2").hidden = true; stage = "s1";
      $("raTitle").textContent = forgot ? "Set a new password" : "Change your password";
      $("raLead").textContent = "We'll email a code to your RPI address to check it's you. Then enter the code and your new password.";
      $("raEmail2").value = e0 || $("raEmail").value.trim(); setTimeout(function () { $("raEmail2").focus(); }, 30);
    }
    function showLogin() {
      $("raSetup").hidden = true; $("raLogin").hidden = false; err("");
      $("raTitle").textContent = "IELTS Academic Practice"; $("raLead").textContent = "Sign in with your RPI email and password.";
      setTimeout(function () { ($("raEmail").value ? $("raPw") : $("raEmail")).focus(); }, 30);
    }
    $("raLogin").onsubmit = async function (ev) {
      ev.preventDefault();
      var e = $("raEmail").value.trim().toLowerCase(), pw = $("raPw").value;
      if (!emailOk(e)) { err("Please use your RPI email address (ending in @" + DOMAINS.join(" or @") + ")."); return; }
      if (!pw) { err("Enter your password."); $("raPw").focus(); return; }
      err(""); busy("raGo", true, "Signing in…");
      try { saveEmail(e); await T.login(e, pw, remember()); }
      catch (x) {
        if (x.code === "failed_precondition") { showSetup(false, e); err(x.message); }
        else if (x.code === "unauthenticated") err("Password sign-in isn't switched on yet: the administrator needs to deploy the latest Code.gs as a new version in Apps Script. Until then, use \u201cForgot password?\u201d to sign in with an email code.");
        else err(x.code === "unavailable" ? netMsg : (x.message || "Wrong email or password."));
      }
      busy("raGo", false, "Sign in");
    };
    var send = async function () {
      email = $("raEmail2").value.trim().toLowerCase();
      if (!emailOk(email)) { err("Please use your RPI email address (ending in @" + DOMAINS.join(" or @") + ")."); return; }
      err(""); busy("raSend", true, "Sending…");
      try {
        await T.sendCode(email);
        $("raTo").textContent = email; $("raUser2").value = email; $("raS1").hidden = true; $("raS2").hidden = false; stage = "s2"; setTimeout(function () { $("raCode").focus(); }, 30);
      } catch (x) {
        err(x.code === "unavailable" ? netMsg : x.code === "rate_limited" || x.code === "permission_denied" ? x.message : "The code couldn't be sent: " + (x.message || x.code));
      }
      busy("raSend", false, "Email me a code");
    };
    var verify = async function () {
      var code = $("raCode").value.replace(/\s+/g, ""), p1 = $("raNew").value, p2 = $("raNew2").value;
      if (!/^\d{6,10}$/.test(code)) { err("Enter the code from the email."); return; }
      if (p1.length < 8) { err("Choose a password of at least 8 characters."); $("raNew").focus(); return; }
      if (p1 !== p2) { err("The two passwords don't match."); $("raNew2").focus(); return; }
      err(""); busy("raVerify", true, "Saving…");
      try { saveEmail(email); await T.verify(email, code, p1, remember()); }
      catch (x) { err(x.code === "unavailable" ? netMsg : (x.message || "That code didn't work. Check it, or send a new one.")); }
      busy("raVerify", false, "Save password and sign in");
    };
    $("raSetup").onsubmit = function (ev) { ev.preventDefault(); stage === "s1" ? send() : verify(); };
    $("raFirst").onclick = function (e) { e.preventDefault(); err(""); showSetup(false); };
    $("raForgot").onclick = function (e) { e.preventDefault(); err(""); showSetup(true); };
    $("raBack").onclick = function (e) { e.preventDefault(); showLogin(); };
    $("raResend").onclick = function (e) { e.preventDefault(); $("raS2").hidden = true; $("raS1").hidden = false; stage = "s1"; $("raEmail2").value = email; send(); };
    $("raRem2").checked = remember();
    $("raRem2").onchange = function () { $("raRem").checked = this.checked; };
    $("raRem").onchange = function () { $("raRem2").checked = this.checked; };
    if (mode === "change" && session) {
      showSetup(false, session.email); $("raEmail2").readOnly = true;
      $("raBack").textContent = "Cancel"; $("raBack").onclick = function (e) { e.preventDefault(); d.remove(); };
      return;
    }
    setTimeout(function () { var x = saved ? $("raPw") : $("raEmail"); x && x.focus(); }, 50);
  }
  function defaultBanner() {
    var on = false; try { on = !!(session && localStorage.getItem("rpi-ielts-dp-" + session.uid)); } catch (e) {}
    var b = $("raDp");
    if (!on) { if (b) b.remove(); return; }
    if (b || sessionStorage.getItem("rpi-ielts-dp-hide")) return;
    b = document.createElement("div"); b.id = "raDp"; b.setAttribute("role", "status");
    b.innerHTML = '<span>You\u2019re using the default password. Change it so only you can open your results.</span><button type="button" class="ra-dpb" id="raDpGo">Change password</button><button type="button" class="ra-dpx" id="raDpX" aria-label="Hide this message">\u00d7</button>';
    var bar = document.querySelector(".appbar") || document.querySelector("header"); (bar && bar.parentNode ? bar.parentNode.insertBefore(b, bar.nextSibling) : document.body.prepend(b));
    $("raDpGo").onclick = function () { signInScreen("", "change"); };
    $("raDpX").onclick = function () { try { sessionStorage.setItem("rpi-ielts-dp-hide", "1"); } catch (e) {} b.remove(); };
  }
  var whenDom = function (fn) { document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn) : fn(); };

  async function onSession(s, signedOut) {
    if (!s) {
      if (signedOut && session) { session = null; location.reload(); return; }
      if (!session) whenDom(function () { if (!session) signInScreen(); });
      return;
    }
    if (!emailOk(s.email)) { try { await T.signOut(); } catch (e) {} whenDom(function () { signInScreen("Only RPI email addresses can use this platform."); }); return; }
    var first = !session; session = s; lastUid = s.uid;
    if (!first) { var ov = $("rpiAuth"); if (ov) { ov.remove(); toastMsg("Password changed."); } defaultBanner(); return; }
    if (window.__rpiStarted) { var a0 = $("rpiAuth"); if (a0) a0.remove(); syncState(); flush(); return; }
    window.__rpiStarted = true;
    var a = $("rpiAuth"); if (a) a.remove();
    whenDom(function () { accountButton(); });   // show the account icon straight away; name and photo fill in below
    var ph = T.get("results/" + s.uid + "/photo").then(function (r) { photo = r && r.data && okImg(r.data.img) ? r.data.img : ""; }, function () {});
    try { var m = await T.me(s); isAdmin = !!m.admin; profileName = m.name || s.email.split("@")[0]; await ph; }
    catch (e) { isAdmin = false; profileName = s.email.split("@")[0]; if (e.code === "unauthenticated") { session = null; window.__rpiStarted = false; whenDom(function () { signInScreen("Please sign in again."); }); return; } }
    T.touch();
    footerInfo(); paintAccount();
    readyResolve();
    flush();
  }
  T.init(onSession);

  function footerInfo() {
    whenDom(function () {
      var f = document.querySelector("footer div"); if (!f || $("raFoot")) return;
      var s = document.createElement("span"); s.id = "raFoot"; s.style.marginLeft = "auto";
      s.innerHTML = '<span id="raSync" class="ra-sync">All changes saved</span> · Signed in as ' + esc(session.email) + ' · <a href="#" id="raOut">Sign out</a>';
      f.appendChild(s);
      $("raOut").onclick = function (e) { e.preventDefault(); doSignOut(); };
      accountButton();
      syncState();
    });
  }

  var ICON_USER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3.2"/><path d="M5.8 18.6c1.4-2.3 3.6-3.5 6.2-3.5s4.8 1.2 6.2 3.5"/></svg>';
  var ICON_OUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4"/></svg>';
  async function doSignOut() {
    if (queue().filter(function (x) { return x.uid === uidNow(); }).length && !confirm("Some results are still waiting to be saved. They will be kept on this device and saved next time you sign in here. Sign out anyway?")) return;
    await T.signOut();
  }
  function displayName() {
    try { var n = window.__rpiName && window.__rpiName(); if (n) return String(n); } catch (e) {}
    return profileName || (session ? session.email.split("@")[0] : "");
  }
  function initials(n) { var w = String(n || "").replace(/[^\p{L}\s'-]/gu, " ").trim().split(/\s+/).filter(Boolean); return ((w[0] || "?")[0] + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase(); }
  function avatarHTML(cls) { return photo ? '<img class="' + cls + '" src="' + esc(photo) + '" alt="">' : '<span class="' + cls + ' ra-ini" aria-hidden="true">' + esc(initials(displayName())) + '</span>'; }
  var paintedKey = "";
  setInterval(function () { if (session && $("raAcct") && paintedKey !== displayName() + "|" + photo.length + "|" + isAdmin) paintAccount(); }, 1500);
  function paintAccount() {
    if (!$("raAcct") || !session) return;
    var n = displayName(); paintedKey = n + "|" + photo.length + "|" + isAdmin;
    $("raAB").innerHTML = avatarHTML("ra-av") + '<span class="ra-lb">' + esc(n) + '</span><svg class="ra-cv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    $("raAB").setAttribute("aria-label", "Account: " + n);
    $("raMAv").innerHTML = avatarHTML("ra-av lg");
    $("raMName").textContent = n; $("raMAdm").hidden = !isAdmin;
    $("raPhRm").hidden = !photo; $("raPhGo").textContent = photo ? "Change photo" : "Add photo";
  }
  function shrink(file) {
    return new Promise(function (res, rej) {
      if (!file || !/^image\//.test(file.type)) return rej(new Error("Choose a picture file (JPG or PNG)."));
      if (file.size > 15e6) return rej(new Error("That picture is too large. Choose one under 15 MB."));
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var S = 192, c = document.createElement("canvas"); c.width = c.height = S;
        var k = Math.min(im.naturalWidth, im.naturalHeight), x = (im.naturalWidth - k) / 2, y = (im.naturalHeight - k) / 2, g = c.getContext("2d");
        g.fillStyle = "#fff"; g.fillRect(0, 0, S, S); g.drawImage(im, x, y, k, k, 0, 0, S, S); URL.revokeObjectURL(url);
        var q = 0.85, out = c.toDataURL("image/jpeg", q); while (out.length > 40000 && q > 0.4) { q -= 0.15; out = c.toDataURL("image/jpeg", q); }
        res(out);
      };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error("That file couldn't be opened as a picture.")); };
      im.src = url;
    });
  }
  async function savePhoto(img) {
    var path = "results/" + session.uid + "/photo", data = { img: img, ts: Date.now() };
    try { await T.put(path, data, null); } catch (e) { if (e.code === "unavailable" || e.code === "unauthenticated") enqueue(path, data); else throw e; }
    photo = img; paintAccount();
  }
  function accountButton() {
    var bar = document.querySelector(".bar-in"); if (!bar || $("raAcct")) return;
    var w = document.createElement("div"); w.id = "raAcct";
    w.innerHTML = '<button type="button" class="ra-ab" id="raAB" aria-haspopup="true" aria-expanded="false"></button>' +
      '<div class="ra-menu" id="raMenu" hidden><div class="ra-mh"><span id="raMAv"></span><div><b id="raMName"></b><div class="em">' + esc(session.email) + '</div><span class="ra-adm" id="raMAdm" hidden>Admin</span></div></div>' +
      '<div class="ra-ph"><button type="button" class="ra-sb" id="raPhGo">Add photo</button><button type="button" class="ra-sb" id="raPhRm" hidden>Remove photo</button><input type="file" id="raPhIn" accept="image/*" hidden></div>' +
      '<p class="ra-err" id="raPhErr" role="alert" style="margin:6px 0 0"></p>' +
      '<button type="button" class="ra-sb" id="raPwCh" style="width:100%;margin-top:10px">Change password</button><span id="raSync2" class="ra-sync" style="display:block;margin-top:10px"></span><button type="button" class="ra-mi" id="raMOut">' + ICON_OUT + 'Sign out</button></div>';
    bar.appendChild(w);
    var who = $("who"); if (who) { who.hidden = true; who.style.display = "none"; new MutationObserver(function () { paintAccount(); }).observe(who, { childList: true, subtree: true, characterData: true }); }
    var btn = $("raAB"), menu = $("raMenu");
    var close = function () { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); };
    btn.onclick = function (e) {
      e.stopPropagation(); var open = menu.hidden; menu.hidden = !open; btn.setAttribute("aria-expanded", String(open));
      if (open) { paintAccount(); $("raPhErr").textContent = ""; $("raSync2").textContent = lastState || "All changes saved"; $("raSync2").className = $("raSync") ? $("raSync").className : "ra-sync"; $("raMOut").focus(); }
    };
    document.addEventListener("click", function (e) { if (!w.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { close(); btn.focus(); } });
    $("raMOut").onclick = function () { close(); doSignOut(); };
    $("raPwCh").onclick = function () { close(); signInScreen("", "change"); };
    $("raPhGo").onclick = function () { $("raPhIn").click(); };
    $("raPhIn").onchange = async function () {
      var f = this.files && this.files[0]; this.value = ""; if (!f) return;
      $("raPhErr").textContent = ""; $("raPhGo").disabled = true; $("raPhGo").textContent = "Saving…";
      try { await savePhoto(await shrink(f)); toastMsg("Photo saved."); }
      catch (e) { $("raPhErr").textContent = e.message || "The photo couldn't be saved."; }
      $("raPhGo").disabled = false; paintAccount();
    };
    $("raPhRm").onclick = async function () {
      try { await savePhoto(""); toastMsg("Photo removed."); } catch (e) { $("raPhErr").textContent = "The photo couldn't be removed."; }
    };
    paintAccount();
    defaultBanner();
  }

  /* ---------------- offline save queue ---------------- */
  function queue() { try { return JSON.parse(localStorage.getItem(QKEY) || "[]"); } catch (e) { return []; } }
  function setQueue(q) { try { localStorage.setItem(QKEY, JSON.stringify(q)); } catch (e) {} syncState(); }
  function enqueue(path, data) {
    var q = queue().filter(function (x) { return !(x.path === path && x.uid === uidNow()); });
    q.push({ path: path, data: data, ts: Date.now(), uid: uidNow() });
    setQueue(q);
    if (!enqueue.told) { enqueue.told = true; toastMsg("Your results are kept on this device and will be saved automatically as soon as the connection to the server is back."); }
  }
  function syncState(st) {
    var n = queue().filter(function (x) { return x.uid === uidNow(); }).length, el = $("raSync");
    var s = st || (n ? (navigator.onLine === false ? "Offline: " + n + " change" + (n > 1 ? "s" : "") + " waiting to be saved" : "Saving " + n + " change" + (n > 1 ? "s" : "") + "…") : "All changes saved");
    lastState = s; if (el) { el.textContent = s; el.className = "ra-sync" + (n ? " wait" : ""); }
  }
  async function flush() {
    if (flushing || !session) return; flushing = true;
    try {
      var q = queue();
      for (var i = 0; i < q.length; i++) {
        var it = q[i]; if (it.uid !== session.uid) continue;
        var done = false;
        for (var attempt = 0; attempt < 4 && !done; attempt++) {
          var cur;
          try { cur = await T.get(it.path); }
          catch (ce) { if (RETRY[ce.code]) { if (ce.code === "unauthenticated") reauth(); return; } done = true; break; }
          var data = it.data;
          if (cur && /^results\/[^/]+$/.test(it.path) && typeof window.__rpiMerge === "function") data = window.__rpiMerge(cur.data, it.data);
          try { var v = await T.put(it.path, data, cur ? cur.version : 0); ver[it.path] = v; cache[it.path] = { version: v, data: data }; done = true; }
          catch (fe) {
            if (RETRY[fe.code]) { if (fe.code === "unauthenticated") reauth(); return; }
            if (fe.code !== "aborted") { done = true; console.warn("A save was refused by the server and not kept:", it.path, fe.code); }
          }
        }
        if (done) setQueue(queue().filter(function (x) { return !(x.path === it.path && x.ts === it.ts); }));
      }
    } finally { flushing = false; syncState(); }
  }
  window.addEventListener("online", function () { syncState(); flush(); });
  window.addEventListener("offline", function () { syncState(); });
  setInterval(function () { if (queue().length) flush(); }, 20000);

  // The sign-in expired (e.g. a device left closed for weeks): try to renew it; otherwise ask to sign in again.
  // Waiting saves are kept on the device and sent after signing in.
  var reauthing = false;
  async function reauth() {
    if (reauthing) return; reauthing = true;
    try {
      var s = await T.refresh();
      if (s) { setTimeout(flush, 500); return; }
      session = null;
      whenDom(function () { signInScreen("Your sign-in has expired. Please sign in again; your unsaved results are kept on this device."); });
    } catch (e) { /* offline: try again later */ } finally { reauthing = false; }
  }

  /* ---------------- database ---------------- */
  async function put(path, data) {
    await ready;
    var exp = path in ver ? ver[path] : null;
    try { var v = await T.put(path, data, exp); ver[path] = v; cache[path] = { version: v, data: JSON.parse(JSON.stringify(data)) }; syncState(); }
    catch (m) {
      if (RETRY[m.code]) { enqueue(path, data); if (m.code === "unauthenticated") reauth(); return; }
      if (m.code === "aborted") { delete ver[path]; delete cache[path]; }
      throw m;
    }
  }
  var db = {
    doc: function (path) {
      return {
        id: path.split("/").pop(),
        get: async function () {
          await ready;
          if (cache[path]) {
            try { var v = await T.version(path); if (v != null && Number(v) === Number(cache[path].version)) { ver[path] = cache[path].version; return snap(path, cache[path]); } } catch (e) {}
          }
          var r = await T.get(path);
          ver[path] = r ? r.version : 0;
          if (r) cache[path] = { version: r.version, data: r.data }; else delete cache[path];
          return snap(path, r);
        },
        set: function (data) { return put(path, JSON.parse(JSON.stringify(data))); },
        update: async function (fields) {
          var s = await this.get();
          if (!s.exists) throw { code: "not_found", message: "No such record" };
          return put(path, Object.assign(s.data() || {}, JSON.parse(JSON.stringify(fields))));
        },
        delete: async function () { await ready; await T.del(path); delete ver[path]; delete cache[path]; }
      };
    },
    collection: function (path) {
      return {
        get: async function () {
          await ready;
          var rows = await T.list(path) || [];
          var docs = rows.map(function (x) { ver[x.path] = x.version; cache[x.path] = { version: x.version, data: x.data }; return snap(x.path, x); });
          return { docs: docs, size: docs.length, empty: !docs.length };
        }
      };
    }
  };

  /* ---------------- signed-in user ---------------- */
  var user = {
    me: async function () { await ready; return { id: session.uid, name: profileName, email: session.email, avatarUrl: photo, isOwner: isAdmin, canEdit: isAdmin }; },
    id: async function () { await ready; return session.uid; },
    isOwner: async function () { await ready; return isAdmin; },
    canEdit: async function () { await ready; return isAdmin; },
    profiles: async function (ids) { await ready; ids = (ids || []).filter(Boolean); return ids.length ? (await T.profiles(ids)) || {} : {}; }
  };

  /* ---------------- AI grading ---------------- */
  var sample = {
    json: async function (prompt, opts) {
      await ready;
      try { return await T.grade(prompt, opts && opts.modelTier); }
      catch (e) { if (e.code === "rate_limited") toastMsg(e.message); throw e; }
    }
  };

  /* ---------------- voice input (Chrome and Edge) ---------------- */
  /* Voice answers: the browser's own speech recognition (Chrome, Edge, Safari). No account of any kind is needed.
     Chrome stops listening after a pause, so while the person hasn't pressed Stop it quietly starts again. */
  function makeDictation() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;
    var rec = null, L = { f: [], p: [], s: [] }, want = false, live = false, fails = 0;
    var emit = function (k, v) { L[k].forEach(function (fn) { try { fn(v); } catch (e) {} }); };
    var MSG = {
      "not-allowed": "Microphone access was blocked. Click the microphone icon in the address bar, choose Allow, then try again.",
      "service-not-allowed": "This browser blocked speech recognition. Use Google Chrome or Microsoft Edge, or type your answer.",
      "audio-capture": "No microphone was found. Plug one in or check your sound settings, then try again.",
      "network": "Voice recognition needs an internet connection. Check your connection and try again, or type your answer."
    };
    function begin(first, res, rej) {
      rec = new SR(); rec.lang = C.speechLang || "en-GB"; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
      rec.onstart = function () { fails = 0; if (!live) { live = true; emit("s", { state: "listening" }); } if (res) { res(); res = null; } };
      rec.onresult = function (ev) {
        var interim = "";
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          var t = ev.results[i][0].transcript;
          if (ev.results[i].isFinal) { if (t.trim()) emit("f", { text: t.trim() }); } else interim += t;
        }
        emit("p", { text: interim });
      };
      rec.onerror = function (ev) {
        if (ev.error === "no-speech" || ev.error === "aborted") return;   // a pause: onend restarts
        want = false;
        var m = MSG[ev.error] || "Voice recording stopped (" + ev.error + "). Try again, or type your answer.";
        if (rej && !live) { rej({ code: ev.error === "not-allowed" || ev.error === "service-not-allowed" ? "not_granted" : "unavailable", message: m }); rej = null; }
        toastMsg(m);
      };
      rec.onend = function () {
        if (want && fails < 5) { fails++; setTimeout(function () { if (want) try { begin(false); } catch (e) { stopNow(); } }, 250); return; }
        stopNow();
      };
      rec.start();
    }
    function stopNow() { want = false; if (live) { live = false; emit("p", { text: "" }); emit("s", { state: "idle", reason: "stopped" }); } }
    return {
      start: function () {
        return new Promise(function (res, rej) {
          if (want) return res();
          want = true;
          try { begin(true, res, rej); } catch (e) { want = false; rej({ code: "unavailable", message: String(e) }); }
        });
      },
      stop: async function () { want = false; if (rec) try { rec.stop(); } catch (e) {} setTimeout(stopNow, 1200); },
      onFinal: function (fn) { L.f.push(fn); }, onPartial: function (fn) { L.p.push(fn); }, onState: function (fn) { L.s.push(fn); }
    };
  }

  /* ---------------- downloads ---------------- */
  var downloads = {
    save: async function (o) {
      var blob = o.data instanceof Blob ? o.data : new Blob([o.data], { type: /\.csv$/i.test(o.filename) ? "text/csv;charset=utf-8" : "application/octet-stream" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = o.filename || "download";
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }
  };

  var services = { db: db, user: user, sample: sample, dictation: makeDictation(), downloads: downloads };
  window.claude = { use: async function (name) { if (name === "db" || name === "user") await ready; return services[name] || null; } };
  window.RPI_BACKEND = { mode: MODE, client: T.client, flush: flush, queue: queue, state: function () { return lastState; } };
})();
