Warning: fs was declared with const; use let for reassignable variables.
const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const themeLabel = themeToggle.querySelector('span');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function setTheme(theme) {
  root.dataset.theme = theme;
  const dark = theme === 'dark';
  const label = `Switch to ${dark ? 'light' : 'dark'} mode`;
  themeLabel.textContent = `${dark ? 'Light' : 'Dark'} mode`;
  themeToggle.setAttribute('aria-label', label);
  themeToggle.setAttribute('title', label);
  themeMeta.setAttribute('content', dark ? '#03090d' : '#f3fbf8');
  try { localStorage.setItem('dataspark-theme', theme); } catch { /* Keep the in-page control functional if storage is unavailable. */ }
}

try {
  const savedTheme = localStorage.getItem('dataspark-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') setTheme(savedTheme);
} catch { /* Start with the default dark theme. */ }
themeToggle.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

const routeNames = ['home', 'projects', 'services', 'skills', 'about', 'pricing', 'contact'];
const pages = [...document.querySelectorAll('.page-view[data-page]')];
const routeLinks = [...document.querySelectorAll('[data-route]')];
const titles = {
  home: 'DataSpark Solutions — Make data move you forward',
  projects: 'Demo Projects — DataSpark Solutions',
  services: 'Services — DataSpark Solutions',
  skills: 'Skills — DataSpark Solutions',
  about: 'About — DataSpark Solutions',
  pricing: 'Pricing — DataSpark Solutions',
  contact: 'Contact — DataSpark Solutions'
};
let revealObserver;

function observeReveals(page) {
  if (revealObserver) revealObserver.disconnect();
  const items = page.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    }), { threshold: .12 });
    items.forEach(item => {
      item.classList.remove('is-visible');
      revealObserver.observe(item);
    });
  } else {
    items.forEach(item => item.classList.add('is-visible'));
  }
}

function showRoute(route, options = {}) {
  const destination = routeNames.includes(route) ? route : 'home';
  const page = pages.find(item => item.dataset.page === destination);
  pages.forEach(item => {
    const active = item === page;
    item.hidden = !active;
    item.classList.toggle('is-active', active);
  });
  routeLinks.forEach(link => {
    if (link.closest('.primary-nav')) {
      if (link.dataset.route === destination) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  });
  document.title = titles[destination];
  observeReveals(page);
  if (options.scroll !== false) window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  if (options.focus) document.querySelector('#main').focus({ preventScroll: true });
}

function currentRoute() { return location.hash.slice(1).split('?')[0] || 'home'; }
routeLinks.forEach(link => link.addEventListener('click', event => {
  const route = link.dataset.route;
  if (!route) return;
  if (currentRoute() === route) {
    event.preventDefault();
    showRoute(route, { scroll: true });
  }
  closeMenu();
}));
window.addEventListener('hashchange', () => showRoute(currentRoute(), { focus: true }));

const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.primary-nav');
function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
  nav.classList.remove('is-open');
}
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('is-open', open);
});
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

showRoute(currentRoute(), { scroll: false });
document.querySelector('#year').textContent = new Date().getFullYear();

/* Filterable portfolio demos and small, self-contained interactions. */
const demoCards = [...document.querySelectorAll('.demo-card[data-category]')];
const filterButtons = [...document.querySelectorAll('[data-project-filter]')];
const emptyProjects = document.querySelector('[data-project-empty]');
filterButtons.forEach(button => button.addEventListener('click', () => {
  const filter = button.dataset.projectFilter;
  filterButtons.forEach(item => {
    const selected = item === button;
    item.classList.toggle('is-selected', selected);
    item.setAttribute('aria-pressed', String(selected));
  });
  let visibleCount = 0;
  demoCards.forEach(card => {
    const visible = filter === 'all' || card.dataset.category.split(' ').includes(filter);
    card.hidden = !visible;
    if (visible) {
      visibleCount++;
      card.classList.remove('filter-in');
      requestAnimationFrame(() => card.classList.add('filter-in'));
    }
  });
  if (emptyProjects) emptyProjects.hidden = visibleCount > 0;
}));

