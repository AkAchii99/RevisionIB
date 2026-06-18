// ============================================================
// STATE
// ============================================================
let LANG = 'fr';
let cur = 0;
let fcDeck = [], fcIdx = 0, fcFilter = 'All', fcFlipped = false;
let fcSc = { good: 0, mid: 0, bad: 0 };
let qOrder = [], qIdx = 0, qScore = 0, qAnswered = false;

// ============================================================
// ICONS
// ============================================================
const ICONS = {
  list:    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
  table:   '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="12" y1="3" x2="12" y2="21"/></svg>',
  chain:   '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  bulb:    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="9" y1="18" x2="15" y2="18"/><line x1="10" y1="22" x2="14" y2="22"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>',
  method:  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  process: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>',
  steps:   '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 18 4 14 8 14 8 10 12 10 12 6 16 6 16 2 20 2"/><polyline points="4 18 20 18"/></svg>',
};

// Maps any icon name from data to an actual ICONS key
const ICON_MAP = {
  anchor: 'steps', steps: 'steps', angles: 'list', adapt: 'list',
  barrier: 'list', question: 'bulb', world: 'chain', compare: 'list',
  complex: 'list', levels: 'table', planning: 'table', tree: 'steps',
  '5p': 'table', market: 'table', pillars: 'table', warning: 'list',
  why: 'list', matrix: 'table', tools: 'table', crisis: 'table',
  decisions: 'table', spectrum: 'table', drivers: 'table', blocs: 'table',
  orientations: 'table', drill: 'bulb', stairs: 'steps', barriers: 'table',
  examples: 'table', trio: 'table', segment: 'table', class: 'table',
  dmu: 'table', grid: 'list', wheel: 'list', key: 'table', chain: 'chain',
  process: 'process', bulb: 'bulb', method: 'method', list: 'list',
};

function getIcon(name) {
  const key = ICON_MAP[name] || 'list';
  return ICONS[key] || ICONS.list;
}

// ============================================================
// LANG HELPERS
// ============================================================
function t(fr, en) {
  return LANG === 'fr' ? fr : en;
}

function toggleLang() {
  LANG = LANG === 'fr' ? 'en' : 'fr';
  document.getElementById('lbtn').textContent = LANG === 'fr' ? 'EN' : 'FR';
  document.documentElement.lang = LANG;
  refreshAll();
}

function refreshAll() {
  document.getElementById('lbl-fiches').textContent  = t('Fiches', 'Sheets');
  document.getElementById('lbl-reset').textContent   = t('Recommencer', 'Restart');
  document.getElementById('lbl-good').textContent    = t('Sus', 'Knew it');
  document.getElementById('lbl-mid').textContent     = t('À revoir', 'Review');
  document.getElementById('lbl-bad').textContent     = t('À retravailler', 'Study more');
  document.getElementById('lbl-rem').textContent     = t('Restantes', 'Remaining');
  renderNav();
  renderFiche(cur);
  renderFilters();
  renderCard();
  const visible = document.querySelector('.section.visible');
  if (visible && visible.id === 'section-quiz') renderQ();
}

// ============================================================
// SECTION NAVIGATION
// ============================================================
function showSection(name) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('visible'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('section-' + name).classList.add('visible');
  document.getElementById('btn-' + name).classList.add('active');
  if (name === 'flash') initFlash();
  if (name === 'quiz')  initQuiz();
  updateInfo(name);
}

function updateInfo(name) {
  const el = document.getElementById('hinfo');
  if (name === 'flash')     el.textContent = t(fcDeck.length + ' cartes', fcDeck.length + ' cards');
  else if (name === 'quiz') el.textContent = QUIZ.length + ' questions';
  else                      el.textContent = t(FICHES.length + ' fiches', FICHES.length + ' sheets');
}

