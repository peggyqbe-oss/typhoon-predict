'use strict';

// ===== 全域狀態 =====
let charts = {};
let refreshTimer = null;
let countdownTimer = null;
let nextRefreshAt = null;
let refreshIntervalSec = 1800; // 預設 30 分鐘

// ===== 初始化 =====
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initOverview();
  initCountyTab();
  initTimeline();
  initPredict();
  initLiveTab();
});

// ===== Tab 切換 =====
function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    });
  });
}

// ===== 資料處理工具（使用 getAllTyphoonData 以含 localStorage 記錄）=====
function getCountyDays() {
  const counts = {};
  ALL_COUNTIES.forEach(c => counts[c] = 0);
  getAllTyphoonData().forEach(ev => {
    ev.counties.forEach(c => { if (counts[c] !== undefined) counts[c]++; });
  });
  return counts;
}

function getMonthDistribution() {
  const months = new Array(12).fill(0);
  getAllTyphoonData().forEach(ev => {
    const m = parseInt(ev.date.split('-')[1]) - 1;
    months[m]++;
  });
  return months;
}

function getYearStats() {
  const years = {};
  getAllTyphoonData().forEach(ev => {
    if (!years[ev.year]) years[ev.year] = { typhoons: new Set(), totalCountyDays: 0 };
    years[ev.year].typhoons.add(ev.typhoon);
    years[ev.year].totalCountyDays += ev.counties.length;
  });
  return years;
}

function getCountyRegionClass(county) {
  if (["台北市","新北市","基隆市","桃園市","新竹市","新竹縣"].includes(county)) return "north";
  if (["苗栗縣","台中市","彰化縣","南投縣","雲林縣"].includes(county)) return "central";
  if (["嘉義市","嘉義縣","台南市","高雄市","屏東縣"].includes(county)) return "south";
  if (["宜蘭縣","花蓮縣","台東縣"].includes(county)) return "east";
  return "islands";
}

