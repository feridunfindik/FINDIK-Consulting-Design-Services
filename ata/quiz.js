/* Ata study quiz engine.
   Each unit page defines: window.UNIT = {id:"social-2", questions:[{q, choices:[...], answer:0, explain:"..."}]}
   Progress is saved in localStorage on the iPad itself. */
(function () {
  var unit = window.UNIT;
  var box = document.getElementById("quiz");
  var bar = document.getElementById("scorebar");
  var done = document.getElementById("done");
  if (!unit || !box) return;

  var answered = {};   // index -> true/false (first try correct?)
  var total = unit.questions.length;

  function updateBar() {
    var n = Object.keys(answered).length;
    var ok = Object.keys(answered).filter(function (k) { return answered[k]; }).length;
    bar.textContent = "答えた " + n + " / " + total + "　・　正解 " + ok;
    if (n === total) {
      var pct = Math.round(ok / total * 100);
      try {
        var key = "ata-progress";
        var prog = JSON.parse(localStorage.getItem(key) || "{}");
        if (!prog[unit.id] || prog[unit.id] < pct) prog[unit.id] = pct;
        localStorage.setItem(key, JSON.stringify(prog));
      } catch (e) {}
      done.className = "done show";
      done.innerHTML = "<b>おつかれさま！ " + ok + " / " + total + " 正解（" + pct + "%）</b><br>" +
        (pct === 100 ? "全問正解。プリントにも自信をもって書けるね。" :
         pct >= 70 ? "いい調子。まちがえた問題の解説をもう一度読んで、プリントに書いてみよう。" :
                     "大丈夫、ここは練習の場所。解説を読んで、もう一度やってみよう。") +
        '<br><button class="btn" onclick="location.reload()">もう一度やる</button>' +
        ' <a class="btn sub2" href="index.html">単元リストへ</a>';
      done.scrollIntoView({ behavior: "smooth" });
    }
  }

  unit.questions.forEach(function (item, i) {
    var div = document.createElement("div");
    div.className = "q";
    var html = '<div class="no">問題 ' + (i + 1) + '</div><div class="qt">' + item.q + "</div>";
    item.choices.forEach(function (c, j) {
      html += '<button class="choice" data-q="' + i + '" data-c="' + j + '">' + c + "</button>";
    });
    html += '<div class="explain" id="ex-' + i + '"></div>';
    div.innerHTML = html;
    box.appendChild(div);
  });

  box.addEventListener("click", function (ev) {
    var btn = ev.target;
    if (!btn.classList || !btn.classList.contains("choice") || btn.disabled) return;
    var i = +btn.getAttribute("data-q"), j = +btn.getAttribute("data-c");
    var item = unit.questions[i];
    var correct = j === item.answer;
    if (!(i in answered)) answered[i] = correct;
    var siblings = box.querySelectorAll('[data-q="' + i + '"]');
    siblings.forEach(function (b) {
      b.disabled = true;
      if (+b.getAttribute("data-c") === item.answer) b.classList.add("right");
    });
    if (!correct) btn.classList.add("wrong");
    var ex = document.getElementById("ex-" + i);
    ex.innerHTML = '<span class="verdict">' + (correct ? "○ 正解！" : "× おしい。正解は「" + item.choices[item.answer] + "」") +
      "</span><br>" + item.explain;
    ex.className = "explain show";
    updateBar();
  });

  updateBar();
})();