const toolExamples = {
  excel: {
    kicker: 'SPREADSHEETS / QUICK ANALYSIS', title: 'Excel',
    description: 'Organize tables, summarize trends, and create clear reports with formulas, pivots, and charts.',
    workflow: 'Organize → calculate → visualize', chartTitle: 'MONTHLY SALES BY CATEGORY', chartType: 'BAR CHART',
    metricLabel: 'DEMO TOTAL', metric: '₹2.4L', note: 'Illustrative sample value', example: 'Example: compare monthly sales at a glance.',
    axis: ['Jan','Feb','Mar','Apr','May'], bars: [42,68,54,82,100]
  },
  sheets: {
    kicker: 'SHARED WORKFLOWS / AUTOMATION', title: 'Google Sheets',
    description: 'Share live trackers, validate incoming rows, and automate repeat steps with formulas or Apps Script.',
    workflow: 'Capture → validate → summarize', chartTitle: 'TASKS COMPLETED THIS WEEK', chartType: 'WORKFLOW VIEW',
    metricLabel: 'SAMPLE TASKS', metric: '5 / 5', note: 'Local browser demo', example: 'Example: track a weekly process from intake to summary.',
    axis: ['Mon','Tue','Wed','Thu','Fri'], bars: [35,57,70,84,100]
  },
  powerbi: {
    kicker: 'BUSINESS INTELLIGENCE / REPORTS', title: 'Power BI',
    description: 'Bring key measures into interactive dashboards so teams can compare results and explore useful filters.',
    workflow: 'Model → compare → explore', chartTitle: 'ORDERS BY REGION', chartType: 'KPI + BAR',
    metricLabel: 'DEMO ORDERS', metric: '1,284', note: 'Illustrative dashboard value', example: 'Example: compare order volume across regions.',
    axis: ['North','South','East','West','All'], bars: [62,72,43,91,75]
  },
  python: {
    kicker: 'DATA PREPARATION / PANDAS', title: 'Python',
    description: 'Use Python and Pandas to standardize datasets, check data quality, and repeat analysis steps reliably.',
    workflow: 'Load → clean → validate', chartTitle: 'DATA QUALITY CHECKS', chartType: 'QUALITY SCORE',
    metricLabel: 'DEMO READINESS', metric: '96 / 100', note: 'Synthetic sample rows', example: 'Example: see quality improve after cleanup rules.',
    axis: ['Raw','IDs','Dates','Values','Ready'], bars: [58,71,76,88,96]
  },
  sql: {
    kicker: 'STRUCTURED DATA / QUERYING', title: 'SQL',
    description: 'Filter, join, and summarize structured data to answer questions about customers, orders, and operations.',
    workflow: 'Select → group → compare', chartTitle: 'ORDERS GROUPED BY REGION', chartType: 'QUERY SUMMARY',
    metricLabel: 'REGIONS IN SAMPLE', metric: '4', note: 'Illustrative query output', example: 'Example: group orders and compare regional totals.',
    axis: ['North','South','East','West','Total'], bars: [72,58,42,83,66]
  },
  ai: {
    kicker: 'AI / ML / CONCEPT EXPLORATION', title: 'AI / ML',
    description: 'Explore focused use cases such as forecasting or classification, then validate data readiness and model quality.',
    workflow: 'Scope → prepare → evaluate', chartTitle: 'NEXT-PERIOD DEMAND', chartType: 'FORECAST SAMPLE',
    metricLabel: 'DEMO FORECAST', metric: '1,240', note: 'Concept data · not a prediction', example: 'Example: inspect a forecast scenario before scoping a model.',
    axis: ['P1','P2','P3','P4','Next'], bars: [42,52,58,73,88]
  }
};
const toolButtons = [...document.querySelectorAll('[data-tool-select]')];
toolButtons.forEach(button => button.addEventListener('click', () => {
  const tool = toolExamples[button.dataset.toolSelect];
  if (!tool) return;
  toolButtons.forEach(item => {
    const selected = item === button;
    item.classList.toggle('is-selected', selected);
    item.setAttribute('aria-pressed', String(selected));
  });
  document.querySelector('[data-tool-kicker]').textContent = tool.kicker;
  document.querySelector('[data-tool-title]').textContent = tool.title;
  document.querySelector('[data-tool-description]').textContent = tool.description;
  document.querySelector('[data-tool-workflow]').textContent = tool.workflow;
  document.querySelector('[data-tool-chart-title]').textContent = tool.chartTitle;
  document.querySelector('[data-tool-chart-type]').textContent = tool.chartType;
  document.querySelector('[data-tool-metric-label]').textContent = tool.metricLabel;
  document.querySelector('[data-tool-metric]').textContent = tool.metric;
  document.querySelector('[data-tool-metric-note]').textContent = tool.note;
  document.querySelector('[data-tool-example]').textContent = tool.example;
  document.querySelector('[data-tool-chart]').setAttribute('aria-label', `${tool.title} example: ${tool.chartTitle.toLowerCase()}. Illustrative demo data.`);
  document.querySelectorAll('[data-tool-bar]').forEach((bar, index) => {
    bar.style.setProperty('--bar', `${tool.bars[index]}%`);
    bar.style.animation = 'none';
    requestAnimationFrame(() => { bar.style.animation = ''; });
  });
  document.querySelectorAll('[data-tool-axis]').forEach((label, index) => { label.textContent = tool.axis[index]; });
}));