// ===== 總覽分析 =====
function initOverview() {
  const countyDays = getCountyDays();
  const yearStats = getYearStats();
  const months = getMonthDistribution();
  const allData = getAllTyphoonData();

  const typhoonNames = new Set(allData.map(e => e.typhoon + e.year));
  document.getElementById('total-typhoons').textContent = typhoonNames.size;

  const totalCountyDays = Object.values(countyDays).reduce((a, b) => a + b, 0);
  document.getElementById('total-records').textContent = totalCountyDays.toLocaleString();

  const mostAffected = Object.entries(countyDays).sort((a, b) => b[1] - a[1])[0];
  document.getElementById('most-affected').textContent =
    mostAffected[0].replace('市','').replace('縣','') + ` (${mostAffected[1]}天)`;

  const peakMonthIdx = months.indexOf(Math.max(...months));
  const monthNames = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
  document.getElementById('peak-month').textContent = monthNames[peakMonthIdx];

  // 各縣市放假天數
  const sortedCounties = Object.entries(countyDays).sort((a, b) => b[1] - a[1]);
  const regionColors = sortedCounties.map(([c]) => ({
    north: '#3b82f6', central: '#10b981', south: '#f59e0b',
    east: '#8b5cf6', islands: '#ef4444'
  }[getCountyRegionClass(c)]));

  destroyChart('countyBar');
  charts.countyBar = new Chart(document.getElementById('countyBarChart'), {
    type: 'bar',
    data: {
      labels: sortedCounties.map(([c]) => c),
      datasets: [{ label: '放假天數', data: sortedCounties.map(([, v]) => v), backgroundColor: regionColors, borderRadius: 4 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${ctx.raw} 天` } } },
      scales: { x: { ticks: { font: { size: 11 }, maxRotation: 45 } }, y: { beginAtZero: true } }
    }
  });

  // 月份分布
  destroyChart('monthPie');
  charts.monthPie = new Chart(document.getElementById('monthPieChart'), {
    type: 'doughnut',
    data: {
      labels: monthNames,
      datasets: [{
        data: months,
        backgroundColor: ['#dbeafe','#bfdbfe','#93c5fd','#60a5fa','#3b82f6','#2563eb',
          '#1d4ed8','#1e40af','#f59e0b','#ef4444','#8b5cf6','#d1d5db'],
        borderWidth: 2, borderColor: '#fff'
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { font: { size: 11 } } },
        tooltip: { callbacks: { label: ctx => ` ${monthNames[ctx.dataIndex]}: ${ctx.raw} 次` } }
      }
    }
  });

  // 年度統計（動態計算年份範圍）
  const minYear = Math.min(...allData.map(e => e.year));
  const maxYear = Math.max(...allData.map(e => e.year));
  const allYears = Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i);

  destroyChart('yearLine');
  charts.yearLine = new Chart(document.getElementById('yearLineChart'), {
    type: 'bar',
    data: {
      labels: allYears,
      datasets: [
        {
          type: 'line', label: '縣市放假天數（總計）',
          data: allYears.map(y => yearStats[y] ? yearStats[y].totalCountyDays : 0),
          borderColor: '#1a6b9a', backgroundColor: 'rgba(26,107,154,0.1)',
          yAxisID: 'y1', tension: 0.3, pointRadius: 5, fill: true,
        },
        {
          label: '颱風事件數',
          data: allYears.map(y => yearStats[y] ? yearStats[y].typhoons.size : 0),
          backgroundColor: 'rgba(232,93,4,0.7)', yAxisID: 'y2', borderRadius: 4,
        }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'top' } },
      scales: {
        y1: { beginAtZero: true, position: 'left', title: { display: true, text: '縣市放假天數' } },
        y2: { beginAtZero: true, position: 'right', title: { display: true, text: '颱風事件' }, grid: { drawOnChartArea: false } }
      }
    }
  });

  // 強度散點圖
  const groupedScatter = {};
  getAllTyphoonData().forEach(ev => {
    if (!groupedScatter[ev.level]) groupedScatter[ev.level] = [];
    groupedScatter[ev.level].push({ x: ev.maxWind, y: ev.counties.length });
  });
  const levelColorMap = { '超強颱風': '#991b1b', '強烈颱風': '#e85d04', '中度颱風': '#ca8a04', '輕度颱風': '#65a30d' };

  destroyChart('scatter');
  charts.scatter = new Chart(document.getElementById('intensityScatterChart'), {
    type: 'scatter',
    data: {
      datasets: Object.entries(groupedScatter).map(([level, pts]) => ({
        label: level, data: pts,
        backgroundColor: levelColorMap[level] + 'bb', borderColor: levelColorMap[level],
        pointRadius: 7, pointHoverRadius: 10,
      }))
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top' },
        tooltip: { callbacks: { label: ctx => `風速 ${ctx.raw.x} m/s，放假 ${ctx.raw.y} 個縣市` } }
      },
      scales: {
        x: { title: { display: true, text: '最大風速 (m/s)' } },
        y: { title: { display: true, text: '放假縣市數' }, beginAtZero: true }
      }
    }
  });
}

function destroyChart(key) {
  if (charts[key]) { charts[key].destroy(); delete charts[key]; }
}

// ===== 縣市分析 =====
let selectedCounty = null;
function initCountyTab() {
  const grid = document.getElementById('countyGrid');
  ALL_COUNTIES.forEach(county => {
    const btn = document.createElement('button');
    btn.className = `county-btn ${getCountyRegionClass(county)}`;
    btn.textContent = county;
    btn.addEventListener('click', () => {
      document.querySelectorAll('.county-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedCounty = county;
      renderCountyDetail(county);
    });
    grid.appendChild(btn);
  });
}

function renderCountyDetail(county) {
  const detail = document.getElementById('countyDetail');
  detail.classList.remove('hidden');
  document.getElementById('countyDetailTitle').textContent = `📍 ${county} 颱風假分析`;

  const events = getAllTyphoonData().filter(ev => ev.counties.includes(county));
  const totalDays = events.length;
  const typhoonCount = new Set(events.map(e => e.typhoon + e.year)).size;
  const avgPerYear = (totalDays / (new Date().getFullYear() - 2009)).toFixed(1);

  document.getElementById('countyStats').innerHTML = `
    <div class="county-stat"><div class="num">${totalDays}</div><div class="lbl">總放假天數</div></div>
    <div class="county-stat"><div class="num">${typhoonCount}</div><div class="lbl">影響颱風數</div></div>
    <div class="county-stat"><div class="num">${avgPerYear}</div><div class="lbl">年均放假天數</div></div>
    <div class="county-stat"><div class="num">${totalDays > 0 ? events.sort((a,b)=>b.maxWind-a.maxWind)[0].typhoon : '-'}</div><div class="lbl">最強影響颱風</div></div>
  `;

  const minYear = 2010, maxYear = new Date().getFullYear();
  const allYears = Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i);
  const yearCounts = {};
  allYears.forEach(y => yearCounts[y] = 0);
  events.forEach(ev => yearCounts[ev.year]++);

  destroyChart('countyYear');
  charts.countyYear = new Chart(document.getElementById('countyYearChart'), {
    type: 'bar',
    data: { labels: allYears, datasets: [{ label: '放假天數', data: allYears.map(y => yearCounts[y]), backgroundColor: '#1a6b9a', borderRadius: 4 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
  });

  const monthCounts = new Array(12).fill(0);
  events.forEach(ev => { monthCounts[parseInt(ev.date.split('-')[1]) - 1]++; });
  destroyChart('countyMonth');
  charts.countyMonth = new Chart(document.getElementById('countyMonthChart'), {
    type: 'radar',
    data: {
      labels: ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'],
      datasets: [{ label: '放假次數', data: monthCounts, backgroundColor: 'rgba(26,107,154,0.2)', borderColor: '#1a6b9a', pointBackgroundColor: '#1a6b9a' }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { r: { beginAtZero: true, ticks: { stepSize: 1 } } } }
  });

  const historyEl = document.getElementById('typhoonHistory');
  historyEl.innerHTML = `<h4>影響 ${county} 的颱風紀錄</h4>`;
  if (events.length === 0) { historyEl.innerHTML += `<p style="color:var(--text-muted)">無放假記錄</p>`; return; }

  const table = document.createElement('table');
  table.className = 'typhoon-table';
  table.innerHTML = `<thead><tr><th>日期</th><th>颱風</th><th>強度</th><th>最大風速</th><th>雨量</th><th>距離</th><th>資料來源</th></tr></thead>`;
  const tbody = document.createElement('tbody');
  [...events].sort((a, b) => b.date.localeCompare(a.date)).forEach(ev => {
    const tr = document.createElement('tr');
    const source = ev.id ? '<span class="source-custom">手動新增</span>' : '<span class="source-official">官方資料</span>';
    tr.innerHTML = `<td>${ev.date}</td><td>${ev.typhoon}</td><td>${ev.level}</td><td>${ev.maxWind} m/s</td><td>${ev.rainfall} mm</td><td>${ev.distance} km</td><td>${source}</td>`;
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  historyEl.appendChild(table);
}

// ===== 時間軸 =====
function initTimeline() {
  const yearSelect = document.getElementById('timelineYear');
  const allYears = [...new Set(getAllTyphoonData().map(e => e.year))].sort((a, b) => b - a);
  allYears.forEach(y => {
    const opt = document.createElement('option');
    opt.value = y; opt.textContent = y + '年';
    yearSelect.appendChild(opt);
  });
  yearSelect.addEventListener('change', renderTimeline);
  document.getElementById('timelineRegion').addEventListener('change', renderTimeline);
  renderTimeline();
}

function renderTimeline() {
  const year = document.getElementById('timelineYear').value;
  const region = document.getElementById('timelineRegion').value;
  const container = document.getElementById('timelineContainer');
  container.innerHTML = '';

  const regionCounties = {
    north: ["台北市","新北市","基隆市","桃園市","新竹市","新竹縣"],
    central: ["苗栗縣","台中市","彰化縣","南投縣","雲林縣"],
    south: ["嘉義市","嘉義縣","台南市","高雄市","屏東縣"],
    east: ["宜蘭縣","花蓮縣","台東縣"],
    islands: ["澎湖縣","金門縣","連江縣"]
  };

  const grouped = {};
  getAllTyphoonData().forEach(ev => {
    if (year !== 'all' && ev.year != year) return;
    let counties = ev.counties;
    if (region !== 'all') counties = counties.filter(c => regionCounties[region]?.includes(c));
    if (counties.length === 0) return;
    const key = ev.typhoon + ev.year;
    if (!grouped[key]) grouped[key] = { ...ev, allDates: [], allCounties: new Set() };
    grouped[key].allDates.push(ev.date);
    counties.forEach(c => grouped[key].allCounties.add(c));
  });

  const byYear = {};
  Object.values(grouped).forEach(ev => {
    if (!byYear[ev.year]) byYear[ev.year] = [];
    byYear[ev.year].push(ev);
  });

  const sortedYears = Object.keys(byYear).sort((a, b) => b - a);
  if (sortedYears.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:3rem">無符合條件的資料</p>';
    return;
  }

  sortedYears.forEach(y => {
    const group = document.createElement('div');
    group.className = 'timeline-year-group';
    const isRecent = y >= 2025;
    group.innerHTML = `<div class="timeline-year-label">${y} 年${isRecent ? ' <span class="new-badge">最新</span>' : ''}</div>`;
    const events = document.createElement('div');
    events.className = 'timeline-events';

    byYear[y].sort((a, b) => b.allDates[0].localeCompare(a.allDates[0])).forEach(ev => {
      const el = document.createElement('div');
      el.className = 'timeline-event' + (ev.id ? ' custom-event' : '');
      const dates = ev.allDates.sort().join('、');
      const countiesArr = [...ev.allCounties];
      el.innerHTML = `
        <div class="te-header">
          <span class="te-name">🌀 ${ev.typhoon}</span>
          <span class="te-date">${dates}</span>
          <span class="te-level ${ev.level}">${ev.level}</span>
          ${ev.id ? '<span class="te-custom">手動新增</span>' : ''}
        </div>
        <div class="te-counties">${countiesArr.map(c => `<span class="te-county-tag">${c}</span>`).join('')}</div>
        <div class="te-stats">風速 ${ev.maxWind} m/s ｜ 雨量 ${ev.rainfall} mm ｜ 最近距離 ${ev.distance} km ｜ 共 ${countiesArr.length} 縣市放假</div>
      `;
      events.appendChild(el);
    });

    group.appendChild(events);
    container.appendChild(group);
  });
}

// ===== 放假預測（手動） =====
function updateWindLabel() {
  document.getElementById('wind-label').textContent = document.getElementById('pred-wind').value + ' m/s';
  autoSetLevel();
}
function updateRainLabel() {
  document.getElementById('rain-label').textContent = document.getElementById('pred-rain').value + ' mm';
}
function updateDistLabel() {
  document.getElementById('dist-label').textContent = document.getElementById('pred-distance').value + ' km';
}
function autoSetLevel() {
  const wind = parseInt(document.getElementById('pred-wind').value);
  const sel = document.getElementById('pred-level');
  if (wind >= 67) sel.value = '超強颱風';
  else if (wind >= 51) sel.value = '強烈颱風';
  else if (wind >= 33) sel.value = '中度颱風';
  else sel.value = '輕度颱風';
}
function initPredict() { updateWindLabel(); updateRainLabel(); updateDistLabel(); }

function runPrediction() {
  const level = document.getElementById('pred-level').value;
  const wind = parseInt(document.getElementById('pred-wind').value);
  const rain = parseInt(document.getElementById('pred-rain').value);
  const distance = parseInt(document.getElementById('pred-distance').value);
  const direction = document.getElementById('pred-direction').value;
  const results = ALL_COUNTIES.map(county => ({
    county, prob: calculateHolidayProbability(county, level, wind, rain, distance, direction),
    region: getCountyRegion(county)
  }));
  renderPredictionResults(results);
}

function getPredBarClass(prob) {
  if (prob >= 0.7) return 'pred-high';
  if (prob >= 0.5) return 'pred-medium-high';
  if (prob >= 0.3) return 'pred-medium';
  if (prob >= 0.15) return 'pred-low';
  return 'pred-very-low';
}

function renderPredictionResults(results, targetGridId = 'predictionMap', targetChartId = 'predictBarChart', targetSectionId = 'predictChartSection') {
  document.querySelector('.predict-hint')?.remove();
  const mapEl = document.getElementById(targetGridId);
  mapEl.classList.remove('hidden');
  mapEl.innerHTML = '';

  const regionLabels = { north: '北部', central: '中部', south: '南部', east: '東部', islands: '離島' };
  ['north','central','south','east','islands'].forEach(region => {
    const regionResults = results.filter(r => r.region === region);
    if (!regionResults.length) return;
    const group = document.createElement('div');
    group.className = 'region-group';
    group.innerHTML = `<div class="region-label">${regionLabels[region]}</div>`;
    regionResults.forEach(({ county, prob }) => {
      const pct = Math.round(prob * 100);
      const row = document.createElement('div');
      row.className = 'pred-county-row';
      row.innerHTML = `
        <span class="pred-county-name">${county}</span>
        <div class="pred-bar-wrap">
          <div class="pred-bar ${getPredBarClass(prob)}" style="width: 0%" data-target="${pct}"></div>
        </div>
        <span class="pred-pct">${pct}%</span>
      `;
      group.appendChild(row);
    });
    mapEl.appendChild(group);
  });

  requestAnimationFrame(() => {
    document.querySelectorAll(`#${targetGridId} .pred-bar`).forEach(bar => {
      bar.style.width = bar.dataset.target + '%';
    });
  });

  const chartSection = document.getElementById(targetSectionId);
  if (chartSection) {
    chartSection.classList.remove('hidden');
    const sorted = [...results].sort((a, b) => b.prob - a.prob);
    const colors = sorted.map(r => {
      const p = r.prob;
      if (p >= 0.7) return '#ef4444';
      if (p >= 0.5) return '#f97316';
      if (p >= 0.3) return '#f59e0b';
      if (p >= 0.15) return '#22c55e';
      return '#94a3b8';
    });
    destroyChart('predictBar');
    charts.predictBar = new Chart(document.getElementById(targetChartId), {
      type: 'bar',
      data: {
        labels: sorted.map(r => r.county),
        datasets: [{ label: '放假機率 (%)', data: sorted.map(r => Math.round(r.prob * 100)), backgroundColor: colors, borderRadius: 4 }]
      },
      options: {
        responsive: true, maintainAspectRatio: false, indexAxis: 'y',
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` 放假機率：${ctx.raw}%` } } },
        scales: { x: { min: 0, max: 100, title: { display: true, text: '機率 (%)' } }, y: { ticks: { font: { size: 12 } } } }
      }
    });
  }
}

