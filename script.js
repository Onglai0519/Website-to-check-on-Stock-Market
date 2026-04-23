// Reference to Chart.js instance
let chart;
let customAnnotations = [];
let drawingMode = false;
let drawPoints = [];
let previewLine = null;

// Add a comprehensive stockMap for popular companies
const stockMap = {
  "tesla": "TSLA",
  "google": "GOOGL",
  "alphabet": "GOOGL",
  "apple": "AAPL",
  "nvidia": "NVDA",
  "microsoft": "MSFT",
  "disney": "DIS",
  "meta": "META",
  "facebook": "META",
  "amazon": "AMZN",
  "netflix": "NFLX",
  "intel": "INTC",
  "amd": "AMD",
  "paypal": "PYPL",
  "adobe": "ADBE",
  "coca cola": "KO",
  "coca-cola": "KO",
  "pepsi": "PEP",
  "starbucks": "SBUX",
  "boeing": "BA",
  "nike": "NKE",
  "mcdonalds": "MCD",
  "mcdonald's": "MCD",
  "visa": "V",
  "mastercard": "MA",
  "wal-mart": "WMT",
  "wal mart": "WMT",
  "exxon": "XOM",
  "chevron": "CVX",
  "pfizer": "PFE",
  "johnson & johnson": "JNJ",
  "johnson and johnson": "JNJ",
  "uber": "UBER",
  "lyft": "LYFT",
  "ford": "F",
  "gm": "GM",
  "general motors": "GM",
  "shell": "SHEL",
  "oracle": "ORCL",
  "ibm": "IBM",
  "at&t": "T",
  "att": "T",
  "verizon": "VZ",
  "zoom": "ZM",
  "shopify": "SHOP",
  "salesforce": "CRM",
  "qualcomm": "QCOM",
  "broadcom": "AVGO",
  "costco": "COST",
  "target": "TGT",
  "procter & gamble": "PG",
  "procter and gamble": "PG",
  "unitedhealth": "UNH",
  "united health": "UNH",
  "abbvie": "ABBV",
  "merck": "MRK",
  "cisco": "CSCO",
  "booking": "BKNG",
  "booking holdings": "BKNG",
  // More US stocks
  "berkshire hathaway": "BRK.B",
  "berkshire": "BRK.B",
  "berkshire hathaway a": "BRK.A",
  "berkshire hathaway b": "BRK.B",
  "jpmorgan": "JPM",
  "jpmorgan chase": "JPM",
  "bank of america": "BAC",
  "wells fargo": "WFC",
  "citigroup": "C",
  "goldman sachs": "GS",
  "morgan stanley": "MS",
  "blackrock": "BLK",
  "charles schwab": "SCHW",
  "american express": "AXP",
  "home depot": "HD",
  "lowe's": "LOW",
  "lockheed martin": "LMT",
  "raytheon": "RTX",
  "conocophillips": "COP",
  "phillips 66": "PSX",
  "lucid": "LCID",
  "rivian": "RIVN",
  "airbnb": "ABNB",
  "marriott": "MAR",
  "hilton": "HLT",
  "delta": "DAL",
  "american airlines": "AAL",
  "southwest": "LUV",
  "alaska air": "ALK",
  "fedex": "FDX",
  "ups": "UPS",
  "3m": "MMM",
  "dupont": "DD",
  "caterpillar": "CAT",
  "deere": "DE",
  "intuit": "INTU",
  "autodesk": "ADSK",
  "discover": "DFS",
  "t-mobile": "TMUS",
  "warner bros": "WBD",
  "paramount": "PARA",
  "comcast": "CMCSA",
  "fox": "FOXA",
  "news corp": "NWSA",
  "new york times": "NYT",
  "gilead": "GILD",
  "amgen": "AMGN",
  "regeneron": "REGN",
  "biogen": "BIIB",
  "moderna": "MRNA",
  "biontech": "BNTX",
  "eli lilly": "LLY",
  "abbott": "ABT",
  "medtronic": "MDT",
  "boston scientific": "BSX",
  "illumina": "ILMN",
  "edwards lifesciences": "EW",
  "centene": "CNC",
  "cigna": "CI",
  "aetna": "CVS",
  "anthem": "ELV",
  "humana": "HUM",
  "molina": "MOH",
  "united rentals": "URI",
  "waste management": "WM",
  "republic services": "RSG",
  "dominion energy": "D",
  "duke energy": "DUK",
  "next era energy": "NEE",
  "southern company": "SO",
  "pg&e": "PCG",
  "con edison": "ED",
  "exelon": "EXC",
  "public service enterprise": "PEG",
  "firstenergy": "FE",
  "nrg energy": "NRG"
};

