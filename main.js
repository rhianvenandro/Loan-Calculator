let chart;
let history = JSON.parse(localStorage.getItem("loanHistory")) || [];

/* SPA */
document.querySelectorAll("nav button").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.getElementById(btn.dataset.page).classList.add("active");
  };
});

/* DARK MODE */
const toggle = document.getElementById("themeToggle");
toggle.onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
};

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
}

/* LOADER */
window.onload = () => {
  setTimeout(() => document.getElementById("loader").style.display = "none", 700);
  initChart();
  renderHistory();
};

/* CHART */
function initChart() {
  chart = new Chart(document.getElementById("chart"), {
    type: "line",
    data: {
      labels: [],
      datasets: [
        { label: "Saldo Devedor", data: [], tension: .3 },
        { label: "Patrimônio Líquido", data: [], tension: .3 },
        { label: "Juros Pagos", data: [], tension: .3 }
      ]
    },
    options: {
      plugins: {
        legend: {
          labels: { color: getComputedStyle(document.body).getPropertyValue("--text") }
        }
      },
      scales: {
        x: { ticks: { color: getComputedStyle(document.body).getPropertyValue("--text") } },
        y: { ticks: { color: getComputedStyle(document.body).getPropertyValue("--text") } }
      }
    }
  });
}

/* CALCULATION */
function calculate() {
  const principal = parseFloat(document.getElementById("balance").value);
  const rate = parseFloat(document.getElementById("interest").value) / 100;
  const years = parseInt(document.getElementById("years").value);
  const type = document.getElementById("interestType").value;

  if (!principal || !rate || !years) return;

  const months = years * 12;

  let labels = [];
  let balanceArr = [];
  let equityArr = [];
  let interestArr = [];

  let totalInterest = 0;
  let equity = 0;

  for (let m = 1; m <= months; m++) {
    let interestMonth;

    if (type === "simple") {
      // juros simples: sempre sobre o principal
      interestMonth = principal * rate;
    } else {
      // juros compostos: sobre o montante acumulado
      interestMonth = (principal + totalInterest) * rate;
    }

    totalInterest += interestMonth;
    equity += interestMonth;

    labels.push(`Mês ${m}`);
    balanceArr.push(principal);
    equityArr.push(equity);
    interestArr.push(totalInterest);
  }

  const totalPaid = principal + totalInterest;

  /* METRICS */
  document.getElementById("balanceValue").innerText =
    `R$ ${principal.toFixed(2)}`;

  document.getElementById("equityValue").innerText =
    `R$ ${equity.toFixed(2)}`;

  document.getElementById("interestValue").innerText =
    `${(rate * 100).toFixed(2)}% a.m`;

  document.getElementById("totalPaid").innerText =
    `R$ ${totalPaid.toFixed(2)}`;

  /* CHART */
  chart.data.labels = labels;
  chart.data.datasets[0].data = balanceArr;
  chart.data.datasets[1].data = equityArr;
  chart.data.datasets[2].data = interestArr;
  chart.update();

  /* HISTORY */
  history.push({
    principal,
    rate: rate * 100,
    years,
    type,
    total: totalPaid,
    date: new Date().toLocaleString()
  });

  localStorage.setItem("loanHistory", JSON.stringify(history));
  renderHistory();
}
/* EXPORT PNG */
function exportChart() {
  const a = document.createElement("a");
  a.download = "loan-chart.png";
  a.href = chart.toBase64Image();
  a.click();
}

/* HISTORY */
function renderHistory() {
  const ul = document.getElementById("history");
  ul.innerHTML = "";

  history.forEach(h => {
    const li = document.createElement("li");
    li.textContent =
      `${h.date} — R$${h.principal} | ${h.rate}% | ${h.years} anos | ${h.type} | Total: R$${h.total.toFixed(2)}`;
    ul.appendChild(li);
  });
}