// ===== 即時追蹤 =====
function initLiveTab() {
  initAdminAuth();

  const savedKey = localStorage.getItem('cwa_api_key');
  if (savedKey) {
    document.getElementById('cwaApiKey').value = savedKey;
    activateLiveMode(savedKey);
  }
}

function saveApiKey() {
  const key = document.getElementById('cwaApiKey').value.trim();
  if (!key) { alert('請輸入 API 金鑰'); return; }
  localStorage.setItem('cwa_api_key', key);
  activateLiveMode(key);
}

function resetApiKey() {
  clearInterval(refreshTimer);
  clearInterval(countdownTimer);
  localStorage.removeItem('cwa_api_key');
  document.getElementById('liveSetupCard').classList.remove('hidden');
  document.getElementById('liveStatusBar').classList.add('hidden');
  document.getElementById('typhoonStatusCard').classList.add('hidden');
}

function activateLiveMode(key) {
  document.getElementById('liveSetupCard').classList.add('hidden');
  document.getElementById('liveStatusBar').classList.remove('hidden');
  document.getElementById('typhoonStatusCard').classList.remove('hidden');
  fetchTyphoonData(key);
  scheduleRefresh(key);
}

function setRefreshInterval() {
  refreshIntervalSec = parseInt(document.getElementById('refreshInterval').value);
  const key = localStorage.getItem('cwa_api_key');
  if (key) scheduleRefresh(key);
}