// TwelveData API key
const apiKey = "5e9165f4563a45c09361c26fc8e25920";
// Cache DOM elements
document.addEventListener("DOMContentLoaded", function() {
  document.getElementById('searchBtn').addEventListener('click', enhancedLoadStock);
  const searchBtn = document.getElementById('searchBtn');
  const noteBtn   = document.getElementById('noteBtn');
  const drawBtn   = document.getElementById('drawBtn');
  const clearBtn  = document.getElementById('clearBtn');
  const resetZoom = document.getElementById('resetZoom');

  // Add event listeners for indicator toggle buttons
  document.getElementById('priceBtn').addEventListener('click', () => toggleIndicator('Close'));
  document.getElementById('maBtn').addEventListener('click', () => toggleIndicator('MA (4)'));
  document.getElementById('rsiBtn').addEventListener('click', () => toggleIndicator('RSI (14)'));
  document.getElementById('macdBtn').addEventListener('click', () => toggleIndicator('MACD'));
  document.getElementById('volumeBtn').addEventListener('click', () => toggleIndicator('Volume'));
  document.getElementById('trendBtn').addEventListener('click', () => toggleIndicator('Regression'));

  searchBtn.addEventListener('click', enhancedLoadStock);
  noteBtn.addEventListener('click', addNoteToChart);
  drawBtn.addEventListener('click', enableLineDrawing);
  clearBtn.addEventListener('click', clearCustomLines);
  resetZoom.addEventListener('click', () => chart?.resetZoom());

  document.getElementById('stockSymbol').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') enhancedLoadStock();
  });

  // Draw tools logic
  const chartCanvas = document.getElementById('stockChart');
  const drawToolbox = document.getElementById('drawToolbox');

  function enableLineDrawing() {
    drawingMode = true;
    drawPoints = [];
    chartCanvas.classList.add('chart-drawing-mode');
    addPreviewLine(null, null);
  }

  function disableLineDrawing() {
    drawingMode = false;
    drawPoints = [];
    chartCanvas.classList.remove('chart-drawing-mode');
    removePreviewLine();
  }

  function addPreviewLine(x, y) {
    if (!chart) return;
    removePreviewLine();
    if (drawPoints.length === 1 && x !== null && y !== null) {
      previewLine = {
        type: 'line',
        xMin: drawPoints[0].x,
        xMax: x,
        yMin: drawPoints[0].y,
        yMax: y,
        borderColor: '#888',
        borderWidth: 2,
        borderDash: [6, 6],
        label: { enabled: false }
      };
      chart.options.plugins.annotation.annotations.previewLine = previewLine;
      chart.update('none');
    }
  }

  function removePreviewLine() {
    if (chart && chart.options.plugins.annotation.annotations.previewLine) {
      delete chart.options.plugins.annotation.annotations.previewLine;
      chart.update('none');
    }
    previewLine = null;
  }

  chartCanvas.addEventListener('click', function (evt) {
    if (!drawingMode || !chart) return;
    const points = chart.getElementsAtEventForMode(evt, 'nearest', { intersect: false }, true);
    if (!points.length) return;
    const lineColor = document.getElementById('customColor').value;
    const datasetLabel = document.getElementById('drawDataset').value;
    // Find the dataset index
    const datasetIdx = chart.data.datasets.findIndex(d => d.label === datasetLabel);
    if (datasetIdx === -1) return;
    const idx = points[0].index;
    const xLabel = chart.data.labels[idx];
    const yValue = chart.data.datasets[datasetIdx].data[idx];
    drawPoints.push({ x: xLabel, y: yValue, idx });

    if (drawPoints.length === 2) {
      const customLabel = document.getElementById('customLabel').value || 'Custom Line';
      customAnnotations.push({
        type: 'line',
        xMin: drawPoints[0].x,
        xMax: drawPoints[1].x,
        yMin: drawPoints[0].y,
        yMax: drawPoints[1].y,
        borderColor: lineColor,
        borderWidth: 1.2,
        borderDash: getLineDash(),
        label: {
          content: customLabel,
          enabled: true,
          position: 'center',
          backgroundColor: 'rgba(0,0,0,0.7)',
          color: '#fff',
          font: { size: 10 }
        }
      });
      drawPoints = [];
      disableLineDrawing();
      updateAnnotations(chart, chart.data.labels, chart.data.datasets[0].data, chart.data.datasets.find(d => d.label === 'Regression').data);
    }
  });

  chartCanvas.addEventListener('mousemove', function(evt) {
    if (!drawingMode || !chart || drawPoints.length !== 1) return;
    const rect = chartCanvas.getBoundingClientRect();
    const points = chart.getElementsAtEventForMode(evt, 'nearest', { intersect: false }, true);
    if (!points.length) return;
    const idx = points[0].index;
    const xLabel = chart.data.labels[idx];
    const datasetLabel = document.getElementById('drawDataset').value;
    const datasetIdx = chart.data.datasets.findIndex(d => d.label === datasetLabel);
    if (datasetIdx === -1) return;
    const yValue = chart.data.datasets[datasetIdx].data[idx];
    addPreviewLine(xLabel, yValue);
  });

  function getLineDash() {
    const style = document.getElementById('lineStyle').value;
    if (style === 'dashed') return [8, 6];
    if (style === 'dotted') return [2, 6];
    return [];
  }

  // Disable drawing mode if user clicks outside chart or toolbox
  window.addEventListener('click', function(e) {
    if (!drawingMode) return;
    if (!chartCanvas.contains(e.target) && !drawToolbox.contains(e.target)) {
      disableLineDrawing();
    }
  }, true);

  // Expose for use in other functions
  window.enableLineDrawing = enableLineDrawing;
  window.disableLineDrawing = disableLineDrawing;

  // --- Autocomplete for search bar ---
  const stockInput = document.getElementById('stockSymbol');
  const autocompleteList = document.getElementById('autocomplete-list');
  let autocompleteItems = [];
  let currentFocus = -1;

  stockInput.addEventListener('input', function() {
    const val = this.value.trim().toLowerCase();
    autocompleteList.innerHTML = '';
    currentFocus = -1;
    if (!val) {
      autocompleteList.style.display = 'none';
      return;
    }
    // Get all company names that start with the input
    const matches = Object.keys(stockMap).filter(name => name.startsWith(val));
    if (matches.length === 0) {
      autocompleteList.style.display = 'none';
      return;
    }
    matches.slice(0, 12).forEach(name => {
      const item = document.createElement('div');
      item.className = 'autocomplete-item';
      item.textContent = name.charAt(0).toUpperCase() + name.slice(1);
      item.addEventListener('mousedown', function(e) {
        e.preventDefault();
        stockInput.value = name;
        autocompleteList.style.display = 'none';
      });
      autocompleteList.appendChild(item);
    });
    autocompleteList.style.display = 'block';
  });

  stockInput.addEventListener('keydown', function(e) {
    autocompleteItems = autocompleteList.querySelectorAll('.autocomplete-item');
    if (!autocompleteItems.length) return;
    if (e.key === 'ArrowDown') {
      currentFocus++;
      addActive();
      e.preventDefault();
    } else if (e.key === 'ArrowUp') {
      currentFocus--;
      addActive();
      e.preventDefault();
    } else if (e.key === 'Enter') {
      if (currentFocus > -1) {
        e.preventDefault();
        autocompleteItems[currentFocus].dispatchEvent(new Event('mousedown'));
      }
    }
  });

  function addActive() {
    if (!autocompleteItems.length) return;
    removeActive();
    if (currentFocus >= autocompleteItems.length) currentFocus = 0;
    if (currentFocus < 0) currentFocus = autocompleteItems.length - 1;
    autocompleteItems[currentFocus].classList.add('active');
    autocompleteItems[currentFocus].scrollIntoView({ block: 'nearest' });
  }
  function removeActive() {
    autocompleteItems.forEach(item => item.classList.remove('active'));
  }
  document.addEventListener('click', function(e) {
    if (!autocompleteList.contains(e.target) && e.target !== stockInput) {
      autocompleteList.style.display = 'none';
    }
  });
});