const segmentChoices = [...document.querySelectorAll('[data-segment-choice]')];
const segmentChart = document.querySelector('.segment-donut');
segmentChoices.forEach(button => button.addEventListener('click', () => {
  segmentChoices.forEach(item => {
    const selected = item === button;
    item.classList.toggle('is-selected', selected);
    item.setAttribute('aria-pressed', String(selected));
  });
  const segmentName = button.dataset.segmentChoice.replace('-', ' ');
  document.querySelector('[data-segment-value]').textContent = button.dataset.segmentValueLabel;
  document.querySelector('[data-segment-name]').textContent = segmentName;
  segmentChart.setAttribute('aria-label', `Illustrative customer segment mix. Selected segment: ${segmentName}, ${button.dataset.segmentValueLabel}.`);
  document.querySelector('[data-segment-status]').textContent = `Selected ${segmentName}: ${button.dataset.segmentValueLabel} of the synthetic sample.`;
}));

const channelViews = {
  leads: { values: ['42%','31%','27%'], widths: [42,31,27], summary: 'Lead share by channel' },
  revenue: { values: ['52%','27%','21%'], widths: [52,27,21], summary: 'Revenue share by channel' }
};
const channelButtons = [...document.querySelectorAll('[data-channel-mode]')];
channelButtons.forEach(button => button.addEventListener('click', () => {
  const mode = button.dataset.channelMode;
  const view = channelViews[mode];
  channelButtons.forEach(item => {
    const selected = item === button;
    item.classList.toggle('is-selected', selected);
    item.setAttribute('aria-pressed', String(selected));
  });
  document.querySelectorAll('[data-channel-bar]').forEach((bar, index) => { bar.style.width = `${view.widths[index]}%`; });
  document.querySelectorAll('[data-channel-value]').forEach((value, index) => { value.textContent = view.values[index]; });
  document.querySelector('[data-channel-summary]').textContent = view.summary;
}));

const salesPeriod = document.querySelector('[data-sales-period]');
if (salesPeriod) salesPeriod.addEventListener('change', () => {
  const periods = {
    month: { revenue: '₹8.42L', orders: '1,284', average: '₹656', bars: [44,62,55,76,68,91,84,100] },
    quarter: { revenue: '₹24.7L', orders: '3,812', average: '₹648', bars: [55,69,62,78,73,88,91,100] },
    week: { revenue: '₹2.19L', orders: '342', average: '₹640', bars: [43,55,49,72,66,82,79,100] }
  };
  const period = periods[salesPeriod.value] || periods.month;
  document.querySelector('[data-sales-revenue]').textContent = period.revenue;
  document.querySelector('[data-sales-orders]').textContent = period.orders;
  document.querySelector('[data-sales-average]').textContent = period.average;
  document.querySelectorAll('.sales-bars i').forEach((bar, index) => {
    bar.style.setProperty('--bar', `${period.bars[index]}%`);
    bar.style.animation = 'none';
    requestAnimationFrame(() => { bar.style.animation = ''; });
  });
});

const cleanupButton = document.querySelector('[data-run-cleanup]');
if (cleanupButton) cleanupButton.addEventListener('click', () => {
  if (cleanupButton.disabled || cleanupButton.dataset.complete === 'true') return;
  cleanupButton.disabled = true;
  const status = document.querySelector('[data-cleanup-status]');
  status.textContent = 'Standardizing demo records…';
  window.setTimeout(() => {
    document.querySelector('[data-quality-score]').textContent = '96';
    document.querySelector('.quality-ring').style.background = 'conic-gradient(var(--cyan) 0 96%,var(--line) 96% 100%)';
    document.querySelector('[data-duplicates]').textContent = '0';
    document.querySelector('[data-missing]').textContent = '0.4%';
    document.querySelector('[data-formats]').textContent = '1';
    document.querySelector('[data-cleaned-row]').hidden = false;
    status.textContent = 'Preview complete · synthetic rows standardized';
    cleanupButton.dataset.complete = 'true';
    cleanupButton.innerHTML = 'Cleanup preview complete <span>✓</span>';
    cleanupButton.disabled = false;
  }, 620);
});

