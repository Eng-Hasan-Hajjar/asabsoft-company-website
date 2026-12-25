/* ASAB SOFT live corporate assistant widget — same-origin session/CSRF, consent-gated leads, XSS-safe DOM rendering */
(function () {
  "use strict";
  var BASE = "/corporate-api";
  var SS_KEY = "asab-corp-chat-v1";
  var csrfToken = null;
  var inFlight = false;
  var sessionPromise = null;
  var history = [];
  var openState = false;
  var lastFocus = null;

  try { history = JSON.parse(sessionStorage.getItem(SS_KEY) || "[]").slice(-24); } catch (e) { history = []; }

  function lang() {
    var l = document.documentElement.lang || localStorage.getItem("asab-lang") || "ar";
    return l === "en" ? "en" : "ar";
  }
  function isAr() { return lang() === "ar"; }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined && txt !== null) n.textContent = String(txt);
    return n;
  }
  function saveHistory() {
    try { sessionStorage.setItem(SS_KEY, JSON.stringify(history.slice(-24))); } catch (e) {}
  }
  function uuid() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    var a = new Uint8Array(16); window.crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("").slice(0, 32) + "-id";
  }
  function safeUrl(u) {
    if (typeof u !== "string" || !u || u.length > 500) return null;
    try {
      var p = new URL(u, window.location.origin);
      if (u.charAt(0) === '/' && u.charAt(1) !== '/') return p.pathname;
      if (p.protocol === "https:" && ["asabsoft.ai", "www.asabsoft.ai", "asabsoft.com", "www.asabsoft.com"].indexOf(p.hostname) !== -1) return p.href;
      return null;
    } catch (e) { return null; }
  }

  var L = {
    launcher: ["محادثة حية مع المساعد", "Live AI assistant"],
    title: ["مساعد عصب سوفت الحي", "ASAB SOFT Live Assistant"],
    sub: ["متصل بخادم الشركة الآمن", "Connected to ASAB SOFT's secure server"],
    privacy: ["تُعالج رسائلك عبر خادم عصب سوفت الآمن. لا تُحفظ بياناتك كطلب مبيعات إلا بموافقتك الصريحة. لا ترسل كلمات مرور أو أرقام هوية.", "Your messages go through ASAB SOFT's secure server. Lead details are saved only with your explicit consent. Never share passwords or ID numbers."],
    input: ["اكتب سؤالك أو متطلبات مشروعك…", "Type your question or project needs…"],
    send: ["إرسال", "Send"],
    close: ["إغلاق المحادثة", "Close chat"],
    open: ["فتح نافذة المساعد الحي", "Open live assistant"],
    consentBtn: ["أوافق وحفظ وإرسال الطلب", "I consent — save & submit"],
    consentNote: ["بالضغط على الموافقة أنت تسمح بحفظ الملخص أعلاه ومشاركته مع فريق عصب سوفت للمتابعة. لن يُرسل شيء تلقائياً إلى طرف ثالث.", "Clicking consent lets ASAB SOFT staff save and review the summary above. Nothing is sent automatically to third parties."],
    typing: ["يكتب الآن…", "Typing…"],
    retry: ["إعادة المحاولة", "Retry"],
    errGeneric: ["تعذّر الاتصال بالخادم الآن — لم تُحفظ هذه الرسالة. حاول مجدداً أو أعد المحاولة.", "Could not reach the server — this message was not saved. Please try again."],
    errRate: ["وصلت رسائل كثيرة خلال وقت قصير — انتظر دقيقة ثم أعد المحاولة.", "Too many messages in a short time — please wait a minute and retry."],
    contactBtn: ["+ إرسال متطلبات وبيانات تواصل بموافقتي", "+ Send requirements & contact with consent"],
    fName: ["الاسم (اختياري)", "Name (optional)"],
    fContact: ["رقم الجوال أو البريد الإلكتروني (اختياري)", "Phone or email (optional)"],
    fReq: ["ملخص متطلباتك *", "Requirement summary *"],
    fCheck: ["أوافق صراحةً على حفظ هذه البيانات ومشاركتها مع فريق عصب سوفت للتواصل معي بشأن طلبي.", "I explicitly consent to saving these details and sharing them with the ASAB SOFT team to contact me."],
    fSubmit: ["إرسال بموافقتي", "Submit with my consent"],
    fNeedConsent: ["يرجى تحديد مربع الموافقة الصريحة أولاً.", "Please check the consent box first."],
    consentUserMsg: ["أوافق على حفظ وإرسال بياناتي", "I agree to save and send my details"]
  };
  function t(key) { return isAr() ? L[key][0] : L[key][1]; }

  var ui = {};

  function build() {
    var launch = el("button", "aw-launcher", "");
    launch.type = "button";
    launch.id = "awLaunch";
    var dot = el("span", "aw-dot"); dot.setAttribute("aria-hidden", "true");
    var ltxt = el("span", "", t("launcher"));
    launch.appendChild(dot); launch.appendChild(ltxt);

    var panel = el("section", "aw-panel aw-hidden");
    panel.id = "awPanel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-labelledby", "awTitle");

    var head = el("div", "aw-head");
    var titleWrap = el("div", "aw-head-title");
    titleWrap.appendChild(dot.cloneNode(true));
    var tt = el("div", "aw-title-txt");
    var tb = el("b", "", t("title")); tb.id = "awTitle";
    var ts = el("small", "", t("sub"));
    tt.appendChild(tb); tt.appendChild(ts); titleWrap.appendChild(tt);
    var actions = el("div", "aw-head-actions");
    var langBtn = el("button", "aw-head-btn", isAr() ? "EN" : "عربي"); langBtn.type = "button";
    var closeBtn = el("button", "aw-head-btn aw-close", "×"); closeBtn.type = "button"; closeBtn.setAttribute("aria-label", t("close"));
    actions.appendChild(langBtn); actions.appendChild(closeBtn);
    head.appendChild(titleWrap); head.appendChild(actions);

    var body = el("div", "aw-body"); body.setAttribute("aria-live", "polite");
    var privacy = el("div", "aw-privacy", t("privacy"));
    body.appendChild(privacy);

    var chipsWrap = el("div", "aw-chips");
    var formWrap = el("div", "aw-form-wrap aw-hidden");
    var form = el("form", "aw-form");
    var fName = el("input"); fName.type = "text"; fName.maxLength = 80; fName.placeholder = t("fName");
    var fContact = el("input"); fContact.type = "text"; fContact.maxLength = 80; fContact.placeholder = t("fContact");
    var fReq = el("textarea"); fReq.rows = 3; fReq.maxLength = 500; fReq.placeholder = t("fReq"); fReq.required = true;
    var checkLabel = el("label", "aw-check");
    var fCheck = el("input"); fCheck.type = "checkbox";
    var fCheckTxt = el("span", "", t("fCheck"));
    checkLabel.appendChild(fCheck); checkLabel.appendChild(fCheckTxt);
    var fErr = el("div", "aw-msg err aw-hidden"); fErr.setAttribute("role", "alert");
    var fSubmit = el("button", "aw-btn", t("fSubmit")); fSubmit.type = "submit";
    form.appendChild(fName); form.appendChild(fContact); form.appendChild(fReq); form.appendChild(checkLabel); form.appendChild(fErr); form.appendChild(fSubmit);
    formWrap.appendChild(form);

    var foot = el("div", "aw-foot");
    var bar = el("div", "aw-bar");
    var cBtn = el("button", "aw-btn secondary small", t("contactBtn")); cBtn.type = "button";
    bar.appendChild(cBtn);
    var inputRow = el("form", "aw-input-row");
    var input = el("textarea", "aw-input"); input.rows = 1; input.maxLength = 1000; input.placeholder = t("input"); input.setAttribute("aria-label", t("input"));
    var sendBtn = el("button", "aw-btn aw-send", t("send")); sendBtn.type = "submit";
    inputRow.appendChild(input); inputRow.appendChild(sendBtn);
    foot.appendChild(bar); foot.appendChild(inputRow);

    panel.appendChild(head); panel.appendChild(body); panel.appendChild(chipsWrap); panel.appendChild(formWrap); panel.appendChild(foot);
    document.body.appendChild(launch); document.body.appendChild(panel);

    ui = { launch: launch, ltxt: ltxt, panel: panel, tb: tb, ts: ts, privacy: privacy, body: body, chips: chipsWrap,
           formWrap: formWrap, fName: fName, fContact: fContact, fReq: fReq, fCheck: fCheck, fCheckTxt: fCheckTxt, fSubmit: fSubmit, fErr: fErr,
           cBtn: cBtn, input: input, sendBtn: sendBtn, closeBtn: closeBtn, langBtn: langBtn };

    launch.addEventListener("click", function () { openChat(); });
    closeBtn.addEventListener("click", function () { closeChat(); });
    langBtn.addEventListener("click", function () {
      var siteBtn = document.querySelector(".js-lang-toggle");
      if (siteBtn) { siteBtn.click(); setTimeout(applyLabels, 30); }
      else {
        var next = isAr() ? "en" : "ar";
        localStorage.setItem("asab-lang", next); document.documentElement.lang = next;
        document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
        applyLabels();
      }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && openState) closeChat(); });

    inputRow.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!v || inFlight) return;
      input.value = "";
      sendMessage(v, false);
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); inputRow.requestSubmit ? inputRow.requestSubmit() : sendBtn.click(); }
    });
    cBtn.addEventListener("click", function () {
      formWrap.classList.toggle("aw-hidden");
      if (!formWrap.classList.contains("aw-hidden")) fReq.focus();
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var req = fReq.value.trim();
      if (!req) return;
      if (!fCheck.checked) { fErr.textContent = t("fNeedConsent"); fErr.classList.remove("aw-hidden"); fCheck.focus(); return; }
      fErr.classList.add("aw-hidden");
      var nm = fName.value.trim(), ct = fContact.value.trim();
      var txt = (isAr() ? "الاسم: " : "Name: ") + (nm || (isAr() ? "غير محدد" : "Not provided")) + "\n" +
                (isAr() ? "وسيلة التواصل: " : "Contact: ") + (ct || (isAr() ? "عبر قناة المحادثة" : "Via chat channel")) + "\n" +
                (isAr() ? "المتطلبات: " : "Requirement: ") + req;
      fName.value = ""; fContact.value = ""; fReq.value = ""; fCheck.checked = false;
      formWrap.classList.add("aw-hidden");
      sendMessage(txt, true);
    });

    if (window.MutationObserver) {
      new MutationObserver(function () { applyLabels(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir"] });
    }
    renderSaved();
    renderChips();
    applyLabels();
  }

  function chipsList() {
    return isAr()
      ? ["ما الحلول المتوفرة لملفات Excel؟", "هل يمكنكم ربط Odoo مع أنظمتنا؟", "أريد عرض سعر لمشروع", "التحدث مع موظف من الفريق"]
      : ["What can you do with Excel files?", "Can you integrate with Odoo?", "Request a quote for a project", "Speak with a team member"];
  }
  function renderChips() {
    if (!ui.chips) return;
    ui.chips.innerHTML = "";
    chipsList().forEach(function (c) {
      var b = el("button", "aw-chip", c); b.type = "button";
      b.addEventListener("click", function () { if (!inFlight) sendMessage(c, false); });
      ui.chips.appendChild(b);
    });
  }

  function applyLabels() {
    if (!ui.launch) return;
    ui.ltxt.textContent = t("launcher"); ui.launch.setAttribute("aria-label", t("open"));
    ui.tb.textContent = t("title"); ui.ts.textContent = t("sub"); ui.privacy.textContent = t("privacy");
    ui.closeBtn.setAttribute("aria-label", t("close")); ui.langBtn.textContent = isAr() ? "EN" : "عربي";
    ui.input.placeholder = t("input"); ui.input.setAttribute("aria-label", t("input")); ui.sendBtn.textContent = t("send");
    ui.cBtn.textContent = t("contactBtn"); ui.fSubmit.textContent = t("fSubmit"); ui.fCheckTxt.textContent = t("fCheck");
    ui.fName.placeholder = t("fName"); ui.fContact.placeholder = t("fContact"); ui.fReq.placeholder = t("fReq");
    renderChips();
  }

  function pushItem(item, save) {
    history.push(item);
    if (history.length > 40) history = history.slice(-40);
    if (save !== false) saveHistory();
    appendDom(item);
  }

  function appendDom(item) {
    if (!ui.body) return;
    var div = el("div", "aw-msg " + (item.who === "user" ? "user" : (item.who === "err" ? "err" : "bot")));
    div.textContent = item.text;
    if (item.sources && item.sources.length) {
      var sw = el("div", "aw-sources");
      item.sources.slice(0, 4).forEach(function (s) {
        var u = safeUrl(s && s.url);
        if (!u) return;
        var a = el("a", "", s.title || u); a.href = u; a.target = "_blank"; a.rel = "noopener noreferrer";
        sw.appendChild(a);
      });
      if (sw.childNodes.length) div.appendChild(sw);
    }
    ui.body.appendChild(div);
    if (item.needsConsent) ui.body.appendChild(buildConsentCard());
    ui.body.scrollTop = ui.body.scrollHeight;
  }

  function buildConsentCard() {
    var box = el("div", "aw-consent");
    var p = el("p", "", t("consentNote"));
    var b = el("button", "aw-btn", t("consentBtn")); b.type = "button";
    b.addEventListener("click", function () {
      b.disabled = true;
      sendMessage(t("consentUserMsg"), true);
    });
    box.appendChild(p); box.appendChild(b);
    return box;
  }

  function renderSaved() {
    if (!ui.body) return;
    history.forEach(function (it) { appendDom(it); });
  }

  function setTyping(on) {
    if (!ui.body) return;
    if (on) {
      if (document.getElementById("awTyping")) return;
      var d = el("div", "aw-typing"); d.id = "awTyping"; d.setAttribute("aria-label", t("typing"));
      d.appendChild(el("span")); d.appendChild(el("span")); d.appendChild(el("span"));
      ui.body.appendChild(d); ui.body.scrollTop = ui.body.scrollHeight;
    } else {
      var tEl = document.getElementById("awTyping"); if (tEl) tEl.remove();
    }
  }

  function fetchJson(url, opts, timeoutMs) {
    opts = opts || {};
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, timeoutMs || 20000);
    opts.signal = ctrl.signal;
    opts.credentials = "same-origin";
    return fetch(url, opts).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (d) { return { status: r.status, data: d }; });
    }).finally(function () { clearTimeout(timer); });
  }

  function ensureSession(force) {
    if (csrfToken && !force) return Promise.resolve(csrfToken);
    if (sessionPromise && !force) return sessionPromise;
    sessionPromise = fetchJson(BASE + "/api/session", { method: "GET", headers: { "Accept": "application/json" } }, 15000).then(function (res) {
      if (res.status !== 200 || !res.data || typeof res.data.csrf !== "string") throw new Error("session_" + res.status);
      csrfToken = res.data.csrf;
      sessionPromise = null;
      return csrfToken;
    }).catch(function (e) { sessionPromise = null; throw e; });
    return sessionPromise;
  }

  function postChat(payload, attempt) {
    attempt = attempt || 0;
    return ensureSession(attempt > 0).then(function (tok) {
      return fetchJson(BASE + "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": tok, "Accept": "application/json" },
        body: JSON.stringify(payload)
      }, 35000);
    }).then(function (res) {
      if (res.status === 403 && attempt === 0) { csrfToken = null; return postChat(payload, attempt + 1); }
      return res;
    });
  }

  function sendMessage(text, consent, reuseMid) {
    if (inFlight) return Promise.resolve("");
    var mid = reuseMid || ("m-" + uuid().replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32));
    var payload = { message: String(text).slice(0, 1000), message_id: mid, mode: "fast", consent: !!consent };
    inFlight = true; ui.sendBtn.disabled = true;
    pushItem({ who: "user", text: payload.message });
    setTyping(true);

    var p = postChat(payload).then(function (res) {
      setTyping(false);
      if (res.status === 429) throw { rate: true, mid: mid, consent: consent, text: text };
      if (res.status !== 200 || !res.data || typeof res.data.reply !== "string" || !res.data.reply.trim()) throw { mid: mid, consent: consent, text: text };
      var item = { who: "bot", text: res.data.reply.trim().slice(0, 4000), sources: Array.isArray(res.data.sources) ? res.data.sources : [], needsConsent: res.data.needs_consent === true };
      pushItem(item);
      return item.text;
    }).catch(function (err) {
      setTyping(false);
      var msg = (err && err.rate) ? t("errRate") : t("errGeneric");
      var div = el("div", "aw-msg err");
      div.textContent = msg + " ";
      var rb = el("button", "aw-btn small secondary", t("retry")); rb.type = "button";
      rb.addEventListener("click", function () { div.remove(); sendMessage(text, consent, (err && err.mid) || mid); });
      div.appendChild(rb);
      ui.body.appendChild(div);
      ui.body.scrollTop = ui.body.scrollHeight;
      return "";
    }).finally(function () {
      inFlight = false;
      if (ui.sendBtn) { ui.sendBtn.disabled = false; ui.input.focus(); }
    });
    return p;
  }

  function openChat() {
    openState = true; lastFocus = document.activeElement;
    ui.panel.classList.remove("aw-hidden"); ui.launch.classList.add("aw-hidden");
    ui.body.scrollTop = ui.body.scrollHeight;
    setTimeout(function () { ui.input.focus(); }, 30);
  }
  function closeChat() {
    openState = false;
    ui.panel.classList.add("aw-hidden"); ui.launch.classList.remove("aw-hidden");
    if (lastFocus && lastFocus.focus) lastFocus.focus(); else ui.launch.focus();
  }

  window.ASABAgentChat = {
    ask: function (q) { openChat(); return sendMessage(String(q || "").slice(0, 500), false); },
    open: openChat
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