const exchangeLogos = {
  NASDAQ: "https://upload.wikimedia.org/wikipedia/commons/5/5a/NASDAQ_Logo.svg",
  NYSE: "https://upload.wikimedia.org/wikipedia/commons/a/a9/NYSE_Logo.svg",
  KRX: "https://upload.wikimedia.org/wikipedia/commons/4/43/KRX_logo.png",
  HKEX: "https://upload.wikimedia.org/wikipedia/commons/d/d7/HKEX_logo.png",
  KLSE: "https://upload.wikimedia.org/wikipedia/commons/5/51/Bursa_Malaysia_logo.png",
  // add more if you want
};

function showLoading(show = true, company = "", exchange = "") {
  const loading = document.getElementById('loadingIndicator');
  if (show) {
    let html = '';
    let logoUrl = "";

    // Try to use a CDN or a generic finance/exchange icon as fallback
    if (exchange) {
      // Try to match a generic pattern if possible (this may need refinement)
      logoUrl = `https://logo.clearbit.com/${exchange.toLowerCase()}.com`;
    }

    if (company) {
      html += `<strong>Searching:</strong> ${company}`;
      if (exchange) {
        html += ` <img src="${logoUrl}" alt="${exchange}" style="height:28px;vertical-align:middle;margin-left:8px;" onerror="this.style.display='none'">`;
      }
    } else {
      html = "Loading stock data...";
    }
    loading.innerHTML = `<div class="spinner"></div>${html}`;
    loading.classList.add('show');
  } else {
    loading.classList.remove('show');
    loading.innerHTML = `<div class="spinner"></div>Loading stock data...`;
  }
}

