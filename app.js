/* app.js — Hóa 8 HK2 quiz: home/exam/result + glossary tooltips. */
(function () {
  "use strict";

  var state = {
    examId: null, exam: null, answers: [], locked: [],
    startTs: 0, elapsedMs: 0, timerId: null, finished: false
  };

  function $(s, r)  { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad2(n)  { return n < 10 ? "0" + n : "" + n; }
  function fmtTime(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    return pad2(Math.floor(s / 60)) + ":" + pad2(s % 60);
  }
  function showScreen(id) {
    $$(".screen").forEach(function (el) { el.classList.remove("active"); });
    $("#" + id).classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ----- Term matcher / glossary ----- */
  var TERM_REGEX = null;
  var TERM_MAP   = null;

  function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function buildTermMatcher() {
    if (!window.GLOSSARY || !window.GLOSSARY.length) return;
    // Deduplicate by Vietnamese key (keep first occurrence — preserves intent)
    var seen = {};
    var unique = [];
    window.GLOSSARY.forEach(function (e) {
      var k = e[0].toLowerCase();
      if (!seen[k]) { seen[k] = true; unique.push(e); }
    });
    var entries = unique.sort(function (a, b) { return b[0].length - a[0].length; });
    TERM_MAP = {};
    var parts = [];
    entries.forEach(function (e) {
      var vi = e[0];
      TERM_MAP[vi.toLowerCase()] = { en: e[1], type: e[2] || "term" };
      parts.push(escapeRegex(vi));
    });
    var pattern;
    try {
      pattern = "(?<![\\p{L}\\p{N}])(" + parts.join("|") + ")(?![\\p{L}\\p{N}])";
      TERM_REGEX = new RegExp(pattern, "giu");
    } catch (e) {
      pattern = "(^|[^\\w])(" + parts.join("|") + ")(?![\\w])";
      TERM_REGEX = new RegExp(pattern, "gi");
    }
  }

  function wrapTerms(text) {
    if (!text) return "";
    if (!TERM_REGEX) return escapeHtml(text);
    TERM_REGEX.lastIndex = 0;
    var out = "", lastIdx = 0, m;
    while ((m = TERM_REGEX.exec(text)) !== null) {
      var matched = m[1] !== undefined && TERM_MAP[m[1].toLowerCase()] ? m[1]
                  : (m[2] !== undefined ? m[2] : m[0]);
      var prefix = m[1] && !TERM_MAP[m[1].toLowerCase()] ? m[1] : "";
      var matchStart = m.index + (prefix ? prefix.length : 0);
      var entry = TERM_MAP[matched.toLowerCase()];
      if (!entry) continue;
      out += escapeHtml(text.slice(lastIdx, matchStart));
      if (prefix) out += escapeHtml(prefix);
      var cls = "term" + (entry.type === "common" ? " term-common" : "");
      out += '<span class="' + cls + '" tabindex="0" data-en="' + escapeHtml(entry.en) +
             '" data-vi="' + escapeHtml(matched) + '">' + escapeHtml(matched) + '</span>';
      lastIdx = matchStart + matched.length;
      if (m.index === TERM_REGEX.lastIndex) TERM_REGEX.lastIndex++;
    }
    out += escapeHtml(text.slice(lastIdx));
    return out;
  }

  /* ----- Tooltip element ----- */
  var tooltipEl = null, hideTimer = null;
  function getTooltip() {
    if (!tooltipEl) tooltipEl = document.getElementById("term-tooltip");
    return tooltipEl;
  }
  function positionTooltip(target) {
    var tip = getTooltip();
    var r = target.getBoundingClientRect();
    var tipR = tip.getBoundingClientRect();
    var pad = 8;
    var top = r.bottom + 8, below = false;
    if (top + tipR.height + pad > window.innerHeight) {
      top = r.top - tipR.height - 8; below = true;
    }
    var left = r.left + r.width / 2 - tipR.width / 2;
    left = Math.max(pad, Math.min(left, window.innerWidth - tipR.width - pad));
    tip.style.left = left + "px";
    tip.style.top = top + "px";
    tip.classList.toggle("below", below);
  }
  function showTip(target) {
    var tip = getTooltip();
    var en = target.getAttribute("data-en");
    var vi = target.getAttribute("data-vi");
    tip.innerHTML = '<div class="term-tooltip-en">' + escapeHtml(en) + '</div>' +
                    '<div class="term-tooltip-vi">' + escapeHtml(vi) + '</div>';
    tip.classList.add("show");
    tip.setAttribute("aria-hidden", "false");
    positionTooltip(target);
    target.classList.add("active");
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
  }
  function hideTip(target) {
    var tip = getTooltip();
    tip.classList.remove("show");
    tip.setAttribute("aria-hidden", "true");
    if (target) target.classList.remove("active");
    document.querySelectorAll(".term.active, .term-common.active").forEach(function (el) {
      el.classList.remove("active");
    });
  }
  function bindTermTooltips(root) {
    var terms = $$(".term, .term-common", root);
    terms.forEach(function (el) {
      el.addEventListener("mouseenter", function () { showTip(el); });
      el.addEventListener("mouseleave", function () {
        hideTimer = setTimeout(function () { hideTip(el); }, 100);
      });
      el.addEventListener("focus", function () { showTip(el); });
      el.addEventListener("blur",  function () { hideTip(el); });
      el.addEventListener("click", function (ev) {
        ev.stopPropagation();
        if (el.classList.contains("active")) hideTip(el); else showTip(el);
      });
    });
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest(".term, .term-common")) hideTip();
  });
  ["scroll", "resize"].forEach(function (ev) {
    window.addEventListener(ev, function () {
      var active = document.querySelector(".term.active, .term-common.active");
      if (active) positionTooltip(active);
    }, { passive: true });
  });

  function setRichText(el, text) {
    el.innerHTML = wrapTerms(text);
    bindTermTooltips(el);
  }

  /* ----- HOME ----- */
  function renderHome() {
    var grid = $("#exam-grid");
    grid.innerHTML = "";
    (window.EXAMS || []).forEach(function (ex, i) {
      var card = document.createElement("div");
      card.className = "exam-card";
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.innerHTML =
        '<span class="exam-tag">Đề ' + (i + 1) + '</span>' +
        '<div class="exam-card-title"></div>' +
        '<div class="exam-card-topics"></div>' +
        '<div class="exam-card-meta">' +
          '<span>📝 <strong>' + ex.questions.length + '</strong> câu</span>' +
          '<span class="dot">•</span>' +
          '<span>⏱ ~' + ex.duration + ' phút</span>' +
        '</div>' +
        '<span class="exam-card-cta">Bắt đầu →</span>';
      $(".exam-card-title", card).textContent  = ex.title;
      $(".exam-card-topics", card).textContent = ex.topics;
      card.addEventListener("click", function () { startExam(ex.id); });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); startExam(ex.id); }
      });
      grid.appendChild(card);
    });
  }

  /* ----- EXAM ----- */
  function startExam(id) {
    var ex = (window.EXAMS || []).filter(function (e) { return e.id === id; })[0];
    if (!ex) return;
    state.examId = id; state.exam = ex;
    state.answers = ex.questions.map(function () { return -1; });
    state.locked  = ex.questions.map(function () { return false; });
    state.startTs = Date.now(); state.elapsedMs = 0; state.finished = false;
    $("#exam-title").textContent  = ex.title;
    $("#exam-topics").textContent = ex.topics;
    renderQuestions(); updateStats(); startTimer();
    showScreen("screen-exam");
  }

  function renderQuestions() {
    var ex = state.exam, box = $("#questions");
    box.innerHTML = "";
    ex.questions.forEach(function (q, qi) {
      var qEl = document.createElement("div");
      qEl.className = "question";
      qEl.setAttribute("data-qi", qi);
      var letters = ["A", "B", "C", "D"];
      var optionsHtml = q.options.map(function (op, oi) {
        return '<div class="option" data-oi="' + oi + '">' +
               '<span class="option-letter">' + letters[oi] + '</span>' +
               '<span class="option-text"></span></div>';
      }).join("");
      qEl.innerHTML =
        '<div class="q-header"><span class="q-num">' + (qi + 1) + '</span>' +
        '<span class="q-text"></span></div>' +
        '<div class="options">' + optionsHtml + '</div>' +
        '<div class="feedback"><div class="feedback-title"></div><div class="feedback-body"></div></div>';
      setRichText($(".q-text", qEl), q.q);
      $$(".option", qEl).forEach(function (optEl, oi) {
        setRichText($(".option-text", optEl), q.options[oi]);
        optEl.addEventListener("click", function (e) {
          if (e.target.closest(".term, .term-common")) return;
          onAnswer(qi, oi);
        });
      });
      box.appendChild(qEl);
    });
  }

  function onAnswer(qi, oi) {
    if (state.locked[qi] || state.finished) return;
    state.answers[qi] = oi; state.locked[qi] = true;
    var q = state.exam.questions[qi];
    var qEl = $('.question[data-qi="' + qi + '"]');
    var opts = $$(".option", qEl);
    opts.forEach(function (optEl, k) {
      optEl.classList.add("locked");
      if (k === q.correct) optEl.classList.add("correct");
      else if (k === oi)   optEl.classList.add("wrong");
    });
    var fb = $(".feedback", qEl);
    var isCorrect = oi === q.correct;
    fb.classList.add("show");
    fb.classList.toggle("correct", isCorrect);
    fb.classList.toggle("wrong", !isCorrect);
    var head = isCorrect ? "✓ Chính xác!" : "✗ Chưa đúng.";
    if (!isCorrect) head += " Đáp án đúng: " + ["A","B","C","D"][q.correct] + ".";
    $(".feedback-title", qEl).textContent = head;
    setRichText($(".feedback-body", qEl), q.explanation);
    updateStats();
  }

  function score() {
    var c = 0, w = 0, s = 0;
    state.exam.questions.forEach(function (q, i) {
      if (state.answers[i] === -1) s++;
      else if (state.answers[i] === q.correct) c++;
      else w++;
    });
    return { correct: c, wrong: w, skipped: s, total: state.exam.questions.length };
  }
  function updateStats() {
    var sc = score(), answered = sc.correct + sc.wrong;
    $("#exam-progress").textContent = answered + "/" + sc.total;
    $("#exam-score").textContent = sc.correct;
    $("#progress-fill").style.width = (answered / sc.total * 100) + "%";
  }
  function startTimer() {
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = setInterval(function () {
      if (state.finished) return;
      state.elapsedMs = Date.now() - state.startTs;
      $("#exam-time").textContent = fmtTime(state.elapsedMs);
    }, 500);
  }
  function stopTimer() {
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
    state.elapsedMs = Date.now() - state.startTs;
  }
  function finishExam(force) {
    var sc = score();
    if (!force && sc.skipped > 0) {
      if (!confirm("Bạn chưa trả lời " + sc.skipped + " câu. Vẫn nộp bài?")) return;
    }
    state.finished = true; stopTimer();
    renderResult(); showScreen("screen-result");
  }

  function renderResult() {
    var ex = state.exam, sc = score();
    var pct = Math.round(sc.correct / sc.total * 100);
    $("#result-title").textContent    = ex.title;
    $("#result-percent").textContent  = pct + "%";
    $("#result-fraction").textContent = sc.correct + " / " + sc.total;
    $("#stat-correct").textContent = sc.correct;
    $("#stat-wrong").textContent   = sc.wrong;
    $("#stat-skipped").textContent = sc.skipped;
    $("#stat-time").textContent    = fmtTime(state.elapsedMs);
    var fb;
    if (pct >= 90)      fb = "Xuất sắc! Bạn nắm rất chắc kiến thức Hóa.";
    else if (pct >= 75) fb = "Rất tốt — chỉ cần ôn lại vài chỗ là hoàn hảo.";
    else if (pct >= 50) fb = "Khá ổn. Hãy xem lại các câu sai để củng cố.";
    else                fb = "Cần ôn tập thêm. Đừng nản — hãy làm lại nhé!";
    $("#result-feedback").textContent = fb;
    var fg = $("#rc-fg");
    var circ = 2 * Math.PI * 52;
    fg.setAttribute("stroke-dasharray",  circ.toFixed(2));
    fg.setAttribute("stroke-dashoffset", circ.toFixed(2));
    fg.classList.remove("bad", "warn");
    if (pct < 50)      fg.classList.add("bad");
    else if (pct < 75) fg.classList.add("warn");
    requestAnimationFrame(function () {
      fg.setAttribute("stroke-dashoffset", (circ * (1 - pct / 100)).toFixed(2));
    });
  }

  function goHome(forceConfirm) {
    if (forceConfirm && state.exam && !state.finished) {
      var sc = score();
      if (sc.correct + sc.wrong > 0 &&
          !confirm("Bạn đang làm bài. Quay lại sẽ mất tiến độ. Tiếp tục?")) return;
    }
    stopTimer();
    state.exam = null; state.examId = null; state.finished = false;
    showScreen("screen-home");
  }

  function init() {
    buildTermMatcher();
    renderHome();
    bindTermTooltips(document);
    $("#btn-back").addEventListener("click",   function () { goHome(true); });
    $("#btn-finish").addEventListener("click", function () { finishExam(false); });
    $("#btn-retry").addEventListener("click",  function () { startExam(state.examId); });
    $("#btn-review").addEventListener("click", function () {
      state.finished = true; showScreen("screen-exam");
    });
    $("#btn-home").addEventListener("click",   function () { goHome(false); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
