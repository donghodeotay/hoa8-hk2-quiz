/* =========================================================================
 * app.js — Hóa 8 HK2 quiz.
 * Renders home/exam/result, instant feedback, scoring, retry, review.
 * Plus: auto-wraps Vietnamese chemistry terms (from window.GLOSSARY) with
 * a hover/tap tooltip showing the English translation.
 * ========================================================================= */

(function () {
  "use strict";

  /* ============================== STATE ============================== */
  var state = {
    examId: null,
    exam: null,
    answers: [],
    locked:  [],
    startTs: 0,
    elapsedMs: 0,
    timerId: null,
    finished: false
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

  /* ===================== TERM-WRAP (glossary tooltip) ===================== */
  /**
   * Build a single combined regex from the glossary, sorted by descending
   * length so longer phrases match before shorter ones.
   * We escape regex metacharacters and use lookarounds to avoid mid-word
   * matches. Vietnamese uses Latin letters w/ diacritics — we treat those
   * as letters via Unicode property escapes (supported in modern browsers).
   */
  var TERM_REGEX = null;
  var TERM_MAP   = null;   // lower-case term → English

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function buildTermMatcher() {
    if (!window.GLOSSARY || !window.GLOSSARY.length) return;
    var entries = window.GLOSSARY.slice().sort(function (a, b) {
      return b[0].length - a[0].length;
    });
    TERM_MAP = {};
    var parts = [];
    entries.forEach(function (e) {
      var vi = e[0];
      TERM_MAP[vi.toLowerCase()] = e[1];
      parts.push(escapeRegex(vi));
    });
    // Lookarounds: don't match if surrounded by Latin/Vietnamese letters or digits.
    // Using \p{L} (any letter) requires modern browsers; fallback to \w if not.
    var pattern;
    try {
      pattern = "(?<![\\p{L}\\p{N}])(" + parts.join("|") + ")(?![\\p{L}\\p{N}])";
      TERM_REGEX = new RegExp(pattern, "giu");
    } catch (e) {
      // Fallback for older engines
      pattern = "(^|[^\\w])(" + parts.join("|") + ")(?![\\w])";
      TERM_REGEX = new RegExp(pattern, "gi");
    }
  }

  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /**
   * Take a string of plain text and return HTML where any glossary term
   * is wrapped in <span class="term" data-en="..." data-vi="...">.
   */
  function wrapTerms(text) {
    if (!text) return "";
    if (!TERM_REGEX) return escapeHtml(text);

    // Reset regex lastIndex (since we use global flag).
    TERM_REGEX.lastIndex = 0;
    var out = "";
    var lastIdx = 0;
    var m;
    while ((m = TERM_REGEX.exec(text)) !== null) {
      // m[0] is full match; for fallback regex, the captured group is m[2]
      var matched = m[1] !== undefined && TERM_MAP[m[1].toLowerCase()] ? m[1]
                  : (m[2] !== undefined ? m[2] : m[0]);
      var prefix = m[1] && !TERM_MAP[m[1].toLowerCase()] ? m[1] : "";
      var matchStart = m.index + (prefix ? prefix.length : 0);
      var en = TERM_MAP[matched.toLowerCase()];
      if (!en) continue;

      out += escapeHtml(text.slice(lastIdx, matchStart));
      if (prefix) out += escapeHtml(prefix);
      out +=
        '<span class="term" tabindex="0" data-en="' + escapeHtml(en) +
        '" data-vi="' + escapeHtml(matched) + '">' +
        escapeHtml(matched) + '</span>';
      lastIdx = matchStart + matched.length;

      // Avoid infinite loop on zero-width matches
      if (m.index === TERM_REGEX.lastIndex) TERM_REGEX.lastIndex++;
    }
    out += escapeHtml(text.slice(lastIdx));
    return out;
  }

  /* ----------------------- Tooltip (hover / tap) ----------------------- */
  var tooltipEl = null;
  var hideTimer = null;

  function getTooltip() {
    if (!tooltipEl) tooltipEl = document.getElementById("term-tooltip");
    return tooltipEl;
  }

  function positionTooltip(target) {
    var tip = getTooltip();
    var r = target.getBoundingClientRect();
    var tipR = tip.getBoundingClientRect();
    var pad = 8;

    var top = r.bottom + 8;     // default: below
    var below = false;
    if (top + tipR.height + pad > window.innerHeight) {
      top = r.top - tipR.height - 8;  // flip above
      below = true;
    }
    var left = r.left + r.width / 2 - tipR.width / 2;
    left = Math.max(pad, Math.min(left, window.innerWidth - tipR.width - pad));

    tip.style.left = left + "px";
    tip.style.top  = top + "px";
    tip.classList.toggle("below", below);
  }

  function showTip(target) {
    var tip = getTooltip();
    var en = target.getAttribute("data-en");
    var vi = target.getAttribute("data-vi");
    tip.innerHTML =
      '<div class="term-tooltip-en">' + escapeHtml(en) + '</div>' +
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
    document.querySelectorAll(".term.active").forEach(function (el) { el.classList.remove("active"); });
  }

  function bindTermTooltips(root) {
    var terms = $$(".term", root);
    terms.forEach(function (el) {
      el.addEventListener("mouseenter", function () { showTip(el); });
      el.addEventListener("mouseleave", function () {
        hideTimer = setTimeout(function () { hideTip(el); }, 100);
      });
      el.addEventListener("focus",     function () { showTip(el); });
      el.addEventListener("blur",      function () { hideTip(el); });
      // Tap on touch devices
      el.addEventListener("click", function (ev) {
        ev.stopPropagation();
        if (el.classList.contains("active")) hideTip(el);
        else showTip(el);
      });
    });
  }

  // Tap outside dismisses the tooltip on mobile.
  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest(".term")) hideTip();
  });
  // Reposition on scroll/resize while visible.
  ["scroll", "resize"].forEach(function (ev) {
    window.addEventListener(ev, function () {
      var active = document.querySelector(".term.active");
      if (active) positionTooltip(active);
    }, { passive: true });
  });

  /**
   * Render one piece of text into a target element using term-wrapping.
   */
  function setRichText(el, text) {
    el.innerHTML = wrapTerms(text);
    bindTermTooltips(el);
  }

  /* ============================== HOME ============================== */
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

  /* ============================== EXAM ============================== */
  function startExam(id) {
    var ex = (window.EXAMS || []).filter(function (e) { return e.id === id; })[0];
    if (!ex) return;
    state.examId = id;
    state.exam = ex;
    state.answers = ex.questions.map(function () { return -1; });
    state.locked  = ex.questions.map(function () { return false; });
    state.startTs = Date.now();
    state.elapsedMs = 0;
    state.finished = false;

    $("#exam-title").textContent  = ex.title;
    $("#exam-topics").textContent = ex.topics;

    renderQuestions();
    updateStats();
    startTimer();
    showScreen("screen-exam");
  }

  function renderQuestions() {
    var ex = state.exam;
    var box = $("#questions");
    box.innerHTML = "";
    ex.questions.forEach(function (q, qi) {
      var qEl = document.createElement("div");
      qEl.className = "question";
      qEl.setAttribute("data-qi", qi);

      var letters = ["A", "B", "C", "D", "E", "F"];
      var optionsHtml = q.options.map(function (op, oi) {
        return '' +
          '<div class="option" data-oi="' + oi + '">' +
            '<span class="option-letter">' + letters[oi] + '</span>' +
            '<span class="option-text"></span>' +
          '</div>';
      }).join("");

      qEl.innerHTML =
        '<div class="q-header">' +
          '<span class="q-num">' + (qi + 1) + '</span>' +
          '<span class="q-text"></span>' +
        '</div>' +
        '<div class="options">' + optionsHtml + '</div>' +
        '<div class="feedback"><div class="feedback-title"></div><div class="feedback-body"></div></div>';

      // Render question text and option text with term wrapping.
      setRichText($(".q-text", qEl), q.q);
      $$(".option", qEl).forEach(function (optEl, oi) {
        setRichText($(".option-text", optEl), q.options[oi]);
        optEl.addEventListener("click", function (e) {
          // Don't trigger answer when user taps a term inside the option.
          if (e.target.closest(".term")) return;
          onAnswer(qi, oi);
        });
      });

      box.appendChild(qEl);
    });
  }

  function onAnswer(qi, oi) {
    if (state.locked[qi] || state.finished) return;
    state.answers[qi] = oi;
    state.locked[qi]  = true;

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
    if (!isCorrect) head += " Đáp án đúng: " + ["A", "B", "C", "D"][q.correct] + ".";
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
    var sc = score();
    var answered = sc.correct + sc.wrong;
    $("#exam-progress").textContent = answered + "/" + sc.total;
    $("#exam-score").textContent    = sc.correct;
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
    state.finished = true;
    stopTimer();
    renderResult();
    showScreen("screen-result");
  }

  /* ============================== RESULT ============================== */
  function renderResult() {
    var ex = state.exam;
    var sc = score();
    var pct = Math.round(sc.correct / sc.total * 100);

    $("#result-title").textContent    = ex.title;
    $("#result-percent").textContent  = pct + "%";
    $("#result-fraction").textContent = sc.correct + " / " + sc.total;
    $("#stat-correct").textContent = sc.correct;
    $("#stat-wrong").textContent   = sc.wrong;
    $("#stat-skipped").textContent = sc.skipped;
    $("#stat-time").textContent    = fmtTime(state.elapsedMs);

    var feedback;
    if (pct >= 90)      feedback = "Xuất sắc! Bạn nắm rất chắc kiến thức Hóa.";
    else if (pct >= 75) feedback = "Rất tốt — chỉ cần ôn lại vài chỗ là hoàn hảo.";
    else if (pct >= 50) feedback = "Khá ổn. Hãy xem lại các câu sai để củng cố.";
    else                feedback = "Cần ôn tập thêm. Đừng nản — hãy làm lại nhé!";
    $("#result-feedback").textContent = feedback;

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

  /* ============================== NAV ============================== */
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

  /* ============================== INIT ============================== */
  function init() {
    buildTermMatcher();
    renderHome();
    bindTermTooltips(document); // for the demo term in the hint bar
    $("#btn-back").addEventListener("click",   function () { goHome(true); });
    $("#btn-finish").addEventListener("click", function () { finishExam(false); });
    $("#btn-retry").addEventListener("click",  function () { startExam(state.examId); });
    $("#btn-review").addEventListener("click", function () {
      state.finished = true;
      showScreen("screen-exam");
    });
    $("#btn-home").addEventListener("click",   function () { goHome(false); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
