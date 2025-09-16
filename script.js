// إعدادات اللعبة (كاملة هنا في WebApp)
const choiceTime = 20; // وقت اختيار الفريق
const drawTime = 10;   // وقت القرعة
const taxRate = 0.20;  // نسبة الاقتطاع 20%

let selectedColor = null;
let totalPot = 0;
let playersRed = [];
let playersBlue = [];
let tg = window.Telegram.WebApp;

// ======= دوال الشحن/السحب =======
function sendDeposit() {
  let amount = parseFloat(document.getElementById("dep-amount").value);
  let wallet = document.getElementById("dep-wallet").value;
  let tx = document.getElementById("dep-tx").value;

  if (isNaN(amount) || amount < 1) {
    alert("❌ المبلغ غير صالح (يجب أن يكون أكبر من 0)");
    return;
  }

  let data = { type: "deposit", amount, wallet, tx_id: tx };
  tg.sendData(JSON.stringify(data));
  alert("✅ تم إرسال طلب الشحن إلى الأدمن.");
}

function sendWithdraw() {
  let amount = parseFloat(document.getElementById("with-amount").value);
  let wallet = document.getElementById("with-wallet").value;

  if (isNaN(amount) || amount < 1) {
    alert("❌ المبلغ غير صالح (يجب أن يكون أكبر من 0)");
    return;
  }

  let data = { type: "withdraw", amount, wallet };
  tg.sendData(JSON.stringify(data));
  alert("✅ تم إرسال طلب السحب إلى الأدمن.");
}

// ======= اختيار الفريق + المبلغ =======
function chooseColor(color) {
  let amount = parseFloat(document.getElementById("bet-amount").value);

  if (isNaN(amount) || amount < 1) {
    alert("❌ يجب أن تراهن بمبلغ أكبر من 0$");
    return;
  }

  selectedColor = color;
  totalPot += amount;

  if (color === "red") playersRed.push(amount);
  else playersBlue.push(amount);

  document.getElementById("choose-color").style.display = "none";
  document.getElementById("lottery").style.display = "block";

  // إعلام البوت بالرهان
  tg.sendData(JSON.stringify({
    type: "bet",
    color,
    amount
  }));

  // بدء عداد القرعة
  let timer = drawTime;
  let timerEl = document.getElementById("draw-timer");
  let interval = setInterval(() => {
    timer--;
    timerEl.innerText = timer;
    if (timer <= 0) {
      clearInterval(interval);
      startGame();
    }
  }, 1000);
}

// ======= بدء اللعبة =======
function startGame() {
  document.getElementById("lottery").style.display = "none";
  document.getElementById("arena").style.display = "block";

  // تحديد الفائز عشوائياً
  let winner = Math.random() < 0.5 ? "red" : "blue";

  // حساب الربح
  let tax = totalPot * taxRate;
  let prizePool = totalPot - tax;

  let winners = (winner === "red") ? playersRed : playersBlue;
  let share = winners.length > 0 ? prizePool / winners.length : 0;

  alert("🎉 الفائز: " + (winner === "red" ? "الأحمر" : "الأزرق") +
        "\n💰 إجمالي: $" + totalPot.toFixed(2) +
        "\n📉 الضريبة: $" + tax.toFixed(2) +
        "\n🏆 ربح كل لاعب: $" + share.toFixed(2));

  // إعلام البوت بالنتيجة
  tg.sendData(JSON.stringify({
    type: "game_result",
    winner,
    total_pot: totalPot,
    prize_per_player: share
  }));
}