const workflowButton = document.querySelector('[data-run-workflow]');
if (workflowButton) workflowButton.addEventListener('click', () => {
  if (workflowButton.disabled || workflowButton.dataset.complete === 'true') return;
  workflowButton.disabled = true;
  document.querySelector('[data-workflow-status]').textContent = 'Matching illustrative transactions…';
  window.setTimeout(() => {
    document.querySelectorAll('.workflow-step')[1].classList.add('is-done');
    document.querySelector('[data-workflow-match]').textContent = '12 sample rows matched';
    document.querySelector('[data-workflow-match-icon]').textContent = '✓';
    document.querySelector('[data-workflow-status]').textContent = 'Building the summary view…';
    window.setTimeout(() => {
      document.querySelectorAll('.workflow-step')[2].classList.add('is-done');
      document.querySelector('[data-workflow-report]').textContent = 'Demo summary generated';
      document.querySelector('[data-workflow-report-icon]').textContent = '✓';
      document.querySelector('[data-workflow-status]').textContent = 'Demo complete · no external sheet was changed';
      workflowButton.dataset.complete = 'true';
      workflowButton.innerHTML = 'Sample workflow complete <span>✓</span>';
      workflowButton.disabled = false;
    }, 420);
  }, 480);
});

const forecastRange = document.querySelector('[data-forecast-range]');
if (forecastRange) forecastRange.addEventListener('input', () => {
  const change = Number(forecastRange.value);
  const forecast = Math.round(1240 * (1 + change / 100));
  document.querySelector('[data-forecast-value]').textContent = forecast.toLocaleString('en-IN');
  document.querySelector('[data-forecast-change]').textContent = `${change > 0 ? '+' : ''}${change}% scenario`;
  document.querySelector('.forecast-prediction').style.setProperty('--bar', `${Math.max(50, Math.min(100, 86 + change * .7))}%`);
});

/* Canvas-rendered faceted crystal: a true perspective mesh with a slow 360° turn. */
const stage = document.querySelector('#crystal-stage');
const crystalCanvas = document.querySelector('#crystal-canvas');
const crystalContext = crystalCanvas.getContext('2d');
let crystalWidth = 0;
let crystalHeight = 0;
let crystalDpr = 1;
let crystalFrame = 0;
let crystalLastTime = 0;
let crystalRotation = 0;
let crystalPointer = { x: 0, y: 0 };
let crystalTilt = { x: 0, y: 0 };
let crystalKeyboard = { x: 0, y: 0 };