// ----------------------------------------------------------------------------
// 1) Try to resolve a "company name" (e.g. "Tesla") into a real ticker (e.g. "TSLA")
// ----------------------------------------------------------------------------
async function resolveCompanyToSymbol(name) {
  // 1) manual map check (if you have stockMap defined earlier)
  const lower = name.toLowerCase();
  if (typeof stockMap !== "undefined" && stockMap[lower]) {
    return stockMap[lower];
  }

  // 2) try symbol_search on various exchanges
  const exchanges = ["", "KRX", "HKEX", "KLSE"];
  for (let ex of exchanges) {
    // build URL
    let url = `https://api.twelvedata.com/symbol_search?symbol=${encodeURIComponent(name)}&apikey=${apiKey}`;
    if (ex) url += `&exchange=${ex}`;
    try {
      const res  = await fetch(url);
      const json = await res.json();
      if (json.data && json.data.length > 0) {
        return json.data[0].symbol;
      }
    } catch (err) {
      console.warn(`symbol_search failed on ${ex||"Global"}:`, err);
    }
  }

  // 3) fallback — no results anywhere
  alert(`No symbol found for "${name}". Using "${name.toUpperCase()}" as-is.`);
  return name.toUpperCase();
}
// ----------------------------------------------------------------------------
// 2) Called when the user clicks "Search"
// ----------------------------------------------------------------------------
async function enhancedLoadStock() {
  const rawInput = document.getElementById("stockSymbol").value.trim();
  if (!rawInput) {
    alert("Please type a ticker (e.g. AAPL) or a company name (e.g. Tesla).");
    return;
  }

  // Use resolveCompanyToSymbol to get the correct symbol (from stockMap or API)
  const symbol = await resolveCompanyToSymbol(rawInput);
  document.getElementById("stockSymbol").value = symbol;

  // Try to get company name from stockMap
  let companyName = null;
  for (const [name, sym] of Object.entries(stockMap)) {
    if (sym.toUpperCase() === symbol.toUpperCase()) {
      companyName = name.charAt(0).toUpperCase() + name.slice(1);
      break;
    }
  }
  // Show loading indicator with name and symbol
  const loadingText = document.getElementById('loadingText');
  if (companyName) {
    loadingText.textContent = `Loading stock data for ${companyName} (${symbol})...`;
  } else {
    loadingText.textContent = `Loading stock data for ${symbol}...`;
  }

  loadStock(symbol);
}

