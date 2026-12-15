(function () {
  var STORE_KEY = "netsec_quiz_stats_v1";

  // 本机记录：rounds 为历次答题，wrong 为待巩固错题（题号 -> 出错次数）
  function loadStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && Array.isArray(o.rounds) && o.wrong && typeof o.wrong === "object") return o;
      }
    } catch (e) {}
    return { rounds: [], wrong: {} };
  }
  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {}
  }

  var store = loadStore();
  var mode = "all"; // all：全部题库；wrong：只练错题
  var activeIdx = []; // 当前渲染题目对应的原始题号

  var tipsBox = document.getElementById("tips");
  var quizBox = document.getElementById("quiz");
  var resultBox = document.getElementById("result");

  // 渲染科普卡片
  TIPS.forEach(function (tip) {
    var card = document.createElement("div");
    card.className = "tip-card";
    var h = document.createElement("h3");
    h.textContent = tip.title;
    var p = document.createElement("p");
    p.textContent = tip.text;
    card.appendChild(h);
    card.appendChild(p);
    tipsBox.appendChild(card);
  });

  function currentQuestionIds() {
    if (mode === "wrong") {
      return Object.keys(store.wrong)
        .map(Number)
        .filter(function (i) { return QUESTIONS[i]; })
        .sort(function (a, b) { return a - b; });
    }
    return QUESTIONS.map(function (_, i) { return i; });
  }

  function renderQuiz() {
    activeIdx = currentQuestionIds();
    quizBox.innerHTML = "";

    if (activeIdx.length === 0) {
      var empty = document.createElement("div");
      empty.className = "question";
      empty.textContent = mode === "wrong" ? "错题本已经清空，回到全部题库继续练习吧。" : "题库暂无题目。";
      quizBox.appendChild(empty);
      return;
    }

    activeIdx.forEach(function (idx) {
      var item = QUESTIONS[idx];
      var q = document.createElement("div");
      q.className = "question";
      q.dataset.index = idx;

      var title = document.createElement("div");
      title.className = "q-title";
      title.textContent = (activeIdx.indexOf(idx) + 1) + ". " + item.q;
      q.appendChild(title);

      item.options.forEach(function (opt, oIdx) {
        var label = document.createElement("label");
        label.className = "option";
        var radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "q" + idx;
        radio.value = oIdx;
        label.appendChild(radio);
        label.appendChild(document.createTextNode(opt));
        q.appendChild(label);
      });

      var explain = document.createElement("div");
      explain.className = "explain";
      explain.hidden = true;
      explain.textContent = "解析：" + item.explain;
      q.appendChild(explain);

      quizBox.appendChild(q);
    });
  }

  function collectAnswers() {
    var answers = {};
    activeIdx.forEach(function (idx) {
      var checked = document.querySelector('input[name="q' + idx + '"]:checked');
      answers[idx] = checked ? Number(checked.value) : -1;
    });
    return answers;
  }

  function renderResult(answers) {
    var score = 0;
    var wrongIdx = [];

    activeIdx.forEach(function (idx) {
      var item = QUESTIONS[idx];
      var node = quizBox.querySelector('.question[data-index="' + idx + '"]');
      var explain = node.querySelector(".explain");
      var chosen = answers[idx];
      node.classList.remove("correct", "wrong");
      node.querySelectorAll(".option").forEach(function (el) { el.classList.remove("chosen"); });

      if (chosen === item.answer) {
        score++;
        node.classList.add("correct");
        // 答对后从错题本移除
        if (store.wrong[idx]) delete store.wrong[idx];
      } else {
        wrongIdx.push(idx);
        node.classList.add("wrong");
        store.wrong[idx] = (store.wrong[idx] || 0) + 1;
      }
      if (chosen >= 0) {
        node.querySelectorAll(".option")[chosen].classList.add("chosen");
      }
      explain.hidden = false;
    });

    // 记录本轮成绩
    store.rounds.push({
      t: Date.now(),
      score: score,
      total: activeIdx.length,
      wrong: wrongIdx
    });
  if (store.rounds.length > 50) store.rounds = store.rounds.slice(-50);
    saveStore();

    var percent = Math.round((score / activeIdx.length) * 100);
    var comment = percent === 100 ? "全部答对，安全意识很扎实。" : percent >= 60 ? "基本掌握，建议回看答错题目对应的解析。" : "还需要多了解常见安全风险，建议先浏览上方科普卡片。";
    resultBox.hidden = false;
    resultBox.innerHTML = '<div class="score">得分：' + score + " / " + activeIdx.length + "（" + percent + "%）</div><p style='margin-top:8px'>" + comment + "</p>";

  renderStats();
  }

  function renderStats() {
    var rounds = store.rounds;
  var totalRounds = rounds.length;
  var totalAnswered = 0, totalCorrect = 0;
  rounds.forEach(function (r) { totalAnswered += r.total; totalCorrect += r.score; });

  var acc = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) + "%" : "--";
  var last = totalRounds > 0 ? rounds[rounds.length - 1].score + "/" + rounds[rounds.length - 1].total : "--";
  var wrongCount = Object.keys(store.wrong).length;

  document.getElementById("stat-rounds").textContent = totalRounds;
  document.getElementById("stat-accuracy").textContent = acc;
  document.getElementById("stat-last").textContent = last;
  document.getElementById("stat-wrong").textContent = wrongCount;

  var list = document.getElementById("wrong-list");
  if (wrongCount === 0) {
    list.hidden = true;
    list.innerHTML = "";
    return;
  }
  list.hidden = false;
  list.innerHTML = "";
  Object.keys(store.wrong).map(Number).sort(function (a, b) { return a - b; }).forEach(function (idx) {
    var item = QUESTIONS[idx];
    var row = document.createElement("div");
    row.className = "wrong-item";
    var q = document.createElement("div");
    q.className = "wrong-q";
    q.textContent = item.q;
    var e = document.createElement("div");
    e.className = "wrong-e";
    e.textContent = "解析：" + item.explain;
    row.appendChild(q);
    row.appendChild(e);
    list.appendChild(row);
  });
  }

  document.getElementById("btn-submit").addEventListener("click", function () {
    if (activeIdx.length === 0) return;
    var answers = collectAnswers();
    var unanswered = activeIdx.filter(function (idx) { return answers[idx] === -1; }).length;
    if (unanswered > 0) {
      alert("还有 " + unanswered + " 道题未作答，请完成后再提交。");
      return;
    }
    renderResult(answers);
  });

  document.getElementById("btn-reset").addEventListener("click", function () {
    activeIdx.forEach(function (idx) {
      var checked = document.querySelector('input[name="q' + idx + '"]:checked');
      if (checked) checked.checked = false;
      var node = quizBox.querySelector('.question[data-index="' + idx + '"]');
      if (!node) return;
      node.classList.remove("correct", "wrong");
      node.querySelectorAll(".option").forEach(function (el) { el.classList.remove("chosen"); });
      node.querySelector(".explain").hidden = true;
    });
    resultBox.hidden = true;
  });

  document.getElementById("btn-wrong").addEventListener("click", function () {
    if (Object.keys(store.wrong).length === 0) {
      alert("错题本暂时为空，先完成一轮答题，答错的题目会自动收录进来。");
      return;
    }
    mode = "wrong";
    resultBox.hidden = true;
    renderQuiz();
    quizBox.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("btn-clear").addEventListener("click", function () {
    if (!confirm("确定清空本机保存的答题记录和错题本吗？此操作不影响题库。")) return;
    store = { rounds: [], wrong: {} };
    saveStore();
    mode = "all";
    resultBox.hidden = true;
    renderQuiz();
    renderStats();
  });

  // 密码强度检测（纯本地判断）
  var WEAK = ["123456", "password", "qwerty", "111111", "abc123", "123456789", "admin", "iloveyou"];
  var pwdInput = document.getElementById("pwd-input");
  var pwdBar = document.getElementById("pwd-bar");
  var pwdFeedback = document.getElementById("pwd-feedback");

  function evaluatePwd(pwd) {
    if (!pwd) return { level: 0, text: "尚未输入", color: "rgb(226,230,236)" };
    var score = 0;
    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^a-zA-Z0-9]/.test(pwd)) score++;
    var lower = pwd.toLowerCase();
    if (WEAK.indexOf(lower) >= 0 || /^\d+$/.test(pwd) || /^(.)\1+$/.test(pwd)) {
      return { level: 1, text: "弱：属于常见或纯数字/重复密码，极易被猜到，请更换。", color: "rgb(196,86,72)" };
    }
    if (score <= 2) return { level: 1, text: "弱：长度不足或字符类型单一，建议加长并混合数字与符号。", color: "rgb(196,86,72)" };
    if (score <= 3) return { level: 2, text: "中：有一定强度，可再增加长度和字符种类。", color: "rgb(214,158,46)" };
    return { level: 3, text: "强：长度和字符组合较好，注意不同账号不要复用。", color: "rgb(34,139,94)" };
  }

  pwdInput.addEventListener("input", function () {
    var r = evaluatePwd(pwdInput.value);
    var widths = ["0", "33%", "66%", "100%"];
    pwdBar.style.width = widths[r.level];
    pwdBar.style.background = r.color;
    pwdFeedback.textContent = r.text;
    pwdFeedback.style.color = r.level === 1 ? "rgb(196,86,72)" : "rgb(90,96,105)";
  });

  // 初始渲染
  renderQuiz();
  renderStats();
})();