// ============================================================
// FICHES — NAV & RENDER
// ============================================================
function renderNav() {
  document.getElementById('fnav').innerHTML = FICHES.map((f, i) => {
    const label = f.id === 0 ? t('Méth.', 'Meth.') : ('Q' + (LANG === 'fr' ? f.q_fr : f.q_en));
    const title = LANG === 'fr' ? f.title_fr : f.title_en;
    return `<div class="fni${i === cur ? ' active' : ''}" onclick="selectFiche(${i})">
      <span class="qb">${label}</span>
      <span class="ql">${title}</span>
    </div>`;
  }).join('');
}

function selectFiche(i) {
  cur = i;
  renderNav();
  renderFiche(i);
}

function renderFiche(i) {
  const f = FICHES[i];
  const title  = LANG === 'fr' ? f.title_fr : f.title_en;
  const qtag   = f.id === 0 ? t('Méthode Générale', 'General Method') : 'Q' + (LANG === 'fr' ? f.q_fr : f.q_en);
  const def    = LANG === 'fr' ? f.def_fr : f.def_en;
  const isMethod = f.id === 0;

  let html = `<h2>${title} <span class="${isMethod ? 'method-tag' : 'qtag'}">${qtag}</span></h2>`;
  html += `<div class="fdef">${def}</div>`;

  f.blocks.forEach(b => {
    const label   = LANG === 'fr' ? b.label_fr : b.label_en;
    const iconKey = ICON_MAP[b.icon] || 'list';

    html += `<div class="fblock"><h3>${getIcon(b.icon)} ${label}</h3>`;

    if (b.type === 'list') {
      const items = LANG === 'fr' ? b.items_fr : b.items_en;
      html += '<ul class="pl">' + items.map(it => `<li>${it}</li>`).join('') + '</ul>';

    } else if (b.type === 'table') {
      const headers = LANG === 'fr' ? b.headers_fr : b.headers_en;
      const rows    = LANG === 'fr' ? b.rows_fr    : b.rows_en;
      html += '<table class="dt"><thead><tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr></thead><tbody>';
      html += rows.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('');
      html += '</tbody></table>';

    } else if (b.type === 'chain') {
      html += '<div class="chain">' + b.items.map((it, j) =>
        `<span class="chain-item">${it}</span>` + (j < b.items.length - 1 ? '<span class="chain-arrow">→</span>' : '')
      ).join('') + '</div>';

    } else if (b.type === 'example' || b.type === 'bulb') {
      const txt = LANG === 'fr' ? b.text_fr : b.text_en;
      html += `<div class="exbox">${txt}</div>`;

    } else if (b.type === 'process') {
      const steps = LANG === 'fr' ? b.steps_fr : b.steps_en;
      const noise = LANG === 'fr' ? b.noise_fr  : b.noise_en;
      const noiseDesc = t(
        "tout ce qui perturbe la transmission du message entre l'émetteur et le récepteur. À l'international = principalement culturel et linguistique.",
        "anything that disturbs message transmission between sender and receiver. Internationally = mainly cultural and linguistic."
      );
      html += '<div class="process">' + steps.map((s, j) =>
        `<div class="process-step"><span class="ps-num">${j + 1}</span><span class="ps-label">${s}</span></div>`
      ).join('') + '</div>';
      html += `<div class="warnbox"><strong>${noise}</strong> : ${noiseDesc}</div>`;

    } else if (b.type === 'method') {
      const mtxt = LANG === 'fr' ? b.text_fr : b.text_en;
      html += `<div class="methodbox"><strong>🎯 ${t('Comment scorer', 'How to score')}</strong> : ${mtxt}</div>`;
    }

    html += '</div>';
  });

  html += '<div class="tags">' + f.tags.map(tag => `<span class="tag">${tag}</span>`).join('') + '</div>';
  document.getElementById('fd').innerHTML = html;
}

// ============================================================
// FLASHCARDS
// ============================================================
function initFlash() {
  fcSc = { good: 0, mid: 0, bad: 0 };
  renderFilters();
  buildDeck();
  updateInfo('flash');
}

