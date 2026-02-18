const API_KEY = "demo";
let chartData = [];

async function getStock() {
  const symbol = document.getElementById("stockInput").value.toUpperCase();
  if (!symbol) return;

  document.getElementById("stockName").innerText = symbol;

  try {
    const response = await fetch(
      `https://www.alphavantage.co/query?function=TIME_SERIES_INTRADAY&symbol=${symbol}&interval=5min&apikey=${API_KEY}`
    );

    const data = await response.json();
    const timeSeries = data["Time Series (5min)"];

    if (!timeSeries) {
      alert("API limit reached or invalid symbol.");
      return;
    }

    const times = Object.keys(timeSeries).slice(0, 30).reverse();
    chartData = times.map(t => parseFloat(timeSeries[t]["4. close"]));

    const latest = chartData[chartData.length - 1];
    const previous = chartData[chartData.length - 2];
    const changePercent = ((latest - previous) / previous * 100).toFixed(2);

    document.getElementById("stockPrice").innerText = latest.toFixed(2);

    const changeElement = document.getElementById("stockChange");
    changeElement.innerText = changePercent + "%";
    changeElement.className = changePercent >= 0 ? "change green" : "change red";

    animateChart();

  } catch (err) {
    console.error(err);
  }
}

function animateChart() {
  const canvas = document.getElementById("chartCanvas");
  const ctx = canvas.getContext("2d");

  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const max = Math.max(...chartData);
  const min = Math.min(...chartData);

  let i = 0;

  function draw() {
    if (i >= chartData.length) return;

    ctx.strokeStyle = "#0ff";
    ctx.lineWidth = 2;
    ctx.beginPath();

    for (let j = 0; j <= i; j++) {
      const x = (canvas.width / chartData.length) * j;
      const y = canvas.height - ((chartData[j] - min) / (max - min)) * canvas.height;

      if (j === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.stroke();
    i++;
    requestAnimationFrame(draw);
  }

  draw();
}

// Auto refresh every 60 seconds
setInterval(() => {
  const symbol = document.getElementById("stockInput").value;
  if (symbol) getStock();
}, 60000);
