/* Projects section on the home page: the mirror of Research (#work).
   Research pins a half disc at the bottom and moves its cards along it as you scroll.
   This section pins the other half at the top, upside down, and moves the project cards the same way,
   with the same motion maths (assets/main-*.js, Research orbit), flipped vertically.
   The home page is a built app, so this adds the section after #work once the app has rendered.
   Data: assets/projects-data.js. The centre card opens projects.html at that project's panel. */
(function () {
  var COL = {sport:'#f2c14a',pt:'#33c2b4',eng:'#4f86ff',neuro:'#8b7bff',psych:'#ff8a4c',access:'#4fc983'};
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var img = function (p) { return 'media/' + p.replace(/\.(jpe?g|png)$/i, '.webp'); };
  var ym = function (s) { return s ? +s.slice(0, 4) + (+s.slice(5, 7) - 1) / 12 : 9999; };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STEP = 44; /* vh of scroll per card (Research uses 62 for 13 cards) */

  var W = 'min(118vh,1180px)';
  var css = '' +
  '.pf{position:relative}' +
  /* the disc: same size and look as Research, hung from the top so its lower half shows */
  '.pf .rr-disc{top:0;margin-top:calc(' + W + ' / 2.94118 - ' + W + ')}' +
  /* the band between Research and Projects: the middle slice of the same circle, so the two halves close into one disc.
     Research shows a cap of height h = W/2.94118 whose centre lies W/2 - h below its edge; Projects mirrors it.
     A band of height W - 2h, with the disc centred in it, puts all three slices on one centre. */
  '.pf-gap{position:relative;height:calc(' + W + ' - 2 * ' + W + ' / 2.94118);overflow:hidden;pointer-events:none;--c:#8b7bff}' +
  '.pf-gap .rr-disc{top:0;margin-top:calc(' + W + ' / -2.94118)}' +
  '.pf .pf-w{transition:opacity .45s ease}.pf .pf-wp{opacity:0}.pf.own .pf-wr{opacity:0}.pf.own .pf-wp{opacity:1}' +
  '.pf .rr-card{top:56%;text-decoration:none;color:inherit}' +
  '.pf-head{position:absolute;left:var(--pad);bottom:clamp(28px,7vh,72px);z-index:12;max-width:34ch}' +
  '.pf-head .label{margin:0 0 1.6vh}' +
  '.pf-head h2{font:800 clamp(40px,6vw,92px)/.9 var(--f-disp);letter-spacing:-.055em;margin:6px 0 8px}' +
  '.pf-head p.sub{color:var(--muted,#9aa3b6);margin:0;font-size:15px;line-height:1.55}' +
  '.pf-side{position:absolute;right:var(--pad);bottom:clamp(28px,7vh,72px);z-index:12;display:grid;justify-items:end;gap:14px}' +
  '.pf-count{font:500 11px/1 var(--f-mono);letter-spacing:.18em;color:var(--ink-3,#7b8395)}' +
  '.pf-count b{color:#fff;font-weight:500}' +
  '.pf-all{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 18px;border-radius:99px;background:#fff;color:#0b0e14;font:500 13.5px/1 var(--f-body);text-decoration:none;transition:transform .16s ease-out}' +
  '.pf-all:active{transform:scale(.97)}' +
  '.rr-all{position:absolute;right:var(--pad);top:clamp(84px,13vh,130px);z-index:12}' +
  '@media (max-width:860px){.rr-all{top:auto;bottom:56px;right:var(--pad);height:36px;padding:0 14px;font-size:12.5px}}' +
  '.pf .rr-hint{bottom:clamp(36px,7vh,80px)}' +
  '@media (max-width:860px){.pf-head{bottom:22px}.pf-head h2{font-size:34px;margin:4px 0}.pf-head p.sub{display:none}.pf-side{bottom:22px}.pf-count{display:none}.pf .rr-card{top:52%}}' +
  /* reduced motion: a plain row of cards */
  '.pf.still{height:auto!important}.pf.still .rr-stage{position:relative;height:auto;padding:clamp(96px,14vh,160px) 0 40px;overflow:visible}' +
  '.pf.still .rr-disc,.pf.still .rr-hint{display:none}.pf.still .pf-head,.pf.still .pf-side{position:static;margin:0 var(--pad) 24px}' +
  '.pf.still .pf-row{display:flex;gap:18px;overflow-x:auto;padding:10px var(--pad) 30px}.pf.still .rr-card{position:static;flex:none;transform:none!important}';

  function build() {
    if (document.getElementById('projects') || !window.PROJECTS) return true;
    var work = document.getElementById('work'), practice = document.getElementById('practice');
    if (!work || !practice) return false;

    /* on the home page: the CogSci:IN study projects and the symposium talk; Research shows the studies and placements,
       Practice the ventures and societies, so nothing appears twice. projects.html keeps the full list. */
    var list = window.PROJECTS.filter(function (p) { return p.soc; }).sort(function (a, b) { return ym(b.e || '9999-12') - ym(a.e || '9999-12') || ym(b.s) - ym(a.s); });
    var N = list.length, first = Math.min.apply(null, list.map(function (p) { return +p.s.slice(0, 4); }));
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    /* Research's ring (path, words, length) read from the page, so the band continues it exactly */
    var rTP = work.querySelector('.rr-disc textPath'), rPath = rTP && work.querySelector(rTP.getAttribute('href'));
    var rD = rPath ? rPath.getAttribute('d') : 'M500,500 m-410,0 a410,410 0 1,1 820,0 a410,410 0 1,1 -820,0';
    var rWords = rTP ? rTP.textContent : 'RESEARCH · STUDIES, PLACEMENTS, STUDY PROJECTS · 2021–2026 · ';
    var rLen = (rTP && rTP.getAttribute('textLength')) || '2560';
    var REND = -(work.querySelectorAll('.rr-card').length - 1) * 60; /* where Research's ring stops turning */
    var spin = function () { return window.__pfSpin || 0; };
    var researchCol = function () { return getComputedStyle(work).getPropertyValue('--c').trim() || '#8b7bff'; };
    var sec = document.createElement('section');
    sec.id = 'projects'; sec.className = 'rr pf' + (reduced ? ' still' : ''); sec.setAttribute('aria-label', 'Extracurricular');
    sec.style.height = 'calc(100vh + ' + N + ' * ' + STEP + 'vh)';
    var ring = 'EXTRACURRICULAR · COGSCI:IN STUDY PROJECTS · ' + first + '–2026 · '; /* about as long as Research's ring */
    var cards = list.map(function (p, i) {
      var ph = p.imgs.length
        ? '<span class="rr-photo"><img src="' + img(p.imgs[0][0]) + '" alt="" loading="lazy" decoding="async"' + (p.photo ? ' style="object-position:50% 35%"' : '') + '></span>'
        : '<span class="rr-photo none"><em>' + esc(p.em || p.title) + '</em></span>';
      return '<button type="button" class="rr-card" data-i="' + i + '" style="--c:' + COL[p.d[0]] + '" aria-haspopup="dialog" aria-label="' + esc(p.title + '. ' + p.when + '. ' + p.role) + '">' +
        ph + '<span class="rr-label"><small>' + esc(p.when) + '</small><b>' + esc(p.title) + '</b><i>' + esc(p.role) + '</i></span></button>';
    }).join('');
    sec.innerHTML =
      '<div class="rr-stage">' +
        /* counter-clockwise ring, so the words read upright along the lower edge */
        '<div class="rr-disc" aria-hidden="true"><svg viewBox="0 0 1000 1000"><defs><path id="pf-ring" d="M500,500 m-410,0 a410,410 0 1,0 820,0 a410,410 0 1,0 -820,0"/><path id="pf-ring-r" d="' + rD + '"/></defs>' +
        '<text class="pf-w pf-wr"><textPath href="#pf-ring-r" textLength="' + rLen + '" lengthAdjust="spacing">' + esc(rWords) + '</textPath></text>' +
        '<text class="pf-w pf-wp"><textPath href="#pf-ring" textLength="2560" lengthAdjust="spacing">' + ring + '</textPath></text></svg></div>' +
        '<div class="pf-row">' + cards + '</div>' +
        '<p class="rr-hint">Keep scrolling <span aria-hidden="true">↓</span></p>' +
        '<div class="pf-head"><p class="label">CogSci:IN · study projects</p><h2>Extracurricular</h2>' +
        '<p class="sub">' + N + ' CogSci:IN study projects and talks, ' + first + '–2026: reviews, proposals and team projects. Each one says what it was.</p></div>' +
        '<div class="pf-side"><p class="pf-count"><b>01</b> / ' + String(N).padStart(2, '0') + '</p><a class="pf-all" href="projects.html">See all ' + window.PROJECTS.length + ' <span aria-hidden="true">→</span></a></div>' +
      '</div>';
    var gap = document.createElement('div');
    gap.className = 'pf-gap'; gap.setAttribute('aria-hidden', 'true');
    /* both sections reach 0° of turn at the hand-over (Research ends at 720°, Projects starts at 0°),
       so the band draws both rings at 0°: Research's above the middle line, Projects' below it */
    /* the band carries Research's whole ring at 0° of turn, which is where both sections stand at the hand-over */
    gap.innerHTML = '<div class="rr-disc"><svg viewBox="0 0 1000 1000"><defs><path id="pg-r" d="' + rD + '"/></defs>' +
      '<text><textPath href="#pg-r" textLength="' + rLen + '" lengthAdjust="spacing">' + esc(rWords) + '</textPath></text></svg></div>';
    gap.style.setProperty('--c', researchCol());
    if (!reduced) practice.parentNode.insertBefore(gap, practice);
    practice.parentNode.insertBefore(sec, practice);
    window.dispatchEvent(new Event('resize'));
    if (reduced) return true;

    /* While the whole circle is on screen, the ring turns by itself (all three slices together),
       and Research's "Details and materials" line fades as its stage leaves. */
    var gsvg = gap.querySelector('svg'), rHint = work.querySelector('.rr-hint');
    if (rHint) rHint.style.transition = 'opacity .35s ease';
    var gOn = false, gRaf = 0, last = 0, SPEED = 9; /* degrees per second */
    function junction(now) {
      gRaf = 0; if (!gOn) { last = 0; return; }
      gRaf = requestAnimationFrame(junction);
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      window.__pfSpin = (window.__pfSpin || 0) + SPEED * dt;
      gsvg.style.transform = 'rotate(' + (REND + window.__pfSpin).toFixed(2) + 'deg)';
    }
    gsvg.style.transform = 'rotate(' + REND + 'deg)';
    new IntersectionObserver(function (e) { gOn = e[0].isIntersecting; if (gOn && !gRaf) gRaf = requestAnimationFrame(junction); }).observe(gap);
    function hint() {
      var away = work.getBoundingClientRect().bottom < innerHeight - 4, ra = work.querySelector('.rr-all');
      if (rHint) rHint.style.opacity = away ? '0' : '';
      if (ra) { ra.style.transition = 'opacity .35s ease'; ra.style.opacity = away ? '0' : ''; ra.style.pointerEvents = away ? 'none' : ''; }
    }
    addEventListener('scroll', hint, { passive: true }); hint();

    var els = [].slice.call(sec.querySelectorAll('.rr-card')), svg = sec.querySelector('.rr-disc svg');
    var hint = sec.querySelector('.rr-hint'), count = sec.querySelector('.pf-count b');
    var t = 0, cur = -1, on = false, raf = 0, lastCol = '', lastOwn = null;
    var io = new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(frame); }, { rootMargin: '200px' });
    io.observe(sec);

    function frame() {
      raf = 0; if (!on) return; raf = requestAnimationFrame(frame);
      var r = sec.getBoundingClientRect();
      var target = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))) * (N - 1);
      var d = target - t; t += d * 0.09;
      var span = Math.min(innerWidth * 0.44, 600), blur = Math.min(9, Math.abs(d) * 26);
      els.forEach(function (el, n) {
        var k = n - t, a = Math.abs(k);
        if (a > 3) { el.style.opacity = '0'; el.style.visibility = 'hidden'; return; }
        el.style.visibility = '';
        /* Research: translateY(+a*30), rotate(-7 + k*6). Mirrored: up, and the angle flips. */
        el.style.transform = 'translate(-50%, -50%) translateX(' + (k * span).toFixed(1) + 'px) translateY(' + (-a * 30).toFixed(1) + 'px) rotate(' + (7 - k * 6).toFixed(2) + 'deg) scale(' + (1 - Math.min(0.3, a * 0.2)).toFixed(3) + ')';
        el.style.zIndex = String(10 - Math.round(a * 2));
        el.style.filter = blur > 0.4 ? 'blur(' + blur.toFixed(1) + 'px)' : '';
        el.style.opacity = a > 2.4 ? '0' : '1';
      });
      svg.style.transform = 'rotate(' + (REND + t * 60 + spin()).toFixed(2) + 'deg)';
      /* the whole circle keeps Research's colour until this section is fully in place, then takes the card's */
      var col = r.top > 1 ? researchCol() : COL[list[Math.round(t)].d[0]];
      if (col !== lastCol) { lastCol = col; sec.style.setProperty('--c', col); gap.style.setProperty('--c', researchCol()); }
      var own = r.top <= 1; /* words follow the same rule as the colour */
      if (own !== lastOwn) { lastOwn = own; sec.classList.toggle('own', own); }
      var i = Math.round(t);
      if (i !== cur) {
        if (els[cur]) els[cur].classList.remove('on');
        cur = i; els[i].classList.add('on');
        count.textContent = String(i + 1).padStart(2, '0');
        hint.innerHTML = i === 0 ? 'Keep scrolling <span aria-hidden="true">↓</span>' : 'Details and materials <span aria-hidden="true">+</span>';
      }
    }

    /* the centre card opens its project; a side card first comes to the centre, as in Research */
    sec.addEventListener('click', function (e) {
      var a = e.target.closest('.rr-card'); if (!a) return;
      var i = +a.dataset.i; e.preventDefault();
      if (i === cur) { openPanel(list[i], a); return; }
      var r = sec.getBoundingClientRect();
      scrollTo({ top: r.top + scrollY + i / (N - 1) * (r.height - innerHeight), behavior: 'smooth' });
    });

    /* ---- detail panel: the Research panel (.rp-wrap / .rp from the site's CSS), opened from the card ---- */
    var url = function (h) { return /^https?:/.test(h) ? h : h; };
    var md = function (t) { return esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); };
    var layer = null, back = null;
    function openPanel(p, from) {
      closePanel(true); back = from;
      var k = function (t, b) { return b ? '<p class="rp-k">' + t + '</p>' + b : ''; };
      var text = '<p class="rc-when">' + esc(p.when) + '</p><h3>' + esc(p.title) + '</h3>' +
        '<p class="rp-lab">' + esc(p.lab).replace(/Prof\. /g, 'Prof.&nbsp;') + '</p>' +
        '<p class="rp-sum">' + md(p.sum) + '</p>' +
        k('Background', p.bg && '<p>' + md(p.bg) + '</p>') +
        k('What was done', p.how && '<p>' + md(p.how) + '</p>') +
        k(p.resk || 'Main results', p.res && '<ul class="rp-res">' + p.res.map(function (x) { return '<li>' + md(x) + '</li>'; }).join('') + '</ul>') +
        '<p class="rp-k">Role and output</p><p>' + md(p.role) + '</p>' +
        (p.links.length ? '<p class="rp-links">' + p.links.map(function (l) { return '<a href="' + esc(url(l[1])) + '" target="_blank" rel="noreferrer">' + esc(l[0]) + ' ↗</a>'; }).join('') + '</p>' : '');
      var media = p.imgs.length ? p.imgs.map(function (m) {
          return '<figure class="pic"><button type="button" class="zoom" aria-label="Enlarge: ' + esc(m[1]) + '"><img src="' + img(m[0]) + '" alt="' + esc(m[1]) + '" loading="lazy"></button><figcaption>' + esc(m[1]) + '</figcaption></figure>';
        }).join('') : '<p class="rp-none">No poster or photo for this entry.</p>';
      layer = document.createElement('div');
      layer.className = 'rp-wrap'; layer.setAttribute('data-lenis-prevent', '');
      layer.innerHTML = '<div class="rp" role="dialog" aria-modal="true" aria-label="' + esc(p.title) + '" style="--c:' + COL[p.d[0]] + '">' +
        '<button type="button" class="rp-x" aria-label="Close">×</button><div class="rp-text">' + text + '</div><div class="rp-media">' + media + '</div></div>';
      document.body.appendChild(layer);
      var rp = layer.querySelector('.rp'); layer.querySelector('.rp-x').focus({ preventScroll: true });
      if (from && !reduced) { /* grow out of the card, as the Research panel does */
        var f = from.getBoundingClientRect(), n = rp.getBoundingClientRect();
        rp.style.transformOrigin = '0 0'; rp.style.transition = 'none';
        rp.style.transform = 'translate(' + (f.left - n.left) + 'px, ' + (f.top - n.top) + 'px) scale(' + Math.max(.02, f.width / n.width) + ', ' + Math.max(.02, f.height / n.height) + ')';
        requestAnimationFrame(function () { requestAnimationFrame(function () { rp.style.transition = 'transform 360ms cubic-bezier(.23,1,.32,1)'; rp.style.transform = 'none'; }); });
      }
      layer.addEventListener('click', function (e) {
        if (e.target === layer || e.target.closest('.rp-x')) { closePanel(); return; }
        var z = e.target.closest('.zoom'); /* the site's own image zoom */
        if (z) dispatchEvent(new CustomEvent('zoom', { detail: z.querySelector('img') }));
      });
    }
    function closePanel(quiet) {
      if (!layer) return; layer.remove(); layer = null;
      if (!quiet && back) back.focus({ preventScroll: true });
    }
    /* Research gets the same way out: a button to the full list, filtered to research */
    var rStage = work.querySelector('.rr-stage');
    if (rStage && !rStage.querySelector('.rr-all')) {
      var nR = window.PROJECTS.filter(function (p) { return p.cat === 'research'; }).length;
      var ra = document.createElement('a');
      ra.className = 'pf-all rr-all'; ra.href = 'projects.html?cat=research';
      ra.innerHTML = 'See all research <span aria-hidden="true">→</span>';
      rStage.appendChild(ra);
      if (typeof hint === 'function') hint();
    }
    /* arriving at ./#projects from another page: go there once the intro has let go of the scroll */
    if (location.hash === '#projects') {
      var tries = 0, go = setInterval(function () {
        var c = document.documentElement.className;
        if (!/locked|lenis-stopped/.test(c) || ++tries > 40) { clearInterval(go); scrollTo({ top: sec.getBoundingClientRect().top + scrollY, behavior: 'instant' }); }
      }, 200);
    }
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && layer && !document.documentElement.classList.contains('zoomed')) closePanel(); });
    return true;
  }

  if (!build()) {
    var mo = new MutationObserver(function () { if (build()) mo.disconnect(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