function scheduleRefresh(key) {
  clearInterval(refreshTimer);
  clearInterval(countdownTimer);
  nextRefreshAt = Date.now() + refreshIntervalSec * 1000;
  refreshTimer = setInterval(() => fetchTyphoonData(key), refreshIntervalSec * 1000);
  countdownTimer = setInterval(updateCountdown, 1000);
}

function updateCountdown() {
  const el = document.getElementById('nextRefreshText');
  if (!el || !nextRefreshAt) return;
  const secs = Math.max(0, Math.round((nextRefreshAt - Date.now()) / 1000));
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  el.textContent = `下次更新：${m}:${String(s).padStart(2, '0')}`;
}

function fetchNow() {
  const key = localStorage.getItem('cwa_api_key');
  if (!key) return;
  nextRefreshAt = Date.now() + refreshIntervalSec * 1000;
  fetchTyphoonData(key);
}

async function fetchTyphoonData(apiKey) {
  setStatus('loading', '資料更新中...');
  try {
    const url = `https://opendata.cwa.gov.tw/api/v1/rest/datastore/W-C0034-005?Authorization=${apiKey}&format=JSON`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const json = await resp.json();
    if (json.success !== 'true') throw new Error('API 回傳失敗');
    parseCWAResponse(json);
    setStatus('ok', `已連線 ─ 最後更新：${new Date().toLocaleString('zh-TW')}`);
  } catch (err) {
    setStatus('error', `更新失敗：${err.message}。請確認 API 金鑰或網路連線。`);
    showNoTyphoon();
  }
}