function renderFilters() {
  const allLabel = t('Tous', 'All');
  const topics = [allLabel].concat(
    FC.reduce((acc, c) => { if (!acc.includes(c.topic)) acc.push(c.topic); return acc; }, []).sort()
  );
  const isAllActive = fcFilter === 'All' || fcFilter === 'Tous';
  document.getElementById('fc-filters').innerHTML = topics.map(tp => {
    const active = (isAllActive && tp === allLabel) || (!isAllActive && tp === fcFilter);
    return `<button class="chip${active ? ' active' : ''}" onclick="setFilter('${tp}')">${tp}</button>`;
  }).join('');
}

function setFilter(tp) {
  fcFilter = tp;
  fcSc = { good: 0, mid: 0, bad: 0 };
  renderFilters();
  buildDeck();
}

function buildDeck() {
  const allLabel = t('Tous', 'All');
  const isAll = fcFilter === allLabel || fcFilter === 'All' || fcFilter === 'Tous';
  fcDeck = (isAll ? FC : FC.filter(c => c.topic === fcFilter))
    .map(c => Object.assign({}, c))
    .sort(() => Math.random() - 0.5);
  fcIdx = 0;
  fcFlipped = false;
  renderCard();
  updateStats();
}

function renderCard() {
  const area = document.getElementById('fc-area');
  if (fcIdx >= fcDeck.length) {
    const tot = fcDeck.length;
    const pct = tot > 0 ? Math.round((fcSc.good / tot) * 100) : 0;
    area.innerHTML = `<div class="fcdone">
      <h3>${t('Deck terminé ! 🎉', 'Deck complete! 🎉')}</h3>
      <p>${t('Score : ' + fcSc.good + '/' + tot + ' sus (' + pct + '%)', 'Score: ' + fcSc.good + '/' + tot + ' knew it (' + pct + '%)')}</p>
      <button onclick="resetDeck()">${t('Recommencer', 'Restart')}</button>
    </div>`;
    document.getElementById('fc-prog').textContent = tot + ' / ' + tot;
    document.getElementById('fbar').style.width = '100%';
    return;
  }

  const c = fcDeck[fcIdx];
  const q = LANG === 'fr' ? c.q_fr : c.q_en;
  const a = LANG === 'fr' ? c.a_fr : c.a_en;

  document.getElementById('fc-prog').textContent = (fcIdx + 1) + ' / ' + fcDeck.length;
  document.getElementById('fbar').style.width = Math.round(((fcIdx + 1) / fcDeck.length) * 100) + '%';
  document.getElementById('fc-topic').textContent = c.topic;

  area.innerHTML = `
    <div class="cstage" onclick="flipCard()">
      <div class="cinner" id="ci">
        <div class="cface front">
          <div class="ftag">${t('Question', 'Question')}</div>
          <div class="fq">${q}</div>
          <div class="fhint">${t('Cliquer pour révéler', 'Click to reveal')}</div>
        </div>
        <div class="cface back">
          <div class="ftag">${t('Réponse', 'Answer')}</div>
          <div class="fa">${a}</div>
        </div>
      </div>
    </div>
    <div class="fcflip" id="fcfl">
      <button class="fcfbtn" onclick="flipCard()">${t('Révéler la réponse', 'Reveal answer')}</button>
    </div>
    <div class="fcacts" id="fca" style="display:none">
      <button class="fcb bad"  onclick="rate('bad')">${t('À retravailler', 'Study more')}</button>
      <button class="fcb mid"  onclick="rate('mid')">${t('À revoir', 'Review')}</button>
      <button class="fcb good" onclick="rate('good')">${t('Je sais', 'Knew it')}</button>
    </div>`;

  fcFlipped = false;
  updateStats();
}

function flipCard() {
  if (fcIdx >= fcDeck.length) return;
  fcFlipped = !fcFlipped;
  const ci = document.getElementById('ci');
  const fl = document.getElementById('fcfl');
  const fa = document.getElementById('fca');
  if (ci) ci.classList.toggle('flipped', fcFlipped);
  if (fl) fl.style.display = fcFlipped ? 'none' : 'flex';
  if (fa) fa.style.display = fcFlipped ? 'flex' : 'none';
}

