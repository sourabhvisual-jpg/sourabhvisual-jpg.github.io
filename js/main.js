(function () {
  var $ = function (id) { return document.getElementById(id); };
  var all = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hover = matchMedia('(hover: hover)').matches;
  var small = matchMedia('(max-width: 760px)');
  var online = location.protocol !== 'file:';
  var mail = 'contactsourabhpathak@gmail.com';
  var short = function (n) { return n >= 10000 ? Math.floor(n / 1000) + 'K' : n >= 1000 ? (Math.floor(n / 100) / 10) + 'K' : '' + n; };
  $('yr').textContent = new Date().getFullYear();

  /* ---------- loading video on any host ----------
     iPhones only play video when the host can send parts of a file. Some free
     hosts cannot, so there the whole file is fetched first and then played. */
  var ua = navigator.userAgent;
  var apple = /iP(hone|ad|od)/.test(ua) || (/Safari/.test(ua) && !/Chrom|Edg|Android/.test(ua)) || /[?&]whole/.test(location.search);
  var parts = !online ? Promise.resolve(true) : fetch('media/collage/flag.webp', { headers: { Range: 'bytes=0-1' }, cache: 'no-store' })
    .then(function (r) { return r.status === 206; }).catch(function () { return true; });
  var kept = {};
  function whole(url, tell) {
    if (kept[url]) return kept[url];
    return kept[url] = fetch(url).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      var size = +r.headers.get('content-length'), got = 0, bits = [], rd = r.body.getReader();
      return (function next() {
        return rd.read().then(function (c) {
          if (c.done) return URL.createObjectURL(new Blob(bits, { type: 'video/mp4' }));
          bits.push(c.value); got += c.value.length; if (tell && size) tell(Math.min(1, got / size)); return next();
        });
      })();
    }).catch(function (e) { delete kept[url]; throw e; });
  }
  function load(v, url, tell) {
    if (!apple || !online) { v.src = url; return Promise.resolve(); }
    return parts.then(function (ok) {
      if (ok) { v.src = url; return; }
      return whole(url, tell).then(function (u) { v.src = u; }, function () { v.src = url; });
    });
  }

  /* ---------- player ---------- */
  var dlg = $('player'), stage = $('stage'), reel = $('reel'), loud = false;
  function ytId(url) { var m = /(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/.exec(url); return m ? m[1] : url; }
  function open(v) {
    var id = v.youtube && ytId(v.youtube);
    /* YouTube will not play inside a page opened straight from a folder */
    if (id && !online) { window.open('https://www.youtube.com/watch?v=' + id, '_blank', 'noopener'); return; }
    dlg.style.setProperty('--r', v.shape === 'tall' ? 9 / 16 : 16 / 9);
    $('dlgTitle').textContent = v.title;
    stage.replaceChildren(); stage.style.backgroundImage = '';
    if (id) {
      var f = el('iframe');
      f.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allowFullscreen = true; f.title = v.title;
      stage.append(f);
    } else {
      var m = el('video'), w = el('i', 'wait'), pic = cover(v);
      m.controls = m.playsInline = true; m.loop = !!v.short; m.poster = pic; stage.style.backgroundImage = 'url("' + pic + '")';
      stage.append(m, w);
      load(m, 'media/video/' + v.file + '.mp4', function (p) { w.style.transform = 'scaleX(' + p + ')'; }).then(function () {
        w.remove(); if (m.isConnected) m.play().catch(function () {});
      });
    }
    dlg.showModal(); choose();
  }
  dlg.addEventListener('close', function () { if (!dlg.open) { stage.replaceChildren(); choose(); } });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  $('closePlayer').addEventListener('click', function () { dlg.close(); });

  /* ---------- one video at a time ----------
     Everything that can play registers here. The one nearest the middle of the
     screen plays, all the others stand still. */
  var spots = [], spot = null;
  function addSpot(e, set) { spots.push({ e: e, set: set }); }
  function choose() {
    var best = null, far = 1e9, top = 64, H = innerHeight;
    if (!dlg.open && !document.hidden) spots.forEach(function (s) {
      var r = s.e.getBoundingClientRect(), seen = Math.min(r.bottom, H) - Math.max(r.top, top);
      if (seen < Math.min(r.height, H - top) * .4) return;
      var d = Math.abs((r.top + r.bottom) / 2 - (H + top) / 2); if (d < far) { far = d; best = s; }
    });
    if (best === spot) return;
    if (spot) spot.set(false); spot = best; if (spot) spot.set(true);
  }
  document.addEventListener('visibilitychange', function () { choose(); });

  /* ---------- a video as a clip ---------- */
  function cover(v) { return 'media/poster/' + (v.preview || v.file) + '.jpg'; }
  function run(b, on) {
    var v = b && b.querySelector('video'); if (!v) return;
    b.want = on;
    if (!on) { v.pause(); b.classList.remove('on'); return; }
    var go = function () { if (b.want) v.play().then(function () { if (b.want) b.classList.add('on'); }).catch(function () {}); };
    if (v.dataset.src) { var u = v.dataset.src; delete v.dataset.src; load(v, u).then(go); } else go();
  }
  function clip(v) {
    var b = el('button', 'clip ' + v.shape), img = el('img');
    b.type = 'button'; b.setAttribute('aria-label', 'Play: ' + v.title);
    img.alt = ''; img.decoding = 'async'; img.loading = 'lazy'; img.draggable = false; img.src = cover(v); b.append(img);
    if (!calm) {
      var l = el('video'); l.muted = l.loop = l.playsInline = true; l.preload = 'none';
      l.dataset.src = 'media/loop/' + (v.preview || v.file) + '.mp4'; l.tabIndex = -1; l.setAttribute('aria-hidden', 'true'); b.append(l);
    }
    b.addEventListener('click', function () { open(v); });
    return b;
  }
  $('voxPlay').addEventListener('click', function () { open(MOTION.filter(function (v) { return v.file === 'vox-everest'; })[0]); });

  /* ---------- the train ----------
     Covers roll past on a rail. The one above the marker plays. It slows down and
     stops under the mouse, and it can be dragged, stepped or stopped. */
  var trains = [];
  function train(host, list) {
    var view = el('div', 'view'), line = el('ul', 'track'), rail = el('div', 'rail'), bar = el('div', 'wrap train-bar');
    host.setAttribute('role', 'group'); host.setAttribute('aria-label', host.dataset.label);
    function car(v, copy) {
      var li = el('li', 'car ' + v.shape), c = clip(v), t = el('div', 'txt'); t.append(el('h3', '', v.title), el('p', '', v.client)); li.append(c, t);
      if (copy) { li.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; }
      line.append(li); return { li: li, clip: c, i: 0 };
    }
    var cars = list.map(function (v) { return car(v); }), n = cars.length;
    rail.append(el('i')); view.append(line); host.append(view, rail, bar);
    /* fetch all covers a little before the train comes into view */
    new IntersectionObserver(function (es, me) { if (es[0].isIntersecting) { me.disconnect(); all('img', line).forEach(function (i) { i.loading = 'eager'; }); } }, { rootMargin: '150% 0px' }).observe(host);
    if (calm) return;                                  /* less motion: a plain row to scroll by hand */
    var icon = function (d, c) { return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (c ? ' class="' + c + '"' : '') + '><path d="' + d + '"/></svg>'; };
    var hold = el('button'), prev = el('button'), next = el('button');
    hold.innerHTML = icon('M6 5h4.2v14H6zM13.8 5H18v14h-4.2z', 't-stop') + icon('M7 4.5v15l13-7.5z', 't-go');
    prev.innerHTML = icon('M16 5v14L6 12z'); next.innerHTML = icon('M8 5v14l10-7z');
    prev.setAttribute('aria-label', 'Previous video'); next.setAttribute('aria-label', 'Next video');
    [hold, prev, next].forEach(function (b) { b.type = 'button'; bar.append(b); });
    bar.append(el('span', '', hover ? 'Drag the line, or click a video to watch it' : 'Swipe the line, or tap a video to watch it'));

    var W = 0, cycle = 1, x = 0, v = 0, goal = null, rest = 0, stopped = false, near = false, chosen = false, over = null, live = null, drag = null, noClick = false, last = 0, started = false;
    var speed = small.matches ? 30 : 46;
    function face() { host.classList.toggle('held', stopped); hold.setAttribute('aria-label', stopped ? 'Start the line' : 'Stop the line'); }
    function measure() {
      W = view.clientWidth; if (!W) return;
      cycle = 0; cars.slice(0, n).forEach(function (c) { cycle += c.li.offsetWidth; });
      while (cars.length < n * (Math.ceil(W / cycle) + 1)) { var k = cars.length % n, c = car(list[k], true); cars.push(c); }
      var at = 0; cars.forEach(function (c) { c.w = c.li.offsetWidth; c.at = at; at += c.w; });
      if (!started) { started = true; x = wrap(cars[0].at + cars[0].w / 2 - W / 2); }
    }
    function wrap(p) { return ((p % cycle) + cycle) % cycle; }
    function show(c) {
      if (c === live) return;
      if (live) { live.li.classList.remove('live'); run(live.clip, false); }
      live = c; if (live) { live.li.classList.add('live'); if (chosen) run(live.clip, true); }
    }
    function place() {
      line.style.transform = 'translate3d(' + -x + 'px,0,0)'; rail.style.backgroundPositionX = -x + 'px';
      var best = null, far = 1e9, bend = W < 760 ? 9 : 17;
      cars.forEach(function (c) {
        var off = c.at + (c.w - 14) / 2 - x - W / 2, d = clamp(off / (W / 2), -1.7, 1.7);
        if (Math.abs(off) < far) { far = Math.abs(off); best = c; }
        c.off = off; c.li.style.transform = 'translateZ(' + (d * d * W * .035).toFixed(1) + 'px) rotateY(' + (-d * bend).toFixed(2) + 'deg)';
      });
      show(over || best);
    }
    function frame(t) {
      if (!near) { last = 0; return; }
      var dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
      if (!drag) {
        if (goal !== null) { var s = (goal - x) * Math.min(1, dt * 7); x += s; v = 0; if (Math.abs(goal - x) < .6) { x = goal; goal = null; } }
        else { var want = stopped || over || t < rest || dlg.open ? 0 : speed; v += (want - v) * Math.min(1, dt * (over ? 9 : 3)); x += v * dt; }
        if (goal === null) x = wrap(x);
      }
      place(); requestAnimationFrame(frame);
    }
    function step(d) {
      var i = cars.indexOf(live); if (i < 0) i = 0;
      over = null; if (i + d < 0) { i += n; x += cycle; }
      if (i + d >= cars.length) { i -= n; x -= cycle; }
      var c = cars[i + d]; goal = c.at + (c.w - 14) / 2 - W / 2; rest = performance.now() + 7000;
    }
    hold.addEventListener('click', function () { stopped = !stopped; rest = 0; face(); });
    prev.addEventListener('click', function () { step(-1); }); next.addEventListener('click', function () { step(1); });
    view.addEventListener('pointerdown', function (e) { if (e.button) return; drag = { id: e.pointerId, sx: x, x0: e.clientX, px: e.clientX, pt: e.timeStamp, v: 0, moved: false }; goal = null; });
    view.addEventListener('pointermove', function (e) {
      if (!drag) { if (e.pointerType === 'mouse') { var li = e.target.closest('.car'); over = li ? cars.filter(function (c) { return c.li === li; })[0] : null; } return; }
      var dx = e.clientX - drag.x0;
      if (!drag.moved && Math.abs(dx) > 7) { drag.moved = true; over = null; view.setPointerCapture(drag.id); }
      if (!drag.moved) return;
      var dt = Math.max(1, e.timeStamp - drag.pt); drag.v = drag.v * .6 - (e.clientX - drag.px) / dt * 1000 * .4; drag.px = e.clientX; drag.pt = e.timeStamp;
      x = wrap(drag.sx - dx);
    });
    function drop(e) {
      if (!drag) return; if (drag.moved) { v = e.type === 'pointerup' ? clamp(drag.v, -2200, 2200) : 0; noClick = true; setTimeout(function () { noClick = false; }, 60); } drag = null;
    }
    view.addEventListener('pointerup', drop); view.addEventListener('pointercancel', drop);
    view.addEventListener('pointerleave', function () { over = null; });
    view.addEventListener('click', function (e) { if (noClick) { e.stopPropagation(); e.preventDefault(); } }, true);
    view.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); goal = null; x = wrap(x + e.deltaX); rest = performance.now() + 1500; } }, { passive: false });
    line.addEventListener('focusin', function (e) {
      if (!e.target.matches(':focus-visible')) return; var c = cars.filter(function (c) { return c.li.contains(e.target); })[0];
      goal = c.at + (c.w - 14) / 2 - W / 2; rest = Infinity;
    });
    line.addEventListener('focusout', function () { rest = 0; });
    new IntersectionObserver(function (es) { var was = near; near = es[0].isIntersecting; if (near && !was) { last = 0; requestAnimationFrame(frame); } }, { rootMargin: '20% 0px' }).observe(view);
    addSpot(view, function (on) { chosen = on; if (live) run(live.clip, on); });
    face(); trains.push(function () { speed = small.matches ? 30 : 46; measure(); if (W) place(); });
  }

  /* ---------- the train on phones ----------
     Every coach on a phone line has the same size. The train rolls in, stops with one
     whole video in the middle, lets it play, then rolls on to the next one. */
  function upright(v) { return v.phone ? Object.assign({}, v, { file: v.phone, preview: '', shape: 'tall' }) : v; }
  function stops(host, list) {
    var view = el('div', 'view'), rail = el('div', 'rail'), foot = el('div', 'wrap foot'), cap = el('div', 'cap'), name = el('h4'), who = el('p');
    host.setAttribute('role', 'group'); host.setAttribute('aria-label', host.dataset.label);
    if (host.dataset.title) host.append(el('h3', 'wrap', host.dataset.title));
    var n = list.length, cars = list.map(function (v) { var c = clip(v); view.append(c); return c; });
    var icon = function (d, c) { return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (c ? ' class="' + c + '"' : '') + '><path d="' + d + '"/></svg>'; };
    var hold = el('button'), prev = el('button'), next = el('button');
    hold.innerHTML = icon('M6 5h4.2v14H6zM13.8 5H18v14h-4.2z', 't-stop') + icon('M7 4.5v15l13-7.5z', 't-go');
    prev.innerHTML = icon('M16 5v14L6 12z'); next.innerHTML = icon('M8 5v14l10-7z');
    prev.setAttribute('aria-label', 'Previous video'); next.setAttribute('aria-label', 'Next video');
    cap.append(name, who); foot.append(cap); [hold, prev, next].forEach(function (b) { b.type = 'button'; if (b !== hold || !calm) foot.append(b); });
    rail.append(el('i')); host.append(view, rail, foot);
    new IntersectionObserver(function (es, me) { if (es[0].isIntersecting) { me.disconnect(); all('img', view).forEach(function (i) { i.loading = 'eager'; }); } }, { rootMargin: '150% 0px' }).observe(host);

    var P = 1, at = 0, from = 0, to = 0, t0 = 0, T = 0, moving = false, chosen = false, stopped = calm, drag = null, noClick = false, timer = 0, cur = -1, playing = -1;
    var mod = function (i) { return ((i % n) + n) % n; };
    function face() { host.classList.toggle('held', stopped); hold.setAttribute('aria-label', stopped ? 'Start the line' : 'Stop the line'); }
    function place() {
      cars.forEach(function (c, i) {
        var off = mod(i - at + n / 2) - n / 2;
        c.style.transform = 'translate3d(' + (off * P).toFixed(2) + 'px,0,0)'; c.style.visibility = Math.abs(off) < 1.2 ? 'visible' : 'hidden';
      });
      rail.style.backgroundPositionX = (-at * P).toFixed(2) + 'px';
      var k = mod(Math.round(at));
      if (k !== cur) { cur = k; name.textContent = list[k].title; who.textContent = list[k].client; cars.forEach(function (c, i) { c.tabIndex = i === k ? 0 : -1; c.toggleAttribute('aria-hidden', i !== k); if (i !== k) c.setAttribute('aria-hidden', 'true'); }); }
    }
    /* the video at the platform plays from its first frame; the one before it is stopped out of sight */
    function arrive() {
      host.classList.add('in'); if (!chosen) return;
      if (playing !== cur) { if (playing >= 0) run(cars[playing], false); var v = cars[cur].querySelector('video'); if (v && v.src) v.currentTime = 0; playing = cur; }
      run(cars[cur], true); wait(0);
    }
    function wait(extra) {
      clearTimeout(timer); if (stopped || !chosen) return;
      var v = cars[cur].querySelector('video'), len = v && v.duration ? v.duration * 1000 : 5000;
      timer = setTimeout(function () { if (dlg.open || drag || moving) return wait(0); go(1, 1150); }, clamp(len, 5000, 9000) + extra);
    }
    function go(d, ms) { clearTimeout(timer); host.classList.remove('in'); from = at; to = Math.round(moving ? to : at) + d; roll(ms); }
    function roll(ms) { T = calm ? 1 : ms; t0 = performance.now(); if (!moving) { moving = true; requestAnimationFrame(frame); } }
    function frame(now) {
      if (drag && drag.moved) { moving = false; return; }
      var u = clamp((now - t0) / T, 0, 1), e = T > 800 ? (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2) : 1 - Math.pow(1 - u, 3);
      at = from + (to - from) * e; if (u === 1) { at = to = mod(to); moving = false; }
      place(); if (moving) requestAnimationFrame(frame); else arrive();
    }
    hold.addEventListener('click', function () { stopped = !stopped; face(); if (stopped) clearTimeout(timer); else go(1, 1150); });
    prev.addEventListener('click', function () { go(-1, 520); }); next.addEventListener('click', function () { go(1, 520); });
    view.addEventListener('pointerdown', function (e) { if (e.button) return; drag = { id: e.pointerId, x0: e.clientX, at: at, px: e.clientX, pt: e.timeStamp, v: 0, moved: false }; });
    view.addEventListener('pointermove', function (e) {
      if (!drag) return; var dx = e.clientX - drag.x0;
      if (!drag.moved && Math.abs(dx) > 7) { drag.moved = true; drag.at = at; drag.x0 = e.clientX; dx = 0; clearTimeout(timer); host.classList.remove('in'); view.setPointerCapture(drag.id); }
      if (!drag.moved) return;
      var dt = Math.max(1, e.timeStamp - drag.pt); drag.v = drag.v * .5 + (e.clientX - drag.px) / dt * .5; drag.px = e.clientX; drag.pt = e.timeStamp;
      at = drag.at - clamp(dx / P, -1, 1); place();
    });
    function drop(e) {
      if (!drag) return; var d = drag, base = Math.round(d.at), dx = e.clientX - d.x0; drag = null; if (!d.moved) return;
      noClick = true; setTimeout(function () { noClick = false; }, 60);
      from = at; to = e.type === 'pointerup' && (Math.abs(dx) > P * .28 || Math.abs(d.v) > .3 && dx * d.v > 0) ? base - Math.sign(dx) : base; roll(420);
    }
    view.addEventListener('pointerup', drop); view.addEventListener('pointercancel', drop);
    view.addEventListener('click', function (e) { if (noClick) { e.stopPropagation(); e.preventDefault(); } }, true);
    addSpot(view, function (on) { chosen = on; if (on) { if (!moving && !drag) arrive(); } else { clearTimeout(timer); if (playing >= 0) run(cars[playing], false); } });
    function measure() { var W = view.clientWidth; if (!W) return; P = (W + cars[0].offsetWidth) / 2 + 2; place(); }
    face(); host.classList.add('in'); measure(); trains.push(measure);
  }

  /* ---------- the documentary screen ---------- */
  (function () {
    var films = [], cur = 0, on = false;
    function pick(i) {
      if (films[cur]) { run(films[cur].clip, false); [films[cur].clip, films[cur].li].forEach(function (e) { e.classList.remove('cur'); }); films[cur].b.setAttribute('aria-pressed', 'false'); films[cur].li.style.setProperty('--p', 0); films[cur].clip.tabIndex = -1; }
      cur = i; var f = films[i]; f.clip.classList.add('cur'); f.li.classList.add('cur'); f.b.setAttribute('aria-pressed', 'true'); f.clip.tabIndex = 0;
      var v = f.clip.querySelector('video'); if (v && v.src) v.currentTime = 0; if (on) run(f.clip, true);
    }
    DOCS.forEach(function (d, i) {
      var c = clip(d), li = el('li'), b = el('button'), v = c.querySelector('video'); b.type = 'button'; c.tabIndex = -1;
      b.append(el('h3', '', d.title), el('span', '', d.client)); li.append(b); $('screen').append(c); $('bill').append(li); films.push({ clip: c, li: li, b: b });
      b.addEventListener('click', function () { pick(i); if (small.matches) $('screen').scrollIntoView({ block: 'center' }); });
      if (DOCS.length < 2) $('bill').classList.add('one');
      if (v) {
        v.loop = DOCS.length < 2;
        v.addEventListener('timeupdate', function () { if (i === cur && v.duration) li.style.setProperty('--p', v.currentTime / v.duration); });
        v.addEventListener('ended', function () { if (i === cur) pick((i + 1) % DOCS.length); });
      }
    });
    pick(0); addSpot($('screen'), function (o) { on = o; run(films[cur].clip, o); });
  })();

  /* ---------- showreel and its timeline ---------- */
  var tl = $('tl'), tlIn = $('tlIn'), ph = $('ph'), v1 = $('v1'), kind, shots, dur = SHOWREEL.dur, onShot = -1;
  var userPaused = calm, heroIn = false, drag = null, clips = [];
  function build() {
    var k = small.matches ? 'tall' : 'wide'; if (k === kind) return; kind = k;
    var at = 0; onShot = -1;
    v1.replaceChildren(); $('ruler').replaceChildren();
    v1.style.setProperty('--strip', 'url("' + new URL('media/reel/strip-' + k + '.webp', document.baseURI).href + '")');
    tl.style.setProperty('--beats', SHOWREEL.beats); v1.style.setProperty('--cw', k === 'wide' ? '99.56px' : '44.8px');
    shots = SHOWREEL[k].map(function (s) {
      var n = SHOWREEL.names[s[1]], b = el('b'), i = el('i');
      b.style.setProperty('--n', s[0]); b.style.setProperty('--c', n[1]); i.style.setProperty('--at', at);
      b.append(i); v1.append(b); var o = { at: at, end: at + s[0], name: n[0], c: n[1], link: n[2] }; at += s[0]; return o;
    });
    clips = all('b', v1);
    for (var t = 0; t < 21; t += k === 'wide' ? 3 : 2) { var s = el('span', '', '0:' + ('0' + t).slice(-2)); s.style.left = t / dur * 100 + '%'; $('ruler').append(s); }
    $('viewer').style.backgroundImage = 'url("media/reel/poster-' + k + '.webp")';
    reel.poster = 'media/reel/poster-' + k + '.webp';
    load(reel, 'media/video/showreel-' + k + '.mp4', function (p) { $('load').style.transform = 'scaleX(' + p + ')'; if (p === 1) $('load').className = 'load done'; }).then(wake);
    wave();
  }
  function wave() {
    var c = $('a1'), w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return;
    c.width = w * d; c.height = h * d; var g = c.getContext('2d'); g.scale(d, d); g.fillStyle = '#6f8be0';
    var n = Math.floor(w / 4);
    for (var i = 0; i < n; i++) { var p = SHOWREEL.peaks[Math.floor(i / n * SHOWREEL.peaks.length)] / 99, y = Math.max(2, p * (h - 2)); g.fillRect(i * 4, (h - y) / 2, 2.4, y); }
  }
  function draw() {
    var t = drag ? drag.t : reel.currentTime || 0, p = clamp(t / dur, 0, 1);
    if (kind === 'wide') { ph.style.transform = 'translateX(' + p * (tl.clientWidth - 2) + 'px)'; tlIn.style.transform = ''; }
    else { ph.style.transform = ''; tlIn.style.transform = 'translateX(' + (tl.clientWidth / 2 - p * tlIn.offsetWidth) + 'px)'; }
    var f = Math.floor(t * 30), z = function (n) { return ('0' + n).slice(-2); };
    $('tc').textContent = '00:' + z(Math.floor(f / 30)) + ':' + z(f % 30);
    var beat = p * SHOWREEL.beats, i = 0; while (i < shots.length - 1 && beat >= shots[i].end) i++;
    if (i !== onShot) {
      if (clips[onShot]) clips[onShot].className = ''; clips[i].className = 'on'; onShot = i;
      var s = shots[i]; $('nowName').textContent = s.name; $('now').style.setProperty('--c', s.c); $('nowDo').textContent = s.link[0] === '#' ? 'See it' : 'Watch it';
      tl.setAttribute('aria-valuenow', Math.round(t)); tl.setAttribute('aria-valuetext', s.name + ', ' + Math.round(t) + ' seconds');
    }
  }
  var ticking = false;
  function tick() { draw(); if (!reel.paused || drag) requestAnimationFrame(tick); else ticking = false; }
  function kick() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }
  function wake() {
    var on = heroIn && !userPaused && !dlg.open && !document.hidden && !drag;
    if (on) { if (reel.src) reel.play().then(kick).catch(function () { userPaused = true; face(); }); } else reel.pause();
    face();
  }
  function face() {
    document.querySelector('.panel').classList.toggle('paused', userPaused); document.querySelector('.panel').classList.toggle('loud', loud);
    $('play').setAttribute('aria-label', userPaused ? 'Play the showreel' : 'Pause the showreel');
    $('sound').setAttribute('aria-label', loud ? 'Turn sound off' : 'Turn sound on'); $('sound').setAttribute('aria-pressed', loud);
    $('loud').textContent = loud ? 'Turn sound off' : 'Watch with sound';
  }
  function toggle() { userPaused = !userPaused; wake(); }
  function setLoud(on) { loud = on; reel.muted = !on; if (on) userPaused = false; wake(); }
  /* jumping around needs a host that sends parts of a file; otherwise fetch it all once */
  var whole1 = null;
  function ready() {
    if (whole1) return whole1;
    return whole1 = parts.then(function (ok) {
      if (ok || !online || /^blob/.test(reel.src)) return;
      var url = 'media/video/showreel-' + kind + '.mp4';
      return whole(url).then(function (u) {
        return new Promise(function (done) { reel.addEventListener('loadeddata', done, { once: true }); reel.src = u; });
      });
    });
  }
  function seek(t) { t = clamp(t, 0, dur - .04); ready().then(function () { if (!drag || Math.abs(drag.t - t) < .2 || !reel.seeking) reel.currentTime = t; draw(); }); }
  tl.addEventListener('pointerdown', function (e) {
    if (e.button) return; var r = tl.getBoundingClientRect();
    drag = { x: e.clientX, t0: reel.currentTime, moved: false, id: e.pointerId };
    drag.t = kind === 'wide' ? clamp((e.clientX - r.left) / r.width, 0, 1) * dur : drag.t0;
    tl.setPointerCapture(e.pointerId); reel.pause(); if (kind === 'wide') seek(drag.t); kick();
  });
  tl.addEventListener('pointermove', function (e) {
    if (!drag) return; var r = tl.getBoundingClientRect(), dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true;
    drag.t = kind === 'wide' ? clamp((e.clientX - r.left) / r.width, 0, 1) * dur : clamp(drag.t0 - dx / tlIn.offsetWidth * dur, 0, dur - .04);
    seek(drag.t);
  });
  function drop(e) {
    if (!drag) return;
    if (kind === 'tall' && !drag.moved && e.type === 'pointerup') { var r = tlIn.getBoundingClientRect(); drag.t = clamp((e.clientX - r.left) / r.width, 0, .998) * dur; }
    var t = drag.t; ready().then(function () { reel.currentTime = t; drag = null; wake(); draw(); });
  }
  tl.addEventListener('pointerup', drop); tl.addEventListener('pointercancel', drop);
  tl.addEventListener('keydown', function (e) {
    var step = { ArrowLeft: -2 / 3, ArrowRight: 2 / 3, PageDown: -8 / 3, PageUp: 8 / 3 }[e.key];
    if (step) seek(reel.currentTime + step); else if (e.key === 'Home') seek(0); else if (e.key === 'End') seek(dur);
    else if (e.key === ' ') toggle(); else return; e.preventDefault();
  });
  $('play').addEventListener('click', toggle); reel.addEventListener('click', toggle);
  $('sound').addEventListener('click', function () { setLoud(!loud); });
  $('loud').addEventListener('click', function () {
    if (loud) { setLoud(false); return; }
    setLoud(true); if (reel.currentTime > 1) seek(0);
    if (small.matches) $('viewer').scrollIntoView({ block: 'center' });
  });
  $('now').addEventListener('click', function () {
    var s = shots[onShot]; if (!s) return;
    if (s.link[0] === '#') document.querySelector(s.link).scrollIntoView();
    else if (s.link.slice(0, 3) === 'yt:') open({ youtube: s.link.slice(3), shape: 'wide', title: s.name });
    else { var hit = MOTION.concat(STORY, DOCS).filter(function (f) { return f.file === s.link; })[0]; open(small.matches ? upright(hit) : hit); }
  });
  addSpot($('viewer'), function (on) { heroIn = on; wake(); });
  reel.addEventListener('seeked', draw);

  /* ---------- clients ---------- */
  var middle = function (l) { var v = l.slice().sort(function (a, b) { return a - b; }), h = v.length >> 1; return v.length % 2 ? v[h] : (v[h - 1] + v[h]) / 2; };
  var before = middle(ANANT_BEFORE), mine = middle(ANANT), bestBefore = Math.max.apply(0, ANANT_BEFORE);
  $('was').textContent = short(before); $('is').textContent = short(mine);
  $('was2').textContent = short(before); $('is2').textContent = short(mine);
  $('count').textContent = ANANT.length; $('count0').textContent = ANANT_BEFORE.length; $('checked').textContent = VIEWS_CHECKED;
  $('beat').textContent = ANANT.filter(function (n) { return n > bestBefore; }).length;
  /* the number climbs from the old one to the new one, once */
  if (!calm) new IntersectionObserver(function (es, me) {
    if (!es[0].isIntersecting) return; me.disconnect(); var t0 = performance.now();
    (function go(now) { var u = clamp((now - t0) / 1100, 0, 1), e = 1 - Math.pow(1 - u, 3); $('is').textContent = short(Math.round(before + (mine - before) * e)); if (u < 1) requestAnimationFrame(go); })(t0);
  }, { threshold: .6 }).observe($('lift'));

  /* ---------- raw and edited ----------
     one video file holds both halves, so they can never drift apart */
  var cmp = $('cmp'), cv = $('cmpCanvas'), cg = cv.getContext('2d'), range = $('cmpRange'), pair = el('video'), cmpOn = false, touched = false;
  var still = new Image(); still.onload = function () { paint(); }; still.src = 'media/compare/pair.webp';
  pair.muted = pair.loop = pair.playsInline = true; pair.preload = 'auto';
  function paint() {
    var pic = pair.readyState > 1 ? pair : still; if (pic === still && !still.naturalWidth) return;
    var x = Math.round(range.value * 12.8);
    if (x > 0) cg.drawImage(pic, 0, 0, x, 720, 0, 0, x, 720);
    if (x < 1280) cg.drawImage(pic, x, 720, 1280 - x, 720, x, 0, 1280 - x, 720);
  }
  function line() {
    /* the canvas can be cropped on phones, so match the line to the picture */
    var w = cmp.clientWidth, h = cmp.clientHeight, pw = Math.max(w, h * 16 / 9), x = (range.value / 100 - .5) * pw + w / 2;
    cmp.style.setProperty('--x', x + 'px');
    cmp.querySelector('.l').style.opacity = x < 110 ? 0 : 1; cmp.querySelector('.r').style.opacity = x > w - 120 ? 0 : 1;
  }
  function limits() { var w = cmp.clientWidth, pw = Math.max(w, cmp.clientHeight * 16 / 9), cut = (1 - w / pw) * 50; range.min = cut; range.max = 100 - cut; line(); }
  function cmpLoop() { if (!cmpOn) return; paint(); requestAnimationFrame(cmpLoop); }
  range.addEventListener('input', function () { touched = true; line(); paint(); });
  var cmpLoaded = false, swept = false;
  new IntersectionObserver(function (es) {
    if (es[0].isIntersecting && !cmpLoaded) { cmpLoaded = true; pair.addEventListener('loadeddata', paint, { once: true }); load(pair, 'media/compare/pair.mp4').then(function () { if (cmpOn && !calm) pair.play().catch(function () {}); }); }
  }, { rootMargin: '90% 0px' }).observe(cmp);
  addSpot(cmp, function (on) { cmpOn = on; if (on) { if (pair.src && !calm) pair.play().catch(function () {}); requestAnimationFrame(cmpLoop); } else pair.pause(); });
  new IntersectionObserver(function (es, me) {
    if (!es[0].isIntersecting || swept || calm) return; swept = true; me.disconnect(); var t0 = performance.now();
    (function go(now) { if (touched) return; var u = clamp((now - t0) / 2600, 0, 1); range.value = 50 + 34 * Math.sin(u * Math.PI * 2) * (1 - u * .3); line(); if (u < 1) requestAnimationFrame(go); else { range.value = 50; line(); } })(t0);
  }, { threshold: .6 }).observe(cmp);

  /* ---------- moving blue glow: rests while it is off screen ---------- */
  var glowSeen = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('off', !e.isIntersecting); }); });
  document.querySelectorAll('.glow').forEach(function (g) { glowSeen.observe(g); });

  /* ---------- paper scene ---------- */
  var scene = $('scene'), st = $('stage3d'), world = $('world'), loop = $('voxLoop'), D = 3045, S = 1, live = false, tx = 0, ty = 0, gx = 0, gy = 0, sceneIn = false, sceneOn = false, loopAsked = false;
  var sheets = PAPER.map(function (a, i, arr) {
    var im = el('img'); im.alt = ''; im.decoding = 'async'; im.dataset.src = 'media/collage/' + a[0] + '.webp'; im.style.opacity = a[7]; world.append(im);
    return { im: im, x: a[1], y: a[2], z: a[3], w: a[4], h: a[5], r: a[6], k: i / (arr.length - 1), i: i };
  });
  /* fetch every paper piece together, then show them as one set */
  new IntersectionObserver(function (es, me) {
    if (!es[0].isIntersecting) return; me.disconnect();
    Promise.all(sheets.map(function (s) { s.im.src = s.im.dataset.src; return s.im.decode().catch(function () {}); })).then(function () { world.classList.add('ready'); });
  }, { rootMargin: '250% 0px' }).observe(scene);
  function fit() {
    S = st.clientHeight / 1920; st.style.perspective = D * S + 'px';
    sheets.forEach(function (s) { s.im.style.width = s.w * S + 'px'; s.im.style.height = s.h * S + 'px'; });
  }
  var smooth = function (u) { u = clamp(u, 0, 1); return u * u * u * (u * (6 * u - 15) + 10); };
  function pose() {
    var r = scene.getBoundingClientRect(), room = Math.max(1, scene.offsetHeight - innerHeight + 60), p = clamp((60 - r.top) / room, 0, 1), come = clamp((r.top - 60) / innerHeight, 0, 1);
    if (calm) p = .16;
    var a = clamp(p / .66, 0, 1), q = 1 - smooth(a * .94 + (a === 1 ? .06 : 0)), wide = innerWidth > 900;
    if (a > .995) q = 0;
    /* on phones the papers draw in early, so every piece stays on the screen while it flies */
    var ph = small.matches, dip = ph ? Math.min(1, q * 2.2) : 0;
    world.style.transform = ph
      ? 'translate(' + -4 * dip + 'vw,' + 3 * dip + 'vh) rotateX(' + 12 * q + 'deg) rotateY(' + (-28 * q - come * 10) + 'deg) scale(' + (1 - .37 * dip - .15 * q) + ')'
      : 'translateX(' + (wide ? 2 * q : 1 * q) + 'vw) rotateX(' + ((wide ? 16 : 12) * q + ty * (.35 + q)) + 'deg) rotateY(' + ((wide ? -36 : -30) * q - come * 14 + tx * (.35 + q)) + 'deg) scale(' + (1 - (wide ? .34 : .44) * q) + ')';
    var spread = wide ? 1.15 : ph ? .9 : 1;
    sheets.forEach(function (s) {
      var u = 1 - smooth((a - s.k * .42) / .56), side = s.i % 2 ? 1 : -1;
      s.im.style.transform = 'translate(-50%,-50%) translate3d(' + (s.x + u * s.x * .16) * S + 'px,' + (-s.y - u * s.y * .1) * S + 'px,' + (s.z + (s.z + 40) * spread * u) * S + 'px) rotate(' + (-s.r + side * 5 * u * (s.i ? 1 : 0)) + 'deg)';
    });
    st.style.clipPath = 'inset(' + -q * 900 + 'px ' + -q * 1400 + 'px)';
    var now = p > .72 && !calm && sceneOn;
    if (p > .3 && !loopAsked && !calm) { loopAsked = true; load(loop, 'media/video/vox-everest.mp4').then(function () { loop.load(); if (live) loop.play().catch(function () {}); }); }
    if (now !== live) { live = now; if (live) { try { loop.currentTime = 3.4; } catch (e) {}   /* the moment the paper pieces show */ loop.play().then(function () { st.classList.toggle('live', live); }).catch(function () {}); } else { st.classList.remove('live'); loop.pause(); } }
  }
  var posing = false;
  function askPose() { if (sceneIn && !posing) { posing = true; requestAnimationFrame(function () { posing = false; tx += (gx - tx) * .12; ty += (gy - ty) * .12; pose(); if (Math.abs(gx - tx) + Math.abs(gy - ty) > .02) askPose(); }); } }
  new IntersectionObserver(function (es) { sceneIn = es[0].isIntersecting; if (!sceneIn) loop.pause(); else { if (live) loop.play().catch(function () {}); askPose(); } }).observe(scene);
  addSpot(st, function (on) { sceneOn = on; pose(); });
  if (hover && !calm) scene.addEventListener('pointermove', function (e) { gx = (e.clientX / innerWidth - .5) * 14; gy = -(e.clientY / innerHeight - .5) * 10; askPose(); });

  train($('trainMotion'), MOTION); train($('trainStory'), STORY);
  /* phones get their own lines, built the first time they are needed */
  var stopsBuilt = false;
  function phoneLines() {
    if (stopsBuilt || !small.matches) return; stopsBuilt = true;
    stops($('stopsMotion'), MOTION.map(upright));
    ['wide', 'tall'].forEach(function (s, i) { stops($(['stopsLong', 'stopsReels'][i]), STORY.filter(function (v) { return v.shape === s; })); });
  }

  /* ---------- header: the page as a timeline ---------- */
  var secs = all('main > section'), bar = $('pagebar'), links = all('#menu a'), segs = secs.map(function (s) { var b = el('b'); bar.insertBefore(b, $('pagehead')); return b; }), tick2 = false;
  function sizeBar() { segs.forEach(function (b, i) { b.style.flex = secs[i].offsetHeight + ' 0 0'; }); }
  function page() {
    tick2 = false; choose(); var y = scrollY, max = document.documentElement.scrollHeight - innerHeight, i = secs.length - 1;
    while (i > 0 && secs[i].getBoundingClientRect().top > innerHeight * .4) i--;
    $('pagehead').style.transform = 'translateX(' + clamp(y / max, 0, 1) * (innerWidth - 3) + 'px)';
    segs.forEach(function (b, n) { b.className = n === i ? 'on' : ''; });
    links.forEach(function (a) { if (a.hash === '#' + secs[i].id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  addEventListener('scroll', function () { if (!tick2) { tick2 = true; requestAnimationFrame(page); } askPose(); }, { passive: true });
  var menu = $('menu'), mb = $('menuBtn');
  function setMenu(on) { menu.classList.toggle('open', on); mb.setAttribute('aria-expanded', on); mb.textContent = on ? 'Close' : 'Menu'; }
  mb.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  function layout() { build(); phoneLines(); wave(); limits(); fit(); pose(); trains.forEach(function (t) { t(); }); sizeBar(); page(); draw(); }
  addEventListener('resize', layout); addEventListener('load', layout); if (document.fonts) document.fonts.ready.then(layout); layout(); face();

  /* ---------- quote form ---------- */
  all('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function () { var want = a.dataset.pick.split('|'); all('#svc input').forEach(function (i) { i.checked = want.indexOf(i.value) > -1; }); });
  });
  $('qform').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (id) { return $(id).value.trim(); }, svc = all('#svc input:checked').map(function (i) { return i.value; });
    if (!svc.length) { $('qerr').textContent = 'Pick at least one service.'; document.querySelector('#svc input').focus(); return; }
    if (!v('qname')) { $('qerr').textContent = 'Add your name.'; $('qname').focus(); return; }
    $('qerr').textContent = '';
    var l = ['Hi Sourabh, I want a quote for video editing.', '', 'Name: ' + v('qname'), 'Service: ' + svc.join(', '),
      'Videos per month: ' + (v('qcount') || 'Not sure yet'), 'Delivery: ' + v('qdel')];
    if (v('qlink')) l.push('Channel: ' + v('qlink'));
    if (v('qmsg')) l.push('Details: ' + v('qmsg'));
    var subject = encodeURIComponent('Video editing quote for ' + v('qname')), body = encodeURIComponent(l.join('\r\n'));
    /* Gmail opens in the browser, for people without an email app */
    if (e.submitter && e.submitter.value === 'gmail') window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' + mail + '&su=' + subject + '&body=' + body, '_blank', 'noopener');
    else location.href = 'mailto:' + mail + '?subject=' + subject + '&body=' + body;
  });
})();