function parseCWAResponse(json) {
  try {
    const records = json?.result?.records;
    const typhoonList = records?.typhoonInfo;
    if (!typhoonList || typhoonList.length === 0) { showNoTyphoon(); return; }

    // 取第一筆有效颱風資料
    const rawInfo = typhoonList[0]?.CWA_TaiwanTyphoonDB_TyphoonInfo;
    if (!rawInfo || rawInfo.length === 0) { showNoTyphoon(); return; }
    const info = rawInfo[0];

    const typhoonData = {
      nameZh:    info['@typhoonNameZh'] || info['typhoonNameZh'] || '未知',
      nameEn:    info['@typhoonNameEn'] || info['typhoonNameEn'] || '',
      level:     info['@stormsTypeName'] || info['stormsTypeName'] || '中度颱風',
      lat:       parseFloat(info.centreLatitude || 0),
      lon:       parseFloat(info.centreLongitude || 0),
      maxWind:   parseFloat(info.maxWindSpeed || 0),
      pressure:  info.pressure || '-',
      direction: info.movingDirection || '北',
      speed:     info.movingSpeed || '-',
      forecast:  parseForecastTrack(info),
    };

    showActiveTyphoon(typhoonData);
  } catch (e) {
    showNoTyphoon();
  }
}

function parseForecastTrack(info) {
  const track = [];
  // CWA 預報路徑格式（多種可能格式）
  const sources = ['forecastTrack', 'ForecastTrack', 'forecast'];
  for (const key of sources) {
    if (info[key]) {
      const pts = Array.isArray(info[key]) ? info[key] : [info[key]];
      pts.forEach(pt => {
        const lat = parseFloat(pt.latitude || pt.Latitude || 0);
        const lon = parseFloat(pt.longitude || pt.Longitude || 0);
        const time = pt.forecastTime || pt.ForecastTime || '';
        if (lat && lon) track.push({ lat, lon, time });
      });
      break;
    }
  }
  return track;
}