// ----------------------------------------------------------------------------
// 3) Fetch from the TwelveData time_series endpoint and draw the chart
// ----------------------------------------------------------------------------
function loadStock(symbol) {
  fetch(
    `https://api.twelvedata.com/time_series?symbol=${symbol}&interval=1day&outputsize=100&apikey=${apiKey}`
  )
    .then((res) => res.json())
    .then((apiData) => {
      if (!apiData.values || apiData.status === "error") {
        throw new Error("API returned no data for " + symbol);
      }

      // Format into [{ date, close, volume }, …], oldest→newest
      const formatted = apiData.values
        .slice()
        .reverse()
        .map((d) => ({
          date: d.datetime,
          close: parseFloat(d.close),
          volume: parseInt(d.volume || "0", 10),
        }));

      if (formatted.length === 0) {
        alert("No valid data returned by the API.");
        return;
      }

      renderChart(formatted);

      // After loading, show only company name or symbol
      let companyName = null;
      for (const [name, sym] of Object.entries(stockMap)) {
        if (sym.toUpperCase() === symbol.toUpperCase()) {
          companyName = name.charAt(0).toUpperCase() + name.slice(1);
          break;
        }
      }
      const loadingText = document.getElementById('loadingText');
      if (companyName) {
        loadingText.textContent = companyName;
      } else {
        loadingText.textContent = symbol;
      }
    })
    .catch((err) => {
      console.error(err);
      alert("Stock data not found via API.");
    });
}