function rate(r) {
  fcSc[r]++;
  fcIdx++;
  renderCard();
  updateStats();
}

function resetDeck() {
  fcSc = { good: 0, mid: 0, bad: 0 };
  buildDeck();
}

function updateStats() {
  document.getElementById('fc-good').textContent = fcSc.good;
  document.getElementById('fc-mid').textContent  = fcSc.mid;
  document.getElementById('fc-bad').textContent  = fcSc.bad;
  document.getElementById('fc-rem').textContent  = Math.max(0, fcDeck.length - fcIdx);
}

// ============================================================
// QUIZ
// ============================================================
function initQuiz() {
  qIdx = 0;
  qScore = 0;
  qAnswered = false;
  qOrder = QUIZ.map((_, i) => i).sort(() => Math.random() - 0.5);
  renderQ();
  updateInfo('quiz');
}

function renderQ() {
  const area = document.getElementById('quiz-area');

  if (qIdx >= qOrder.length) {
    const pct = Math.round((qScore / qOrder.length) * 100);
    const msg = pct >= 80
      ? t('Excellent ! Tu maîtrises bien le cours.', 'Excellent! You master the course well.')
      : pct >= 60
        ? t('Bien ! Quelques points à consolider.', 'Good! A few points to consolidate.')
        : t('Continue à réviser, tu vas y arriver !', "Keep reviewing, you'll get there!");

    area.innerHTML = `<div class="qres">
      <div class="qcirc">
        <span class="qbig">${qScore}/${qOrder.length}</span>
        <span class="qsub">${pct}%</span>
      </div>
      <h3>${t('Résultat final', 'Final result')}</h3>
      <p>${msg}</p>
      <button onclick="initQuiz()">${t('Recommencer', 'Restart')}</button>
    </div>`;
    return;
  }

  const q      = QUIZ[qOrder[qIdx]];
  const qt     = LANG === 'fr' ? q.q_fr    : q.q_en;
  const opts   = LANG === 'fr' ? q.opts_fr : q.opts_en;
  const letters = ['A', 'B', 'C', 'D'];
  const bw     = Math.round((qIdx / qOrder.length) * 100);
  const isLast = qIdx === qOrder.length - 1;

  area.innerHTML = `
    <div class="qtop">
      <div class="qbw"><div class="qbar" style="width:${bw}%"></div></div>
      <span class="qnum">${qIdx + 1}/${qOrder.length}</span>
    </div>
    <div class="qcard">
      <div class="qtopic">${q.topic}</div>
      <div class="qq">${qt}</div>
      <div class="qopts">
        ${opts.map((o, i) => `<button class="qopt" id="opt${i}" onclick="answer(${i})">
          <span class="lt">${letters[i]}</span>${o}
        </button>`).join('')}
      </div>
      <div class="qfb" id="qfb"></div>
      <button class="qnext" id="qnext" onclick="nextQ()">
        ${isLast ? t('Voir mes résultats', 'See my results') : t('Question suivante', 'Next question')} →
      </button>
    </div>`;

  qAnswered = false;
}

function answer(chosen) {
  if (qAnswered) return;
  qAnswered = true;
  const q = QUIZ[qOrder[qIdx]];
  document.querySelectorAll('.qopt').forEach(b => b.disabled = true);
  const fb      = document.getElementById('qfb');
  const explain = LANG === 'fr' ? q.explain_fr : q.explain_en;

  if (chosen === q.ans) {
    qScore++;
    document.getElementById('opt' + chosen).classList.add('correct');
    fb.textContent = '✓ ' + explain;
    fb.className = 'qfb show ok';
  } else {
    document.getElementById('opt' + chosen).classList.add('wrong');
    document.getElementById('opt' + q.ans).classList.add('correct');
    fb.textContent = '✗ ' + explain;
    fb.className = 'qfb show ko';
  }
  document.getElementById('qnext').classList.add('show');
}

function nextQ() {
  qIdx++;
  renderQ();
}

// ============================================================
// INIT
// ============================================================
renderNav();
renderFiche(0);
initFlash();
updateInfo('fiches');