function showNoTyphoon() {
  document.getElementById('noTyphoonCard').classList.remove('hidden');
  document.getElementById('activeTyphoonCard').classList.add('hidden');
  document.getElementById('lastCheckTime').textContent =
    `最後查詢：${new Date().toLocaleString('zh-TW')}`;
}

function showActiveTyphoon(t) {
  document.getElementById('noTyphoonCard').classList.add('hidden');
  const card = document.getElementById('activeTyphoonCard');
  card.classList.remove('hidden');

  const levelAlertText = { '超強颱風': '超強颱風警報', '強烈颱風': '強烈颱風警報', '中度颱風': '颱風警報', '輕度颱風': '颱風警報' };
  document.getElementById('alertLevelText').textContent = levelAlertText[t.level] || '颱風警報';
  document.getElementById('liveTyphoonName').textContent = `${t.nameZh}${t.nameEn ? ` (${t.nameEn})` : ''}`;
  document.getElementById('liveTyphoonLevel').textContent = t.level;
  document.getElementById('liveTyphoonLevel').className = `typhoon-level-badge level-${t.level.replace(/[^\w]/g, '')}`;
  document.getElementById('liveMaxWind').textContent = `${t.maxWind} m/s`;
  document.getElementById('livePressure').textContent = `${t.pressure} hPa`;
  document.getElementById('liveDirection').textContent = t.direction;
  document.getElementById('liveSpeed').textContent = `${t.speed} km/h`;
  document.getElementById('livePosition').textContent = `${t.lat.toFixed(1)}°N, ${t.lon.toFixed(1)}°E`;

  // 計算距台灣最短距離（對所有縣市取最小值）
  const minDist = Math.min(...ALL_COUNTIES.map(c => {
    const { lat, lon } = COUNTY_COORDS[c];
    return haversineKm(t.lat, t.lon, lat, lon);
  }));
  document.getElementById('liveDistance').textContent = `約 ${Math.round(minDist)} km`;

  // 預報路徑
  renderForecastTrack(t.forecast);

  // 各縣市獨立距離預測
  const rainfall = estimateRainfall(t.maxWind);
  const results = predictAllCountiesFromCoords(t.lat, t.lon, t.level, t.maxWind, rainfall);
  renderLivePredGrid(results);
}

function estimateRainfall(maxWind) {
  if (maxWind >= 60) return 600;
  if (maxWind >= 50) return 450;
  if (maxWind >= 40) return 300;
  if (maxWind >= 30) return 180;
  return 100;
}