// ----------------------------------------------------------------------------
// 4) Draw a multi-axis Chart.js plot (close, MA, RSI, MACD, volume, regression)
// ----------------------------------------------------------------------------
function renderChart(data) {
  const labels = data.map((d) => d.date);
  const prices = data.map((d) => d.close);
  const volume = data.map((d) => d.volume);
   // —— SUMMARY METRICS —— 
  const high    = Math.max(...prices);
  const low     = Math.min(...prices);
  const average = prices.reduce((sum, p) => sum + p, 0) / prices.length;
  document.getElementById("highPrice").  innerText = high.toFixed(2);
  document.getElementById("lowPrice").   innerText = low.toFixed(2);
  document.getElementById("avgPrice").   innerText = average.toFixed(2);

  // 4-period moving average
  const ma = prices.map((_, i, arr) =>
    i < 4 ? null : arr.slice(i - 4, i).reduce((a, b) => a + b, 0) / 4
  );

  // RSI (period = 14)
  const rsi = calcRSI(prices, 14);

  // MACD (12, 26, 9)
  const macdData = calcMACD(prices);

  // Regression (linear trend line)
  const regressionLine = linearRegression(prices);

  // Update summary text
  document.getElementById("latestClose").innerText = prices.at(-1).toFixed(2);
  document.getElementById("latestMA").innerText = ma.at(-1)?.toFixed(2) || "-";
  document.getElementById("latestDate").innerText = labels.at(-1);

  // If a Chart already exists, destroy it before drawing a new one
  if (chart) {
    chart.destroy();
  }

  const ctx = document.getElementById("stockChart").getContext("2d");

  // Y-axis display settings for RSI / MACD / Volume
  const rsiVisible = {
    beginAtZero: true,
    min: 0,
    max: 100,
    display: true,
    position: "right",
    offset: true,
    title: { display: true, text: "RSI" },
    grid: { drawOnChartArea: false },
    ticks: { display: false },
  };
  const macdVisible = {
    beginAtZero: false,
    display: true,
    position: "right",
    offset: true,
    title: { display: true, text: "MACD" },
    grid: { drawOnChartArea: false },
    ticks: { display: false },
  };
  const volumeVisible = {
    beginAtZero: true,
    display: true,
    position: "right",
    offset: true,
    stacked: true,
    suggestedMax: 200_000_000,
    title: { display: true, text: "Volume" },
    grid: { drawOnChartArea: false },
  };

  // Register Chart.js plugins explicitly (for Chart.js v3+)
  if (window.Chart && window.Chart.register) {
    Chart.register(
      window.ChartZoom ? window.ChartZoom : window['chartjs-plugin-zoom'],
      window.ChartAnnotation ? window.ChartAnnotation : window['chartjs-plugin-annotation']
    );
  }

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Close",
          data: prices,
          borderColor: "#00e5ff",
          yAxisID: "y",
          borderWidth: 3,
          tension: 0.3,
          pointRadius: 3,
          pointHoverRadius: 6,
          pointHoverBorderWidth: 2,
          pointHoverBackgroundColor: "#00e5ff",
          pointHoverBorderColor: "#00e5ff",
          pointStyle: "circle",
        },
        {
          label: "MA (4)",
          data: ma,
          borderColor: "#ffe600",
          yAxisID: "y",
          borderWidth: 3,
          tension: 0.3,
          pointRadius: 3,
          pointHoverRadius: 6,
          pointHoverBorderWidth: 2,
          pointHoverBackgroundColor: "#ffe600",
          pointHoverBorderColor: "#ffe600",
          pointStyle: "circle",
        },
        {
          label: "RSI (14)",
          data: rsi,
          borderColor: "#00ff90",
          backgroundColor: "rgba(0, 255, 145, 0.69)",
          borderWidth: 3,
          pointRadius: 3,
          pointHoverRadius: 6,
          pointHoverBorderWidth: 2,
          pointHoverBackgroundColor: "#00ff90",
          pointHoverBorderColor: "#00ff90",
          pointStyle: "circle",
          yAxisID: "rsi",
          tension: 0.3,
        },
        {
          label: "MACD",
          data: macdData.macd,
          borderColor: "#ff3ec8",
          borderWidth: 2.5,
          pointRadius: 3,
          pointHoverRadius: 6,
          pointHoverBorderWidth: 2,
          pointHoverBackgroundColor: "#ff3ec8",
          pointHoverBorderColor: "#ff3ec8",
          pointStyle: "circle",
          yAxisID: "macd",
          tension: 0.3,
        },
        {
          label: "Signal",
          data: macdData.signal,
          borderColor: "#b388ff",
          borderWidth: 2.5,
          pointRadius: 3,
          pointHoverRadius: 6,
          pointHoverBorderWidth: 2,
          pointHoverBackgroundColor: "#b388ff",
          pointHoverBorderColor: "#b388ff",
          pointStyle: "circle",
          yAxisID: "macd",
          tension: 0.3,
        },
        {
          label: "Volume",
          data: volume,
          borderColor: "#ff9100",
          backgroundColor: "rgba(255,155,5,0.5)",
          yAxisID: "volume",
          type: "bar",
        },
        {
          label: "Regression",
          data: regressionLine,
          borderColor: "#ff1744",
          yAxisID: "y",
          borderDash: [5, 5],
          tension: 0.3,
          borderWidth: 3,
          pointRadius: 3,
          pointHoverRadius: 6,
          pointHoverBorderWidth: 2,
          pointHoverBackgroundColor: "#ff1744",
          pointHoverBorderColor: "#ff1744",
          pointStyle: "circle",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        // Primary (price) axis on left
        y: {
          beginAtZero: false,
          position: "left",
          title: { display: true, text: "Price (USD)" },
        },
        rsi: rsiVisible,
        macd: macdVisible,
        volume: volumeVisible,
      },
      plugins: {
        legend: {
          labels: {
            font: { size: 12 },
            boxWidth: 20,
            padding: 15,
            usePointStyle: true,
          },
        },
        tooltip: {
          mode: "index",
          intersect: false,
        },
        zoom: {
          pan: {
            enabled: true,
            mode: 'xy',
            modifierKey: 'shift',
            threshold: 2,
          },
          zoom: {
            wheel: { enabled: true },
            pinch: { enabled: true },
            mode: 'xy',
            limits: {
              x: { minRange: 10 },
              y: { minRange: 10 },
            },
          },
        },
        annotation: {
          annotations: {
            buyLine: {
              type: "line",
              yMin: prices[0],
              yMax: prices[0],
              borderColor: "green",
              borderWidth: 2,
              label: {
                content: "Buy Zone",
                enabled: true,
                backgroundColor: "black",
                color: "white",
                font: { size: 10 },
              },
            },
            sellLine: {
              type: "line",
              yMin: prices.at(-1),
              yMax: prices.at(-1),
              borderColor: "red",
              borderWidth: 2,
              label: {
                content: "Sell Zone",
                enabled: true,
                backgroundColor: "black",
                color: "white",
                font: { size: 10 },
              },
            },
          },
        },
      },
      interaction: {
        mode: "nearest",
        axis: "x",
        intersect: false,
      },
    },
    plugins: [
      Chart.registry.getPlugin("zoom"),
      Chart.registry.getPlugin("annotation"),
    ],
  });
}

