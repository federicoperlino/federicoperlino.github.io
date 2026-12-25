/* ==========================================================================
   site.js: shared behaviour and the list renderers.
   Pages mark where lists go, e.g. <ol data-render="teaching">,
   and this file fills them from content.js. You should not need to edit it.
   ========================================================================== */
(function () {
  'use strict';
  const S = window.SITE || {};
  const P = S.person || {};
  const published = list => (list || []).filter(item => !item.draft);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const icon = n => `<svg class="icon" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const todo = item => (item && item.todo ? ' todo' : '');

  /* Icons (GitHub and LinkedIn: Tabler Icons, MIT licence, cropped to the same 20-unit grid) -------------- */
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <symbol id="i-mail" viewBox="0 0 20 20"><rect x="2.5" y="4.5" width="15" height="11" rx="2.2"/><path d="m3.6 6.2 6.4 4.9 6.4-4.9"/></symbol>
    <symbol id="i-download" viewBox="0 0 20 20"><path d="M10 3.5v9.2M6.2 9l3.8 3.8L13.8 9M4 16.5h12"/></symbol>
    <symbol id="i-arrow" viewBox="0 0 20 20"><path d="M6.5 13.5 13.5 6.5M7.5 6.5h6v6"/></symbol>
    <symbol id="i-doc" viewBox="0 0 20 20"><path d="M5.5 2.8h6l3.5 3.5v10.9h-9.5zM11.3 2.8v3.7H15"/></symbol>
    <symbol id="i-cite" viewBox="0 0 20 20"><path d="M7.2 4.2c-1.4 0-2 .7-2 2v1.9c0 1-.6 1.8-1.5 1.9.9.1 1.5.9 1.5 1.9v1.9c0 1.3.6 2 2 2M12.8 4.2c1.4 0 2 .7 2 2v1.9c0 1 .6 1.8 1.5 1.9-.9.1-1.5.9-1.5 1.9v1.9c0 1.3-.6 2-2 2"/></symbol>
    <symbol id="i-code" viewBox="0 0 20 20"><path d="m7.2 6-4 4 4 4M12.8 6l4 4-4 4"/></symbol>
    <symbol id="i-copy" viewBox="0 0 20 20"><rect x="7" y="7" width="9.5" height="9.5" rx="2"/><path d="M13 7V5.5A2 2 0 0 0 11 3.5H5.5a2 2 0 0 0-2 2V11a2 2 0 0 0 2 2H7"/></symbol>
    <symbol id="i-text" viewBox="0 0 20 20"><path d="M4 5h12M4 9h12M4 13h8"/></symbol>
    <symbol id="i-slides" viewBox="0 0 20 20"><rect x="2.8" y="3.8" width="14.4" height="9.6" rx="1.6"/><path d="M10 13.4v3M7 16.5h6"/></symbol>
    <symbol id="i-play" viewBox="0 0 20 20"><circle cx="10" cy="10" r="7"/><path d="m8.5 7.3 4.2 2.7-4.2 2.7z"/></symbol>
    <symbol id="i-github" viewBox="2 2 20 20"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></symbol>
    <symbol id="i-linkedin" viewBox="2 2 20 20"><path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 1 0-4 0M3 7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/></symbol>
    <symbol id="i-globe" viewBox="0 0 20 20"><circle cx="10" cy="10" r="7"/><path d="M3 10h14M10 3c2 2.2 2.8 4.5 2.8 7s-.8 4.8-2.8 7c-2-2.2-2.8-4.5-2.8-7S8 5.2 10 3z"/></symbol>
  </svg>`);

  /* Header ---------------------------------------------------------------- */
  const header = $('.site-header');
  // The header shows the wordmark and the GP thread once the page title has scrolled away.
  const markerWatch = new IntersectionObserver(([e]) => { if (header) header.dataset.scrolled = String(!e.isIntersecting); }, {rootMargin: '-64px 0px 0px 0px'});
  function watchMarker(root) {
    markerWatch.disconnect();
    const marker = $('.hero-name', root) || $('.page-title', root);
    if (marker) markerWatch.observe(marker); else if (header) header.dataset.scrolled = 'true';
  }
  /* Formatting ------------------------------------------------------------ */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtDate = d => { const m = String(d || '').match(/^(\d{4})-(\d{2})/); return m ? `${MONTHS[+m[2] - 1]} ${m[1]}` : esc(d); };
  const yearOf = d => String(d || '').slice(0, 4);
  const aliases = new Set((P.aliases || [P.name]).map(a => a.toLowerCase()));
  const authorList = list => (list || []).map(a => aliases.has(String(a).replace(/\*$/, '').toLowerCase()) ? `<strong>${esc(a)}</strong>` : esc(a)).join(', ');
  const LINKS = {
    paper: ['Paper', 'doc'], arxiv: ['arXiv', 'arrow'], pdf: ['PDF', 'doc'], code: ['Code', 'code'], docs: ['Docs', 'text'],
    package: ['Package', 'download'], slides: ['Slides', 'slides'], poster: ['Poster', 'doc'], video: ['Video', 'play'],
    website: ['Website', 'globe'], event: ['Event', 'globe'], book: ['Book', 'doc']
  };
  const linkChips = links => Object.entries(links || {}).filter(([, u]) => u).map(([k, u]) => {
    const [label, ic] = LINKS[k] || [k, 'arrow'];
    return `<a class="chip" href="${esc(u)}">${icon(ic)}${esc(label)}</a>`;
  }).join('');

  const KINDS = {talk: 'Talk', invited: 'Invited talk', contributed: 'Contributed talk', presentation: 'Presentation', poster: 'Poster', seminar: 'Seminar', organiser: 'Organiser',
    'summer-school': 'Summer school', 'winter-school': 'Winter school', masterclass: 'Masterclass', conference: 'Conference'};
  const WRITING_KINDS = {poem: 'Poem', reflection: 'Reflection'};
  const LANGS = {it: 'Italian', en: 'English', fr: 'French', es: 'Spanish', de: 'German'};

  /* BibTeX, generated when an entry has none -------------------------------- */
  function bibtex(p) {
    if (p.bibtex) return p.bibtex.trim();
    const names = (p.authors || []).filter(a => !/^with /i.test(a)).map(a => a.replace(/\*$/, ''));
    const last = n => n.trim().split(/\s+/).pop();
    const first = n => n.trim().split(/\s+/).slice(0, -1).join(' ');
    const key = (last(names[0] || 'anon') + (p.year || '') + ((p.title || '').toLowerCase().match(/[a-z]{4,}/) || [''])[0]).toLowerCase().replace(/[^a-z0-9]/g, '');
    const kind = {journal: 'article', conference: 'inproceedings', workshop: 'inproceedings', chapter: 'incollection', thesis: 'phdthesis'}[p.type] || 'misc';
    const fields = [['title', `{${p.title}}`], ['author', `{${names.map(n => `${last(n)}, ${first(n)}`).join(' and\n                   ')}}`], ['year', `{${p.year}}`]];
    if (kind === 'article') fields.push(['journal', `{${p.venue}}`]);
    if (kind === 'inproceedings') fields.push(['booktitle', `{${p.venue}}`]);
    if (kind === 'incollection' && p.book) fields.push(['booktitle', `{${p.book.title}}`], ['editor', `{${p.book.editors}}`], ['publisher', `{${p.book.publisher}}`], ['chapter', `{${p.book.chapter}}`]);
    if (p.lang === 'it') fields.push(['language', '{italian}']);
    if (p.arxiv) fields.push(['eprint', `{${p.arxiv}}`], ['archivePrefix', '{arXiv}']);
    if (p.doi) fields.push(['doi', `{${p.doi}}`]);
    const w = Math.max(...fields.map(f => f[0].length));
    return `@${kind}{${key},\n${fields.map(([k, v]) => `  ${k.padEnd(w)} = ${v}`).join(',\n')}\n}`;
  }

  /* Renderers --------------------------------------------------------------- */
  const when = (text, item) => `<p class="entry-when${todo(item)}">${text}</p>`;

  const R = {};
  const byYear = list => list.slice().sort((a, b) => (b.year || 0) - (a.year || 0));
  function pubItem(p, {lead = false} = {}) {
    const url = (p.links && (p.links.paper || p.links.arxiv || p.links.pdf)) || '';
    const lang = p.lang ? ` lang="${esc(p.lang)}"` : '';
    const title = url ? `<a href="${esc(url)}">${esc(p.title)}</a>` : esc(p.title);
    const drawers = [];
    if (p.type !== 'progress' && (p.type !== 'translation' || p.bibtex)) drawers.push(`<details class="drawer"><summary class="chip">${icon('cite')}BibTeX</summary><div class="drawer-box"><pre>${esc(bibtex(p))}</pre><button class="chip chip-small copy" type="button">${icon('copy')}<span>Copy</span></button></div></details>`);
    const topics = p.topics && p.topics.length ? `<ul class="topics" aria-label="Topics">${p.topics.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
    const people = authorList(p.authors) + (p.translator ? `<span class="entry-role">, translated by ${authorList([p.translator])}</span>` : '');
    return `<li class="entry${lead ? ' entry-lead' : ''}" id="${esc(p.id || '')}" data-group="${esc(p.year)}" data-type="${esc(p.type)}">
        ${when(esc(p.year), p)}
        <div class="entry-body">
          ${p.type === 'chapter' || p.type === 'translation' ? `<p class="entry-kind">${p.type === 'chapter' ? 'Book chapter' : 'Translation'}</p>` : ''}
          <h3 class="entry-title"${lang}>${title}</h3>
          ${p.title_en ? `<p class="entry-subtitle">${esc(p.title_en)}</p>` : ''}
          <p class="entry-meta${todo(p)}">${people}</p>
          ${p.venue ? `<p class="entry-venue"${lang}>${esc(p.venue)}</p>` : ''}
          ${topics}
          <div class="entry-links">${linkChips(p.links)}${drawers.join('')}</div>
        </div>
      </li>`;
  }
  // <div data-render="publication-groups">: one section per group in content.js, in its order.
  R['publication-groups'] = () => (S.publicationGroups || []).map(g => {
    const mine = published(S.publications).filter(p => p.group === g.id);
    if (!mine.length) return '';
    const list = items => `<ol class="entries" data-group-years>${byYear(items).map(p => pubItem(p, {lead: !!g.lead})).join('')}</ol>`;
    const fields = (g.fields || []).filter(f => mine.some(p => p.field === f));
    const body = fields.length
      ? fields.map(f => `<div class="pub-field"><h3 class="pub-field-title">${esc(f)}</h3>${list(mine.filter(p => p.field === f))}</div>`).join('')
      : list(mine);
    return `<section class="section pub-group" id="${esc(g.id)}" aria-labelledby="${esc(g.id)}-h">
    <div class="wrap section-grid">
      <div class="section-rail">
        <h2 class="section-title" id="${esc(g.id)}-h">${esc(g.title)}</h2>
        ${g.note ? `<p class="rail-note">${esc(g.note)}</p>` : ''}
      </div>
      <div class="section-body">${body}</div>
    </div>
  </section>`;
  }).join('');
  R.teaching = () => published(S.teaching).map(t => `<li class="entry">
      ${when(esc(t.years), t)}
      <div class="entry-body">
        <h3 class="entry-title">${esc(t.course)}</h3>
        <p class="entry-meta">${esc(t.role)}, ${esc(t.place)}</p>
        ${t.note ? `<p class="entry-meta${todo(t)}">${t.note}</p>` : ''}
      </div>
    </li>`).join('');
  // <ol data-render="talk-list">: one line per event, newest first, each with its month; no role means I attended.
  R['talk-list'] = el => published(S.talks).filter(t => (!el.dataset.only || t.kind === el.dataset.only) && (!el.dataset.except || t.kind !== el.dataset.except)).sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))).map(t => {
    const url = t.links && (t.links.slides || t.links.event);
    const name = url ? `<a href="${esc(url)}">${esc(t.title)}</a>` : esc(t.title);
    const role = t.kind && t.kind !== 'attended' && t.kind !== el.dataset.only ? ` <em class="talk-role">(${esc(KINDS[t.kind] || t.kind)}${t.with ? ', with ' + esc(t.with) : ''})</em>` : '';
    return `<li class="entry talk-line" data-group="${esc(t.when || yearOf(t.date))}">
      ${when(`<time datetime="${esc(t.date)}">${fmtDate(t.date)}</time>`, t)}
      <p class="talk-text"><span class="talk-name">${name}</span>${role}${t.place ? `, <span class="talk-place">${esc(t.place)}</span>` : ''}</p>
    </li>`;
  }).join('');
  R.news = el => {
    const max = +el.dataset.max || undefined;     // data-max: show only the first few
    return published(S.news).slice(0, max).map(n => `<li><time datetime="${esc(n.date)}"><span class="${n.todo ? 'todo' : ''}">${fmtDate(n.date)}</span></time><p>${n.text}</p></li>`).join('');
  };
  // Each verse is its own line, so that a long verse wraps with a hanging indent and the thread can measure it.
  const verses = text => String(text || '').trim().split('\n').map(l => l.trim()
    ? `<span class="verse"><span>${esc(l)}</span></span>` : '<span class="verse gap" aria-hidden="true"></span>').join('');
  /* A small line drawing for each poem, on the page of its title, in the hand of the thread in the fold. ---------- */
  const line = (f, a, b, n = 90) => Array.from({length: n + 1}, (_, i) => f(a + (b - a) * i / n)).map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
  const {sin, cos, PI, exp} = Math, ring = (r, c = [60, 60]) => line(t => [c[0] + r * cos(t), c[1] + r * sin(t)], 0, 2 * PI);
  const ART = {
    // a lament that fades along the way, a silence, another sign
    'eta-laica': ['slate', () => [line(t => [4 + t * 88, 60 + 34 * exp(-3.6 * t) * sin(46 * t)], 0, 1, 260), ring(5, [108, 60])]],
    // the crown of thorns
    'riscatto-abbandono': ['clay', () => [0, 1, 2].map(k => line(t => { const r = 38 + 5 * sin(7 * t + k * 2 * PI / 3); return [60 + r * cos(t), 60 + r * sin(t)]; }, 0, 2 * PI, 220))
      .concat(Array.from({length: 15}, (_, i) => { const a = i * 2 * PI / 15 + .13 * sin(i * 5), o = i % 3 ? 1 : -1, r = 38 + 4 * o, q = r + o * (i % 2 ? 13 : 10), b = a + .16 * (i % 2 ? 1 : -1); return `M${(60 + r * cos(a)).toFixed(1)},${(60 + r * sin(a)).toFixed(1)}L${(60 + q * cos(b)).toFixed(1)},${(60 + q * sin(b)).toFixed(1)}`; }))],
    // a scent that rises and curls
    'tesi': ['honey', () => [0, 1, 2, 3].map(k => line(t => [60 + (k - 1.5) * 9 * t * t + (3 + 19 * t) * sin(t * 8.2 + k * .28), 114 - 106 * t - 4 * k * t], 0, 1, 120))],
    // a sound that echoes
    'reboante': ['sage', () => [6, 15, 25, 36, 48].map((r, i) => line(t => { const w = r + (i + 1) * .7 * sin(6 * t + i * 1.3); return [60 + w * cos(t), 60 + w * sin(t)]; }, -.9 + i * .5, 2 * PI - .9 + i * .5 - i * .42, 160))],
    // the sun going down on the river
    'sul-calar-della-sera': ['clay', () => [line(t => [60 + 27 * cos(t), 60 - 27 * sin(t)], 0, PI), 'M8,60H112'].concat([0, 1, 2, 3, 4].map(i => { const h = 40 - i * 7.5, y = 69 + i * 9; return line(t => [60 + t * h, y + 1.9 * sin(t * h * .32 + i * 1.7)], -1, 1, 60); }))],
    // the moon over a path
    'luna': ['honey', () => ['M66,8A25,25 0 1 0 87,41A21,21 0 0 1 66,8Z', line(t => [60 + 54 * t, 80 + 5 * t * t], -1, 1, 40), ...[-1, 1].map(k => line(t => [60 + 9 * sin(4.6 * (1 - t)) * (1 - .55 * t) + k * 17 * (1 - t) ** 1.5, 116 - 36 * t], 0, 1, 50))]],
    // the opposites that leave the one origin and return to it
    'anassimandro': ['slate', () => [1, .76, .52, .28].map(k => line(t => { const d = 1 + sin(t) ** 2; return [60 + 54 * k * cos(t) / d, 60 + 86 * k * sin(t) * cos(t) / d]; }, 0, 2 * PI, 160))],
    // sharp images against still waters
    'esperimenti-ermetici-1': ['sage', () => [0, 1, 2].map(i => 'M' + Array.from({length: 11}, (_, k) => `${8 + k * 10.4},${(34 + i * 9 + (k % 2 ? 1 : -1) * (15 - 11 * k / 10) * (k % 3 ? 1 : .55)).toFixed(1)}`).join('L')).concat([0, 1, 2, 3].map(i => line(t => [8 + 104 * t, 76 + i * 9 + (6 - 1.6 * i) * (1 - t) * sin(t * 15 + i)], 0, 1, 80)))],
    // the bright, longing eyes
    'esperimenti-ermetici-2': ['clay', () => [line(t => [60 + 52 * t, 60 - 30 * (1 - t * t)], -1, 1), line(t => [60 + 52 * t, 60 + 26 * (1 - t * t)], -1, 1), ring(6.5)].concat(Array.from({length: 22}, (_, i) => { const a = i * 2 * PI / 22, r = i % 2 ? 19.5 : 16; return `M${(60 + 10.5 * cos(a)).toFixed(1)},${(60 + 10.5 * sin(a)).toFixed(1)}L${(60 + r * cos(a)).toFixed(1)},${(60 + r * sin(a)).toFixed(1)}`; }))]
  };
  const drawing = id => (ART[id] ? `<svg class="leaf-art" viewBox="0 0 120 120" aria-hidden="true" focusable="false">${ART[id][1]().map(d => `<path d="${d}"/>`).join('')}</svg>` : '');
  R.writing = () => {
    return published(S.writing).map(w => {
      const lang = esc(w.lang || 'it');
      const body = w.kind === 'poem'
        ? `<blockquote class="poem" lang="${lang}">${verses(w.text)}</blockquote>`
        : `<div class="reflection-text" lang="${lang}">${w.text || ''}</div>`;
      const translation = w.translation ? `<details class="drawer"><summary class="chip">${icon('globe')}English translation</summary><p class="translation" lang="en">${esc(w.translation.trim())}</p></details>` : '';
      // Language is named only when it is not Italian, the language of most pieces.
      const meta = [w.kind !== 'poem' && (WRITING_KINDS[w.kind] || w.kind), w.lang && w.lang !== 'it' && (LANGS[w.lang] || w.lang), w.year].filter(Boolean).join(', ');
      const title = w.title
        ? `<h3 class="leaf-title" lang="${lang}">${esc(w.title)}</h3>`
        : `<h3 class="leaf-title untitled" lang="it">Senza titolo</h3>`;
      return `<li class="leaf" id="${esc(w.id || '')}" data-type="${esc(w.kind)}"${ART[w.id] ? ` data-tone="${ART[w.id][0]}"` : ''}>
        <div class="leaf-verso">${title}${w.subtitle ? `<p class="leaf-subtitle" lang="${lang}">${esc(w.subtitle)}</p>` : ''}${meta ? `<p class="leaf-meta">${esc(meta)}</p>` : ''}${drawing(w.id)}</div>
        <div class="leaf-recto">
          <svg class="leaf-thread" aria-hidden="true" focusable="false"><path class="leaf-spine"/><path class="leaf-line"/><circle class="leaf-knot" r="3"/></svg>
          ${body}
          ${w.note ? `<div class="leaf-note">${w.note}</div>` : ''}
          ${translation ? `<div class="entry-links">${translation}</div>` : ''}
        </div>
      </li>`;
    }).join('');
  };

  /* The thread in the fold of each poem: it leaves the fold at every verse, as far as the verse is long,
     and returns to it between stanzas. It is redrawn whenever the poem reflows. ------------------------- */
  const threadWatch = 'ResizeObserver' in window ? new ResizeObserver(entries => requestAnimationFrame(() => entries.forEach(e => drawThread(e.target)))) : null;
  function drawThread(leaf) {
    const svg = $('.leaf-thread', leaf), poem = $('.poem', leaf), path = $('.leaf-line', leaf);
    if (!svg || !poem || !path) return;
    const lines = $$('.verse', poem);
    const W = parseFloat(getComputedStyle(svg).width) || 0, H = poem.offsetHeight;
    if (!lines.length || !W || !H) return;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = `${H}px`;
    const spine = W - 1, widths = lines.map(v => v.classList.contains('gap') ? 0 : v.firstChild.getBoundingClientRect().width);
    const longest = Math.max(...widths, 1), reach = W - 8;
    const pts = [[spine, 0]];
    lines.forEach((v, i) => pts.push([spine - reach * widths[i] / longest, v.offsetTop + v.offsetHeight / 2]));
    pts.push([spine, H]);
    // A smooth curve through the points (Catmull-Rom, drawn as cubic Béziers).
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, pts.length - 1)];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1.map(n => n.toFixed(1))} ${c2.map(n => n.toFixed(1))} ${p2.map(n => n.toFixed(1))}`;
    }
    path.setAttribute('d', d);
    $('.leaf-spine', leaf).setAttribute('d', `M${spine},0V${H}`);
    const knot = $('.leaf-knot', leaf), first = pts[1];
    knot.setAttribute('cx', first[0].toFixed(1)); knot.setAttribute('cy', first[1].toFixed(1));
  }
  function threads(root) {
    $$('.leaf', root).forEach(leaf => { drawThread(leaf); if (threadWatch) threadWatch.observe(leaf); });
    if (document.fonts) document.fonts.ready.then(() => $$('.leaf', root).forEach(drawThread));
  }
  const facts = list => published(list).map(f => `<li class="fact"><span class="entry-when${todo(f)}">${esc(f.when)}</span><span><span class="${f.todo ? 'todo' : ''}">${esc(f.what)}</span>${f.note ? `<span class="fact-note">${esc(f.note)}</span>` : ''}</span></li>`).join('');
  R.education = () => facts(S.education);
  R.experience = () => facts(S.experience);
  R.awards = () => facts(S.awards);
  R.service = () => facts(S.service);
  /* Year labels: only the first entry of each year shows it ---------------- */
  function relabel(list) {
    let previous = null;
    $$(':scope > .entry', list).forEach(li => {
      if (li.hidden || !li.dataset.group) return;
      const label = $('.entry-when', li);
      if (!li.classList.contains('talk-line')) label.style.visibility = li.dataset.group === previous ? 'hidden' : '';   // talks carry a date each
      li.classList.toggle('group-start', li.dataset.group !== previous);
      previous = li.dataset.group;
    });
  }

  /* Fill a freshly loaded page (or part of one) from content.js ------------- */
  function hydrate(root) {
  $$('[data-render]', root).forEach(el => {
    const fn = R[el.dataset.render];
    if (!fn) return;
    el.innerHTML = fn(el);
    if (!el.children.length && el.dataset.empty) el.outerHTML = `<p class="empty">${esc(el.dataset.empty)}</p>`;
  });
  // Hide blocks whose list came out empty (for example "Awards" before you add any).
  $$('[data-hide-empty]', root).forEach(block => { const list = $('[data-render]', block); if (list && !list.children.length) block.hidden = true; });

  /* Counts and person details -------------------------------------------------- */
  $$('[data-person="email"]', root).forEach(a => {
    a.href = `mailto:${P.email}`;
  });
  $$('[data-person="cv"]', root).forEach(a => { a.hidden = !P.cv; const li = a.closest('.contact-icons li'); if (li) li.hidden = !P.cv; if (P.cv) a.href = P.cv; });
  $$('[data-year]', root).forEach(el => { el.textContent = new Date().getFullYear(); });

  $$('[data-group-years]', root).forEach(relabel);
  threads(root);

  watchMarker(root);
  }
  hydrate(document);

  /* Copy buttons -------------------------------------------------------------- */
  document.addEventListener('click', async e => {
    const button = e.target.closest('.copy'); if (!button) return;
    const label = $('span', button), text = button.parentElement.querySelector('pre').textContent;
    try { await navigator.clipboard.writeText(text); label.textContent = 'Copied'; }
    catch (_) {
      const range = document.createRange(); range.selectNodeContents(button.parentElement.querySelector('pre'));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range); label.textContent = 'Selected';
    }
    setTimeout(() => { label.textContent = 'Copy'; }, 1800);
  });

  /* Content is drawn after load, so jump to #anchors once it exists. --------- */
  function jumpToHash(smooth) {
    if (location.hash.length < 2) return false;
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) requestAnimationFrame(() => target.scrollIntoView({block: 'start', behavior: smooth ? 'smooth' : 'auto'}));
    return !!target;
  }
  jumpToHash(false);

  /* Moving between pages ---------------------------------------------------------
     Links to other pages of the site are loaded in place: the new page's <main>
     replaces the old one, while the header, the footer and the deep GP canvas
     stay, so the samples can morph into the next page's view. Opened from the
     file system (no fetch), links fall back to normal page loads.           */
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canFetch = /^https?:$/.test(location.protocol);
  const pages = new Map();
  let shownPath = location.pathname;
  const fetchPage = href => {
    if (!pages.has(href)) pages.set(href, fetch(href, {credentials: 'same-origin'}).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).catch(err => { pages.delete(href); throw err; }));
    return pages.get(href);
  };
  const sitePage = a => {
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return null;
    const url = new URL(a.getAttribute('href'), location.href);
    if (url.origin !== location.origin || !/(\.html|\/)$/.test(url.pathname)) return null;
    return url;
  };
  const samePage = url => url.pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, '');
  let busy = false;
  async function go(url, push) {
    if (busy) return; busy = true;
    const href = url.href.split('#')[0];
    let html;
    try { html = await fetchPage(href); } catch (_) { busy = false; location.href = url.href; return; }
    const doc = new DOMParser().parseFromString(html, 'text/html'), incoming = doc.querySelector('main');
    if (!incoming) { busy = false; location.href = url.href; return; }
    const main = $('main');
    if (!reduced.matches) { main.classList.add('leaving'); await new Promise(r => setTimeout(r, 160)); }
    if (push) { try { history.pushState({}, '', url.href); } catch (_) {} }
    document.title = doc.title;
    document.body.className = incoming.dataset.body || doc.body.className;
    const description = doc.querySelector('meta[name="description"]'), mine = $('meta[name="description"]');
    if (description && mine) mine.setAttribute('content', description.getAttribute('content'));
    $$('.site-nav a').forEach(a => {
      const twin = doc.querySelector(`.site-nav a[href="${a.getAttribute('href')}"]`);
      if (twin && twin.getAttribute('aria-current')) a.setAttribute('aria-current', twin.getAttribute('aria-current')); else a.removeAttribute('aria-current');
    });
    const fresh = document.importNode(incoming, true);
    if (!reduced.matches) fresh.classList.add('entering');
    main.replaceWith(fresh);
    shownPath = url.pathname;
    window.scrollTo({top: 0, left: 0, behavior: 'instant'});
    hydrate(fresh);
    if (window.DGP) window.DGP.attach($('[data-stage]', fresh));
    jove(fresh);
    requestAnimationFrame(() => requestAnimationFrame(() => fresh.classList.remove('entering')));
    const heading = $('h1', fresh);
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({preventScroll: true}); }
    if (url.hash) jumpToHash(true);
    busy = false;
  }
  // The home figure's scripts load on the pages that have it, also when one arrives by navigation.
  function jove(root) {
    const el = $('[data-jove]', root);
    if (window.Jove) { window.Jove.attach(el); return; }
    if (!el || jove.loading) return;
    jove.loading = true;
    const me = $('script[src*="site.js"]'), base = me ? me.src.replace(/site\.js(\?.*)?$/, '') : 'assets/', q = me && me.src.includes('?') ? me.src.slice(me.src.indexOf('?')) : '';
    const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = base + src + q; s.onload = ok; s.onerror = no; document.body.appendChild(s); });
    load('jove-data.js').then(() => load('jove.js')).catch(() => {}).finally(() => { jove.loading = false; });
  }
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]'), url = sitePage(a);
    if (!url) return;
    if (samePage(url) && url.hash) return;                        // an anchor on this page
    if (!canFetch) return;
    e.preventDefault();
    if (samePage(url)) { window.scrollTo({top: 0, behavior: reduced.matches ? 'auto' : 'smooth'}); return; }
    go(url, true);
  });
  addEventListener('popstate', () => {
    if (location.pathname === shownPath) return;                  // an anchor on the page already shown: the browser scrolls to it
    if (canFetch) go(new URL(location.href), false);
  });
  // Start loading a page as soon as the pointer heads for its link.
  if (canFetch) document.addEventListener('pointerover', e => {
    const url = sitePage(e.target.closest && e.target.closest('a[href]'));
    if (url && !samePage(url)) fetchPage(url.href.split('#')[0]).catch(() => {});
  });
})();