function renderForecastTrack(track) {
  const el = document.getElementById('forecastTrack');
  if (!track || track.length === 0) {
    el.innerHTML = '<p style="color:var(--text-muted);font-size:0.85rem">無預報路徑資料</p>';
    return;
  }
  el.innerHTML = track.map((pt, i) => `
    <div class="forecast-pt">
      <span class="fpt-num">${i + 1}</span>
      <span class="fpt-coord">${pt.lat.toFixed(1)}°N, ${pt.lon.toFixed(1)}°E</span>
      ${pt.time ? `<span class="fpt-time">${pt.time}</span>` : ''}
    </div>
  `).join('');
}

function renderLivePredGrid(results) {
  const grid = document.getElementById('livePredGrid');
  grid.innerHTML = '';
  const sorted = [...results].sort((a, b) => b.prob - a.prob);
  sorted.forEach(({ county, prob, distance }) => {
    const pct = Math.round(prob * 100);
    const div = document.createElement('div');
    div.className = `live-pred-card ${getLivePredClass(prob)}`;
    div.innerHTML = `
      <div class="lpc-name">${county}</div>
      <div class="lpc-prob">${pct}%</div>
      <div class="lpc-bar"><div class="lpc-fill" style="width:${pct}%"></div></div>
      <div class="lpc-dist">${distance} km</div>
    `;
    grid.appendChild(div);
  });
}

function getLivePredClass(prob) {
  if (prob >= 0.7) return 'lpc-red';
  if (prob >= 0.5) return 'lpc-orange';
  if (prob >= 0.3) return 'lpc-yellow';
  if (prob >= 0.15) return 'lpc-green';
  return 'lpc-gray';
}

function setStatus(type, text) {
  const dot = document.getElementById('statusDot');
  const textEl = document.getElementById('statusText');
  dot.className = `status-dot dot-${type}`;
  textEl.textContent = text;
}

// ===== 手動新增記錄 =====
function buildMfCountyGrid() {
  const grid = document.getElementById('mfCountyGrid');
  if (!grid) return;
  ALL_COUNTIES.forEach(county => {
    const label = document.createElement('label');
    label.className = `mf-county-label ${getCountyRegionClass(county)}`;
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.value = county;
    cb.className = 'mf-county-cb';
    label.appendChild(cb);
    label.appendChild(document.createTextNode(county));
    grid.appendChild(label);
  });
}

function submitManualEntry() {
  const name = document.getElementById('mf-name').value.trim();
  const date = document.getElementById('mf-date').value;
  const level = document.getElementById('mf-level').value;
  const wind = parseInt(document.getElementById('mf-wind').value);
  const rain = parseInt(document.getElementById('mf-rain').value);
  const distance = parseInt(document.getElementById('mf-distance').value);
  const counties = [...document.querySelectorAll('.mf-county-cb:checked')].map(cb => cb.value);

  if (!name || !date || counties.length === 0) {
    alert('請填寫颱風名稱、日期，並至少選擇一個縣市');
    return;
  }

  const record = {
    typhoon: name,
    year: parseInt(date.split('-')[0]),
    date, level, maxWind: wind, rainfall: rain, distance, counties
  };

  saveCustomRecord(record);
  renderCustomRecordsList();

  // 重新整理總覽圖表
  initOverview();

  // 清空表單
  document.getElementById('mf-name').value = '';
  document.getElementById('mf-date').value = '';
  document.querySelectorAll('.mf-county-cb').forEach(cb => cb.checked = false);

  alert(`✅ 已新增「${name}」颱風假記錄（${date}）`);
}