// --------------------------------------------------
// 5) Helper functions for RSI, MACD, Regression, etc.
// --------------------------------------------------
function avg(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function calcRSI(closes, period) {
  let gains = [],
    losses = [],
    rsi = [];
  for (let i = 1; i < closes.length; i++) {
    let diff = closes[i] - closes[i - 1];
    gains.push(diff > 0 ? diff : 0);
    losses.push(diff < 0 ? -diff : 0);
  }
  for (let i = 0; i < closes.length; i++) {
    if (i < period) {
      rsi.push(null);
    } else {
      let avgGain = avg(gains.slice(i - period, i));
      let avgLoss = avg(losses.slice(i - period, i)) || 1; // avoid divide-by-zero
      let rs = avgGain / avgLoss;
      rsi.push(100 - 100 / (1 + rs));
    }
  }
  return rsi;
}

function calcEMA(prices, period) {
  const k = 2 / (period + 1);
  let ema = [prices[0]];
  for (let i = 1; i < prices.length; i++) {
    ema.push(prices[i] * k + ema[i - 1] * (1 - k));
  }
  return ema;
}

function calcMACD(prices) {
  const ema12 = calcEMA(prices, 12);
  const ema26 = calcEMA(prices, 26);
  const macd = ema12.map((v, i) => v - ema26[i]);
  const signal = calcEMA(macd, 9);
  return { macd, signal };
}

function linearRegression(values) {
  const n = values.length;
  const sumX = (n * (n - 1)) / 2;
  const sumX2 = (n * (n - 1) * (2 * n - 1)) / 6;
  const sumY = values.reduce((a, b) => a + b, 0);
  const sumXY = values.map((y, x) => x * y).reduce((a, b) => a + b);
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  return values.map((_, x) => slope * x + intercept);
}

// Update chart rendering to use dynamic annotations (hook inside renderChart)
function updateAnnotations(chart, labels, prices, regressionLine) {
  const annotations = {
    buyLine: {
      type: "line",
      yMin: prices[0],
      yMax: prices[0],
      borderColor: "green",
      borderWidth: 2,
      label: {
        content: "Buy Zone",
        enabled: true,
        backgroundColor: "black",
        color: "white",
        font: { size: 10 }
      }
    },
    sellLine: {
      type: "line",
      yMin: prices.at(-1),
      yMax: prices.at(-1),
      borderColor: "red",
      borderWidth: 2,
      label: {
        content: "Sell Zone",
        enabled: true,
        backgroundColor: "black",
        color: "white",
        font: { size: 10 }
      }
    },
    regressionPrediction: {
      type: "point",
      xValue: labels.at(-1),
      yValue: regressionLine.at(-1),
      backgroundColor: "red",
      radius: 6,
      label: {
        content: "Predicted",
        enabled: true,
        position: "top"
      }
    }
  };

  customAnnotations.forEach((ann, i) => {
    annotations[`custom_${i}`] = ann;
  });

  chart.options.plugins.annotation.annotations = annotations;
  chart.update();
}

function clearCustomLines() {
  customAnnotations = [];
  if (chart) {
    chart.destroy();
    enhancedLoadStock();
  }
}

function addNoteToChart() {
  const noteDate = document.getElementById("noteDate").value;
  const text = document.getElementById("noteText").value;
  if (!noteDate || !text) {
    alert("Please select a date and write a note.");
    return;
  }
  const idx = chart.data.labels.indexOf(noteDate);
if (idx === -1) {
  alert("No data point for " + noteDate);
  return;
}
const noteY = chart.data.datasets[0].data[idx];

  const color = document.getElementById("customColor").value || "black";
    customAnnotations.push({
    type: 'point',
    xValue: noteDate,
    yValue: noteY,             // the price you just looked up
    backgroundColor: color,
    radius: 6,
    label: {
    content: text,
    enabled: true,
    position: 'top',
    backgroundColor: color,
    color: '#fff'
  }
});


  updateAnnotations(chart, chart.data.labels, chart.data.datasets[0].data, chart.data.datasets.find(d => d.label === "Regression").data);
}

// Function to toggle indicator visibility
function toggleIndicator(label) {
  if (!chart) return;
  
  const dataset = chart.data.datasets.find(d => d.label === label);
  if (dataset) {
    dataset.hidden = !dataset.hidden;
    chart.update();
  }
}