const gemPoints = [];
const gemFaces = [];
const gemSides = 8;
function addGemPoint(x, y, z) { gemPoints.push({ x, y, z }); return gemPoints.length - 1; }
function addGemRing(y, radius, phase = Math.PI / 8) {
  return Array.from({ length: gemSides }, (_, i) => {
    const angle = phase + i * Math.PI * 2 / gemSides;
    return addGemPoint(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
  });
}
function addGemBand(upper, lower, band, hue) {
  for (let i = 0; i < gemSides; i++) {
    const next = (i + 1) % gemSides;
    gemFaces.push({ points: [upper[i], lower[i], lower[next]], band, hue: hue + i * 3.2 });
    gemFaces.push({ points: [upper[i], lower[next], upper[next]], band, hue: hue + i * 3.2 + 2 });
  }
}
const gemTop = addGemPoint(0, -1.12, 0);
const gemCrown = addGemRing(-.27, .69);
const gemGirdle = addGemRing(.04, 1);
const gemPavilion = addGemRing(.48, .62, Math.PI / 8 + Math.PI / gemSides);
const gemBottom = addGemPoint(0, 1.07, 0);
for (let i = 0; i < gemSides; i++) {
  const next = (i + 1) % gemSides;
  gemFaces.push({ points: [gemTop, gemCrown[i], gemCrown[next]], band: 0, hue: 174 + i * 4 });
  gemFaces.push({ points: [gemBottom, gemPavilion[next], gemPavilion[i]], band: 3, hue: 190 + i * 3 });
}
addGemBand(gemCrown, gemGirdle, 1, 184);
addGemBand(gemGirdle, gemPavilion, 2, 195);

function rotateGemPoint(point, yaw, pitch) {
  const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
  const x = point.x * cosY + point.z * sinY;
  const z = -point.x * sinY + point.z * cosY;
  const cosX = Math.cos(pitch), sinX = Math.sin(pitch);
  return { x, y: point.y * cosX - z * sinX, z: point.y * sinX + z * cosX };
}
function projectGemPoint(point, scale, cx, cy) {
  const camera = 4.35;
  const perspective = camera / (camera - point.z);
  return { x: cx + point.x * scale * perspective, y: cy + point.y * scale * perspective, z: point.z };
}
function traceGemOrbit(points, stroke, width, blur = 0) {
  if (points.length < 2) return;
  crystalContext.beginPath();
  crystalContext.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) crystalContext.lineTo(points[i].x, points[i].y);
  crystalContext.closePath();
  crystalContext.strokeStyle = stroke;
  crystalContext.lineWidth = width;
  crystalContext.shadowColor = stroke;
  crystalContext.shadowBlur = blur;
  crystalContext.stroke();
  crystalContext.shadowBlur = 0;
}
function drawCrystalFrame() {
  if (!crystalWidth || !crystalHeight) return;
  const ctx = crystalContext;
  ctx.clearRect(0, 0, crystalWidth, crystalHeight);
  const cx = crystalWidth * .5;
  const cy = crystalHeight * .5;
  const scale = Math.min(crystalWidth, crystalHeight) * .345;
  const yaw = crystalRotation + crystalTilt.y + crystalKeyboard.y;
  const pitch = crystalTilt.x + crystalKeyboard.x;
  const transformed = gemPoints.map(point => rotateGemPoint(point, yaw, pitch));
  const projected = transformed.map(point => projectGemPoint(point, scale, cx, cy));
  const lightDirection = {
    x: -.38 + crystalPointer.x * .72,
    y: -.5 + crystalPointer.y * .72,
    z: .78
  };
  const lightLength = Math.hypot(lightDirection.x, lightDirection.y, lightDirection.z) || 1;
  lightDirection.x /= lightLength;
  lightDirection.y /= lightLength;
  lightDirection.z /= lightLength;

  const aura = ctx.createRadialGradient(cx, cy, scale * .08, cx, cy, scale * 1.65);
  aura.addColorStop(0, 'rgba(22,238,193,.2)');
  aura.addColorStop(.48, 'rgba(17,127,216,.12)');
  aura.addColorStop(1, 'rgba(5,26,54,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, scale * 1.65, 0, Math.PI * 2);
  ctx.fill();

  const orbit = Array.from({ length: 112 }, (_, i) => {
    const angle = i * Math.PI * 2 / 112 + crystalRotation * .22;
    const point = rotateGemPoint({ x: Math.cos(angle) * 1.36, y: .12, z: Math.sin(angle) * .9 }, yaw * .72, pitch * .4);
    return projectGemPoint(point, scale, cx, cy);
  });
  const orbitGradient = ctx.createLinearGradient(cx - scale * 1.4, cy, cx + scale * 1.4, cy);
  orbitGradient.addColorStop(0, 'rgba(21,159,255,.14)');
  orbitGradient.addColorStop(.48, 'rgba(73,255,218,.76)');
  orbitGradient.addColorStop(1, 'rgba(21,159,255,.2)');
  traceGemOrbit(orbit, orbitGradient, 1.8, 12);

  const faces = gemFaces.map(face => {
    const [a, b, c] = face.points.map(index => transformed[index]);
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
    const vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const normalLength = Math.hypot(nx, ny, nz) || 1;
    nx /= normalLength; ny /= normalLength; nz /= normalLength;
    const light = Math.max(0, nx * lightDirection.x + ny * lightDirection.y + nz * lightDirection.z);
    const specular = Math.pow(light, 14);
    const points = face.points.map(index => projected[index]);
    const depth = points.reduce((sum, point) => sum + point.z, 0) / points.length;
    return { ...face, points, depth, nz, light, specular };
  }).sort((a, b) => a.depth - b.depth);

  faces.forEach(face => {
    const xs = face.points.map(point => point.x);
    const ys = face.points.map(point => point.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const hue = face.hue + face.band * 1.8;
    const brightness = Math.min(96, 29 + face.light * 49 + Math.max(0, face.nz) * 9 + face.specular * 18);
    const opacity = face.nz > 0 ? .56 + face.light * .28 : .13 + face.light * .11;
    const gradient = ctx.createLinearGradient(minX, minY, maxX, maxY);
    gradient.addColorStop(0, `hsla(${hue}, 100%, ${Math.min(96, brightness + 21)}%, ${opacity})`);
    gradient.addColorStop(.52, `hsla(${hue + 7}, 92%, ${brightness}%, ${opacity})`);
    gradient.addColorStop(1, `hsla(${hue + 18}, 88%, ${Math.max(12, brightness - 18)}%, ${opacity})`);
    ctx.beginPath();
    ctx.moveTo(face.points[0].x, face.points[0].y);
    ctx.lineTo(face.points[1].x, face.points[1].y);
    ctx.lineTo(face.points[2].x, face.points[2].y);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = `rgba(194,255,249,${face.nz > 0 ? .2 + face.light * .42 : .12})`;
    ctx.lineWidth = face.band === 0 && face.light > .45 ? 1.15 : .78;
    ctx.stroke();
    if (face.nz > .2 && face.light > .62 && face.band < 2) {
      ctx.beginPath();
      ctx.moveTo(face.points[0].x, face.points[0].y);
      ctx.lineTo(face.points[1].x, face.points[1].y);
      ctx.strokeStyle = `rgba(237,255,252,${.18 + face.light * .35})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  });

  const glintIndex = gemCrown.reduce((best, index) => {
    const point = transformed[index];
    const score = point.x * lightDirection.x + point.y * lightDirection.y + point.z * lightDirection.z;
    return score > best.score ? { index, score } : best;
  }, { index: gemCrown[0], score: -Infinity }).index;
  const glint = projected[glintIndex];
  const glintRadius = scale * .14;
  const glintGradient = ctx.createRadialGradient(glint.x, glint.y, 0, glint.x, glint.y, glintRadius);
  glintGradient.addColorStop(0, 'rgba(244,255,252,.92)');
  glintGradient.addColorStop(.18, 'rgba(117,255,224,.55)');
  glintGradient.addColorStop(1, 'rgba(41,197,255,0)');
  ctx.fillStyle = glintGradient;
  ctx.beginPath();
  ctx.arc(glint.x, glint.y, glintRadius, 0, Math.PI * 2);
  ctx.fill();
}
function renderCrystal(now) {
  if (document.hidden) { crystalFrame = 0; return; }
  if (crystalLastTime && !reducedMotion.matches) crystalRotation += Math.min(.05, (now - crystalLastTime) / 1000) * Math.PI * 2 / 20;
  crystalLastTime = now;
  crystalTilt.x += (crystalPointer.y * -.24 - crystalTilt.x) * .075;
  crystalTilt.y += (crystalPointer.x * .28 - crystalTilt.y) * .075;
  drawCrystalFrame();
  crystalFrame = reducedMotion.matches ? 0 : requestAnimationFrame(renderCrystal);
}
function startCrystalAnimation() {
  cancelAnimationFrame(crystalFrame);
  crystalLastTime = 0;
  if (document.hidden) drawCrystalFrame();
  else renderCrystal(performance.now());
}
function resizeCrystal() {
  const bounds = stage.getBoundingClientRect();
  crystalDpr = Math.min(window.devicePixelRatio || 1, 2);
  crystalWidth = Math.max(1, bounds.width);
  crystalHeight = Math.max(1, bounds.height);
  crystalCanvas.width = Math.round(crystalWidth * crystalDpr);
  crystalCanvas.height = Math.round(crystalHeight * crystalDpr);
  crystalContext.setTransform(crystalDpr, 0, 0, crystalDpr, 0, 0);
  startCrystalAnimation();
}
stage.addEventListener('pointermove', event => {
  const bounds = stage.getBoundingClientRect();
  crystalPointer.x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
  crystalPointer.y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
  if (reducedMotion.matches) { crystalTilt = { x: crystalPointer.y * -.24, y: crystalPointer.x * .28 }; drawCrystalFrame(); }
});
stage.addEventListener('pointerleave', () => {
  crystalPointer = { x: 0, y: 0 };
  if (reducedMotion.matches) { crystalTilt = { x: 0, y: 0 }; drawCrystalFrame(); }
});
stage.addEventListener('keydown', event => {
  const step = event.shiftKey ? .16 : .08;
  if (event.key === 'ArrowLeft') crystalKeyboard.y = Math.min(.58, crystalKeyboard.y + step);
  else if (event.key === 'ArrowRight') crystalKeyboard.y = Math.max(-.58, crystalKeyboard.y - step);
  else if (event.key === 'ArrowUp') crystalKeyboard.x = Math.max(-.42, crystalKeyboard.x - step);
  else if (event.key === 'ArrowDown') crystalKeyboard.x = Math.min(.42, crystalKeyboard.x + step);
  else if (event.key === 'Home') crystalKeyboard = { x: 0, y: 0 };
  else return;
  event.preventDefault();
  if (reducedMotion.matches) drawCrystalFrame();
});
window.addEventListener('resize', resizeCrystal, { passive: true });
resizeCrystal();

/* Quiet animated particle field, with a brighter response near the pointer. */
const canvas = document.querySelector('#data-field');
const context = canvas.getContext('2d');
let fieldWidth = 0;
let fieldHeight = 0;
let particles = [];
let backgroundCrystals = [];
let pointer = { x: -1000, y: -1000 };
let fieldFrame = 0;
function resizeField() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  fieldWidth = window.innerWidth;
  fieldHeight = window.innerHeight;
  canvas.width = Math.round(fieldWidth * ratio);
  canvas.height = Math.round(fieldHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const amount = Math.min(76, Math.max(24, Math.round((fieldWidth * fieldHeight) / 21000)));
  particles = Array.from({ length: amount }, () => ({
    x: Math.random() * fieldWidth,
    y: Math.random() * fieldHeight,
    vx: (Math.random() - .5) * .23,
    vy: (Math.random() - .5) * .23,
    r: Math.random() * 1.45 + .45,
    amber: Math.random() > .83
  }));
  const crystalCount = Math.max(4, Math.min(9, Math.round((fieldWidth * fieldHeight) / 165000)));
  backgroundCrystals = Array.from({ length: crystalCount }, () => ({
    x: Math.random() * fieldWidth,
    y: Math.random() * fieldHeight,
    vx: (Math.random() - .5) * .19,
    vy: (Math.random() - .5) * .16,
    size: 18 + Math.random() * 25,
    rotation: Math.random() * Math.PI * 2,
    spin: (Math.random() - .5) * .008,
    tilt: (Math.random() - .5) * .36,
    hue: Math.random() > .5 ? 184 : 204,
    phase: Math.random() * Math.PI * 2
  }));
  drawField();
}
function drawBackgroundCrystal(crystal, time) {
  if (!reducedMotion.matches) {
    crystal.x += crystal.vx;
    crystal.y += crystal.vy;
    crystal.rotation += crystal.spin;
    if (crystal.x < -crystal.size * 2) crystal.x = fieldWidth + crystal.size * 2;
    if (crystal.x > fieldWidth + crystal.size * 2) crystal.x = -crystal.size * 2;
    if (crystal.y < -crystal.size * 2) crystal.y = fieldHeight + crystal.size * 2;
    if (crystal.y > fieldHeight + crystal.size * 2) crystal.y = -crystal.size * 2;
  }
  const hasPointer = pointer.x >= 0 && pointer.x <= fieldWidth && pointer.y >= 0 && pointer.y <= fieldHeight;
  const cursorX = hasPointer ? (pointer.x / fieldWidth - .5) : 0;
  const cursorY = hasPointer ? (pointer.y / fieldHeight - .5) : 0;
  const cx = crystal.x + cursorX * 19;
  const cy = crystal.y + cursorY * 15 + Math.sin(time * .0007 + crystal.phase) * 3;
  const size = crystal.size * (1 + Math.sin(time * .001 + crystal.phase) * .035);
  const yaw = crystal.rotation + cursorX * .12;
  const pitch = crystal.tilt - cursorY * .1;
  const sides = 6;
  const points = [{ x: 0, y: -1, z: 0 }];
  for (let i = 0; i < sides; i++) {
    const angle = i * Math.PI * 2 / sides + Math.PI / 6;
    points.push({ x: Math.cos(angle), y: 0, z: Math.sin(angle) });
  }
  points.push({ x: 0, y: 1, z: 0 });
  const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
  const cosX = Math.cos(pitch), sinX = Math.sin(pitch);
  const projected = points.map(point => {
    const rx = point.x * cosY + point.z * sinY;
    const rz = -point.x * sinY + point.z * cosY;
    const ry = point.y * cosX - rz * sinX;
    const z = point.y * sinX + rz * cosX;
    const perspective = 3.2 / (3.2 - z * .55);
    return { x: cx + rx * size * .72 * perspective, y: cy + ry * size * perspective, z };
  });
  const faces = [];
  for (let i = 0; i < sides; i++) {
    const next = (i + 1) % sides + 1;
    faces.push([0, i + 1, next], [sides + 1, next, i + 1]);
  }
  const light = { x: -.42, y: -.58, z: .7 };
  const lightLength = Math.hypot(light.x, light.y, light.z);
  light.x /= lightLength; light.y /= lightLength; light.z /= lightLength;
  const rendered = faces.map(face => {
    const [a, b, c] = face.map(index => projected[index]);
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
    const vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const length = Math.hypot(nx, ny, nz) || 1;
    nx /= length; ny /= length; nz /= length;
    const diffuse = Math.max(0, nx * light.x + ny * light.y + nz * light.z);
    return { points: [a, b, c], depth: (a.z + b.z + c.z) / 3, diffuse, nz };
  }).sort((a, b) => a.depth - b.depth);
  const nearby = hasPointer ? Math.max(0, 1 - Math.hypot(pointer.x - crystal.x, pointer.y - crystal.y) / 230) : 0;
  const color = crystal.hue;
  const ctx = context;
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 1.9);
  glow.addColorStop(0, `hsla(${color},100%,65%,${.05 + nearby * .08})`);
  glow.addColorStop(1, `hsla(${color},100%,55%,0)`);
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(cx, cy, size * 1.9, 0, Math.PI * 2); ctx.fill();
  rendered.forEach(face => {
    ctx.beginPath();
    ctx.moveTo(face.points[0].x, face.points[0].y);
    ctx.lineTo(face.points[1].x, face.points[1].y);
    ctx.lineTo(face.points[2].x, face.points[2].y);
    ctx.closePath();
    const opacity = face.nz > 0 ? .13 + face.diffuse * .11 + nearby * .09 : .035 + nearby * .035;
    ctx.fillStyle = `hsla(${color + Math.max(0, face.nz) * 13},95%,${38 + face.diffuse * 34}%,${opacity})`;
    ctx.fill();
    ctx.strokeStyle = `hsla(${color + 8},100%,78%,${.14 + face.diffuse * .14 + nearby * .18})`;
    ctx.lineWidth = .7;
    ctx.stroke();
  });
}
function drawField() {
  context.clearRect(0, 0, fieldWidth, fieldHeight);
  const maxLink = fieldWidth < 680 ? 82 : 112;
  particles.forEach((particle, i) => {
    if (!reducedMotion.matches) {
      const dx = pointer.x - particle.x;
      const dy = pointer.y - particle.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 44100 && d2 > 1) {
        const distance = Math.sqrt(d2);
        const force = (1 - distance / 210) * .008;
        particle.vx += (dx / distance) * force;
        particle.vy += (dy / distance) * force;
      }
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vx *= .992;
      particle.vy *= .992;
      if (particle.x < -5) particle.x = fieldWidth + 5;
      if (particle.x > fieldWidth + 5) particle.x = -5;
      if (particle.y < -5) particle.y = fieldHeight + 5;
      if (particle.y > fieldHeight + 5) particle.y = -5;
    }
    const cursorDx = pointer.x - particle.x;
    const cursorDy = pointer.y - particle.y;
    const cursorDistance = Math.sqrt(cursorDx * cursorDx + cursorDy * cursorDy);
    const proximity = Math.max(0, 1 - cursorDistance / 190);
    const color = particle.amber ? '24,245,192' : '21,159,255';
    context.beginPath();
    context.fillStyle = `rgba(${color},${Math.min(.96, (particle.amber ? .52 : .43) + proximity * .48)})`;
    context.shadowColor = `rgba(${color},.7)`;
    context.shadowBlur = 8 + proximity * 20;
    context.arc(particle.x, particle.y, particle.r + proximity * 1.2, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
    for (let j = i + 1; j < particles.length; j++) {
      const other = particles[j];
      const dx = other.x - particle.x;
      const dy = other.y - particle.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < maxLink) {
        context.beginPath();
        context.strokeStyle = `rgba(45,190,197,${(1 - d / maxLink) * .14})`;
        context.lineWidth = .6;
        context.moveTo(particle.x, particle.y);
        context.lineTo(other.x, other.y);
        context.stroke();
      }
    }
    if (cursorDistance < 150) {
      context.beginPath();
      context.strokeStyle = `rgba(24,245,192,${(1 - cursorDistance / 150) * .24})`;
      context.lineWidth = .75;
      context.moveTo(particle.x, particle.y);
      context.lineTo(pointer.x, pointer.y);
      context.stroke();
    }
  });
  const now = performance.now();
  backgroundCrystals.forEach(crystal => drawBackgroundCrystal(crystal, now));
  if (!reducedMotion.matches) fieldFrame = requestAnimationFrame(drawField);
}
window.addEventListener('pointermove', event => { pointer = { x: event.clientX, y: event.clientY }; }, { passive: true });
window.addEventListener('pointerleave', () => { pointer = { x: -1000, y: -1000 }; });
window.addEventListener('resize', resizeField, { passive: true });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(fieldFrame);
    cancelAnimationFrame(crystalFrame);
  } else {
    startCrystalAnimation();
    if (!reducedMotion.matches) drawField();
  }
});
reducedMotion.addEventListener?.('change', () => {
  cancelAnimationFrame(fieldFrame);
  drawField();
  startCrystalAnimation();
});
resizeField();