function renderCustomRecordsList() {
  const container = document.getElementById('customRecordsList');
  if (!container) return;
  const records = getCustomRecords();
  if (records.length === 0) {
    container.innerHTML = '';
    return;
  }
  container.innerHTML = `<h4>已新增的自訂記錄（${records.length} 筆）</h4>`;
  const table = document.createElement('table');
  table.className = 'typhoon-table';
  table.innerHTML = `<thead><tr><th>日期</th><th>颱風</th><th>強度</th><th>放假縣市</th><th>操作</th></tr></thead>`;
  const tbody = document.createElement('tbody');
  records.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${r.date}</td>
      <td>${r.typhoon}</td>
      <td>${r.level}</td>
      <td style="font-size:0.8rem">${r.counties.join('、')}</td>
      <td><button class="del-btn" onclick="deleteRecord(${r.id})">刪除</button></td>
    `;
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  container.appendChild(table);
}

function deleteRecord(id) {
  if (!confirm('確定要刪除這筆記錄？')) return;
  deleteCustomRecord(id);
  renderCustomRecordsList();
  initOverview();
}

// ===== 管理員驗證系統 =====
const ADMIN_HASH_KEY = 'typhoon_admin_hash';
const ADMIN_SESSION_KEY = 'typhoon_admin_session';

async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + '_typhoon_admin_salt_2025');
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function hasAdminPassword() {
  return !!localStorage.getItem(ADMIN_HASH_KEY);
}

function isAdminLoggedIn() {
  return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
}

function initAdminAuth() {
  updateAdminUI();
}

function updateAdminUI() {
  const loggedIn = isAdminLoggedIn();

  // 手動新增區塊
  document.getElementById('adminLockScreen').classList.toggle('hidden', loggedIn);
  document.getElementById('adminContentArea').classList.toggle('hidden', !loggedIn);
  document.getElementById('adminStatusBadge').classList.toggle('hidden', !loggedIn);

  // 更新時間控制項（管理員才能調整）
  document.getElementById('refreshIntervalControl')?.classList.toggle('hidden', !loggedIn);
  document.getElementById('refreshNowBtn')?.classList.toggle('hidden', !loggedIn);
  document.getElementById('changeKeyBtn')?.classList.toggle('hidden', !loggedIn);

  if (loggedIn) {
    buildMfCountyGrid();
    renderCustomRecordsList();
  }
}

function openAdminModal() {
  const modal = document.getElementById('adminModal');
  modal.classList.add('active');

  if (hasAdminPassword()) {
    document.getElementById('modalSetup').classList.add('hidden');
    document.getElementById('modalLogin').classList.remove('hidden');
    // 每次開啟都清空輸入欄並聚焦
    const input = document.getElementById('loginPwd');
    input.value = '';
    document.getElementById('loginError').classList.add('hidden');
    setTimeout(() => input.focus(), 100);
  } else {
    document.getElementById('modalSetup').classList.remove('hidden');
    document.getElementById('modalLogin').classList.add('hidden');
    document.getElementById('setupPwd1').value = '';
    document.getElementById('setupPwd2').value = '';
    document.getElementById('setupError').classList.add('hidden');
    setTimeout(() => document.getElementById('setupPwd1').focus(), 100);
  }
}

function closeAdminModal() {
  document.getElementById('adminModal').classList.remove('active');
}

function handleModalBackdropClick(e) {
  if (e.target === document.getElementById('adminModal')) closeAdminModal();
}

async function setupAdminPassword() {
  const p1 = document.getElementById('setupPwd1').value;
  const p2 = document.getElementById('setupPwd2').value;
  const errEl = document.getElementById('setupError');

  if (p1.length < 6) {
    showModalError(errEl, '密碼至少需要 6 個字元');
    return;
  }
  if (p1 !== p2) {
    showModalError(errEl, '兩次輸入的密碼不一致');
    return;
  }

  const hash = await hashPassword(p1);
  localStorage.setItem(ADMIN_HASH_KEY, hash);
  sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
  closeAdminModal();
  updateAdminUI();
}

async function adminLogin() {
  const pwd = document.getElementById('loginPwd').value;
  const errEl = document.getElementById('loginError');

  if (!pwd) { showModalError(errEl, '請輸入密碼'); return; }

  const hash = await hashPassword(pwd);
  const storedHash = localStorage.getItem(ADMIN_HASH_KEY);

  if (hash === storedHash) {
    sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    closeAdminModal();
    updateAdminUI();
  } else {
    document.getElementById('loginPwd').value = '';
    showModalError(errEl, '密碼錯誤，請重試');
    setTimeout(() => document.getElementById('loginPwd').focus(), 50);
  }
}

function adminLogout() {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
  updateAdminUI();
}

function confirmResetPassword() {
  const msg = '確定要重設管理員密碼？\n\n注意：這將清除目前密碼，下次開啟時需重新設定。\n自訂颱風記錄不會受到影響。';
  if (!confirm(msg)) return;
  localStorage.removeItem(ADMIN_HASH_KEY);
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
  closeAdminModal();
  updateAdminUI();
  // 延遲後重開 modal 進入設定模式
  setTimeout(openAdminModal, 200);
}

function showModalError(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
  el.classList.add('shake');
  setTimeout(() => el.classList.remove('shake'), 500);
}
