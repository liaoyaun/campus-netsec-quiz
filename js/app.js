(function () {
  // 渲染科普卡片
  var tipsBox = document.getElementById("tips");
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

  // 渲染题目
  var quizBox = document.getElementById("quiz");
  QUESTIONS.forEach(function (item, idx) {
    var q = document.createElement("div");
    q.className = "question";
    q.dataset.index = idx;

    var title = document.createElement("div");
    title.className = "q-title";
    title.textContent = (idx + 1) + ". " + item.q;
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

  function collectAnswers() {
    var answers = [];
    QUESTIONS.forEach(function (item, idx) {
      var checked = document.querySelector('input[name="q' + idx + '"]:checked');
      answers.push(checked ? Number(checked.value) : -1);
    });
    return answers;
  }

  function renderResult(answers) {
    var score = 0;
    QUESTIONS.forEach(function (item, idx) {
      var node = quizBox.querySelector('.question[data-index="' + idx + '"]');
      var explain = node.querySelector(".explain");
      var chosen = answers[idx];
      node.classList.remove("correct", "wrong");
      node.querySelectorAll(".option").forEach(function (el) { el.classList.remove("chosen"); });

      if (chosen === item.answer) {
        score++;
        node.classList.add("correct");
      } else {
        node.classList.add("wrong");
      }
      if (chosen >= 0) {
        node.querySelectorAll(".option")[chosen].classList.add("chosen");
      }
      explain.hidden = false;
    });

    var result = document.getElementById("result");
    result.hidden = false;
    var percent = Math.round((score / QUESTIONS.length) * 100);
    var comment = percent === 100 ? "全部答对，安全意识很扎实。" : percent >= 60 ? "基本掌握，建议回看答错题目对应的解析。" : "还需要多了解常见安全风险，建议先浏览上方科普卡片。";
    result.innerHTML = '<div class="score">得分：' + score + " / " + QUESTIONS.length + "（" + percent + "%）</div><p style='margin-top:8px'>" + comment + "</p>";
  }

  document.getElementById("btn-submit").addEventListener("click", function () {
    var answers = collectAnswers();
    var unanswered = answers.filter(function (a) { return a === -1; }).length;
    if (unanswered > 0) {
      alert("还有 " + unanswered + " 道题未作答，请完成后再提交。");
      return;
    }
    renderResult(answers);
  });

  document.getElementById("btn-reset").addEventListener("click", function () {
    QUESTIONS.forEach(function (item, idx) {
      var checked = document.querySelector('input[name="q' + idx + '"]:checked');
      if (checked) checked.checked = false;
      var node = quizBox.querySelector('.question[data-index="' + idx + '"]');
      node.classList.remove("correct", "wrong");
      node.querySelectorAll(".option").forEach(function (el) { el.classList.remove("chosen"); });
      node.querySelector(".explain").hidden = true;
    });
    document.getElementById("result").hidden = true;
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
})();
