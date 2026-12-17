// SOLVEX Automation 홈페이지
// 문의폼 받는 주소: Apps Script 웹 앱 배포 URL (https://script.google.com/macros/s/.../exec)
// 비워 두면 메일 프로그램으로 보내는 방식으로 동작
var INQUIRY_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxT2H2K6dMy9M5Rk-1E16wKARaTl-RPXuxqTdbW7dxOXdzGMNhcpAigbsQXEAxS1CPy/exec';
var INQUIRY_MAILTO = 'info@solvex-auto.com';

(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── 머리: 스크롤하면 흰 바탕 ──
  var hd = document.querySelector('.hd');
  function onScroll() {
    if (hd && !hd.classList.contains('light')) hd.classList.toggle('solid', window.scrollY > 40);
    parallax();
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  // 모바일 메뉴
  var btn = document.querySelector('.menu-btn'), nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && hd) hd.classList.add('solid');
    });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  }

  // ── 스크롤 등장 · 숫자 · 프로세스 ──
  function countUp(el) {
    var to = +el.getAttribute('data-to'), t0 = null, dur = 1600;
    if (reduce) { el.textContent = to; return; }
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  var obs = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target; el.classList.add('in');
      el.querySelectorAll && el.querySelectorAll('.cnt').forEach(countUp);
      if (el.classList.contains('cnt')) countUp(el);
      obs.unobserve(el);
    });
  }, { rootMargin: '0px 0px -10% 0px' }) : null;
  document.querySelectorAll('.rv, .stats, .proc, .badge .cnt').forEach(function (el) {
    if (obs) obs.observe(el); else { el.classList.add('in'); }
  });

  // 패럴랙스 띠
  var pars = document.querySelectorAll('[data-par]');
  function parallax() {
    if (reduce) return;
    pars.forEach(function (p) {
      var r = p.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      p.style.transform = 'translateY(' + (k * -60).toFixed(1) + 'px)';
    });
  }

  // 데이터 검증 도구 탭 (자동 전환)
  var tabs = document.querySelectorAll('.sw-tab'), shots = document.querySelectorAll('.sw-view img'), swi = 0, swTimer;
  function swShow(i) {
    swi = i;
    tabs.forEach(function (t, k) { t.classList.toggle('on', k === i); });
    shots.forEach(function (s, k) { s.classList.toggle('on', k === i); });
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { swShow(+t.getAttribute('data-i')); clearInterval(swTimer); }); });
  if (tabs.length && !reduce) swTimer = setInterval(function () { swShow((swi + 1) % tabs.length); }, 4200);

  // 산업 탭
  var itabs = document.querySelectorAll('.ind-tab'), ipans = document.querySelectorAll('.ind-panel');
  itabs.forEach(function (t) {
    t.addEventListener('click', function () {
      var i = +t.getAttribute('data-p');
      itabs.forEach(function (x, k) { x.classList.toggle('on', k === i); });
      ipans.forEach(function (x, k) { x.classList.toggle('on', k === i); });
    });
  });

  // 회사 소개 하위 메뉴 표시
  var sub = document.querySelectorAll('.subnav a'), sbar = document.querySelector('.subnav'), sw = sbar && sbar.querySelector('.wrap');
  function subMore() { if (sw) sbar.classList.toggle('more', sw.scrollLeft + sw.clientWidth < sw.scrollWidth - 4); }
  if (sw) { sw.addEventListener('scroll', subMore, { passive: true }); window.addEventListener('resize', subMore); subMore(); }
  if (sub.length) {
    // 하위 메뉴 현재 위치: 하위 메뉴 바로 아래를 지난 마지막 구역
    var secs = [].map.call(sub, function (a) { return document.querySelector(a.getAttribute('href')); }), curI = -1;
    function subOn() {
      var line = (sbar ? sbar.getBoundingClientRect().bottom : 140) + 40, k = 0;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) k = i; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) k = secs.length - 1;
      if (k === curI) return; curI = k;
      sub.forEach(function (a, i) { a.classList.toggle('on', i === k); });
      if (sw && sw.scrollWidth > sw.clientWidth) sw.scrollTo({ left: Math.max(0, sub[k].offsetLeft - 24), behavior: 'smooth' });
    }
    window.addEventListener('scroll', subOn, { passive: true }); subOn();
  }

  // ── 첫 화면: 설비 제어 라인 애니메이션 ──
  var cv = document.getElementById('heroFx');
  if (cv && cv.getContext) heroFx(cv);
  function heroFx(cv) {
    var ctx = cv.getContext('2d'), W, H, dpr, cells = [], tags = [], pk = [], dots = [], last = 0, spawn = 0, run = true;
    var ST = ['LOADING', 'PROCESS', 'INSPECTION', 'ASSEMBLY', 'UNLOADING'], seq = 0;
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (var i = 0; i < 60; i++) dots.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + .3, v: Math.random() * .15 + .05 });
    }
    size();
    // 휴대폰은 스크롤할 때 주소창이 줄었다 늘며 resize가 계속 일어남: 실제 크기가 바뀐 때만 다시 그림
    // 글꼴이 늦게 불러와져 첫 화면 높이가 바뀌어도 그림이 늘어나지 않게 실제 크기 변화를 감시
    var rsT; function resized() { clearTimeout(rsT); rsT = setTimeout(function () { if (cv.clientWidth !== W || cv.clientHeight !== H) size(); }, 120); }
    if ('ResizeObserver' in window) new ResizeObserver(resized).observe(cv); else window.addEventListener('resize', resized);
    function geo() {
      var mob = W < 860, x0 = mob ? W * 0.05 : W * 0.56, x1 = W * 0.95, y = mob ? H - 118 : H * 0.70;
      return { x0: x0, x1: x1, y: y, top: mob ? H - 200 : H * 0.36, mob: mob };
    }
    function hex() { seq = (seq % 9999) + 1; return '#' + ('000' + seq).slice(-4); }
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function frame(t) {
      if (!run) { requestAnimationFrame(frame); return; }
      // 사파리가 백그라운드·탭 전환·화면 회전 후 돌아올 때 크기 알림 없이 캔버스가 늘어나는 경우가 있음: 매 프레임 실제 크기와 맞는지 확인
      var cw = cv.clientWidth, ch = cv.clientHeight, pr = Math.min(2, window.devicePixelRatio || 1);
      if (cw < 50 || ch < 50) { requestAnimationFrame(frame); return; }
      if (cw !== W || ch !== H || pr !== dpr || cv.width !== Math.round(W * dpr)) size();
      var dt = Math.min(50, t - (last || t)); last = t;
      var g = geo(), n = ST.length, span = g.x1 - g.x0;
      ctx.clearRect(0, 0, W, H);
      // 떠다니는 점
      ctx.fillStyle = 'rgba(111,179,255,.35)';
      dots.forEach(function (d) { d.y -= d.v * dt * .06; if (d.y < 0) { d.y = H; d.x = Math.random() * W; } ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill(); });
      // 데이터 선 (MES)
      ctx.strokeStyle = 'rgba(111,179,255,.35)'; ctx.setLineDash([3, 7]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(g.x0, g.top); ctx.lineTo(g.x1, g.top); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '700 11px Montserrat, Arial'; ctx.fillStyle = 'rgba(111,179,255,.8)';
      ctx.fillText('PLC · HMI · DATA', g.x0, g.top - 10);
      // 컨베이어
      var grd = ctx.createLinearGradient(g.x0, 0, g.x1, 0);
      grd.addColorStop(0, 'rgba(31,111,209,0)'); grd.addColorStop(.12, 'rgba(31,111,209,.9)'); grd.addColorStop(1, 'rgba(111,179,255,.9)');
      ctx.fillStyle = grd; ctx.fillRect(g.x0, g.y + 14, span, 3);
      // 공정 게이트
      for (var i = 0; i < n; i++) {
        var gx = g.x0 + span * (i + .6) / (n + .2);
        ctx.strokeStyle = 'rgba(175,194,220,.55)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(gx - 20, g.y + 8); ctx.lineTo(gx - 20, g.y - 34); ctx.lineTo(gx + 20, g.y - 34); ctx.lineTo(gx + 20, g.y + 8); ctx.stroke();
        ctx.fillStyle = 'rgba(111,179,255,.9)'; ctx.fillRect(gx - 4, g.y - 38, 8, 5);
        ctx.font = '600 10.5px Montserrat, Arial'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(201,214,232,.75)';
        if (!g.mob || i % 2 === 0) ctx.fillText(ST[i], gx, g.y + 38);
        ctx.strokeStyle = 'rgba(111,179,255,.12)'; ctx.setLineDash([2, 5]);
        ctx.beginPath(); ctx.moveTo(gx, g.y - 40); ctx.lineTo(gx, g.top + 4); ctx.stroke(); ctx.setLineDash([]);
        ctx.textAlign = 'left';
      }
      // 셀 이동
      spawn -= dt; if (spawn <= 0) { cells.push({ x: g.x0 - 30, id: hex(), hit: {} }); spawn = 1150; }
      cells.forEach(function (c) {
        c.x += dt * (g.mob ? .05 : .07);
        for (var i = 0; i < n; i++) {
          var gx = g.x0 + span * (i + .6) / (n + .2);
          if (!c.hit[i] && c.x + 13 >= gx) {
            c.hit[i] = 1; c.flash = 1;
            if (!g.mob || i % 2 === 0) tags.push({ x: gx, y: g.y - 44, a: 1, id: c.id, ng: i === 2 && Math.random() < .12 });
            pk.push({ x: gx, y: g.y - 44, ty: g.top });
          }
        }
        var a = Math.min(1, (c.x - g.x0 + 30) / 60) * Math.min(1, (g.x1 - c.x) / 60);
        ctx.globalAlpha = Math.max(0, a);
        ctx.shadowColor = 'rgba(31,111,209,.9)'; ctx.shadowBlur = c.flash ? 18 * c.flash : 6;
        ctx.fillStyle = c.flash ? 'rgba(111,179,255,1)' : '#1F6FD1';
        rr(c.x, g.y - 16, 30, 30, 5); ctx.fill();
        ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.5; rr(c.x + 8, g.y - 8, 14, 14, 2); ctx.stroke(); ctx.fillRect(c.x + 13, g.y - 3, 4, 4);
        ctx.globalAlpha = 1;
        if (c.flash) c.flash = Math.max(0, c.flash - dt / 400);
      });
      cells = cells.filter(function (c) { return c.x < g.x1 + 40; });
      // 스캔 태그
      tags.forEach(function (tg) {
        tg.y -= dt * .02; tg.a -= dt / 1700;
        ctx.globalAlpha = Math.max(0, tg.a);
        ctx.font = '700 12px Montserrat, Arial'; ctx.textAlign = 'center';
        ctx.fillStyle = tg.ng ? '#FF8A7A' : '#7EE2A8';
        ctx.fillText((tg.ng ? 'NG · ' : 'OK · ') + tg.id, tg.x, tg.y);
        ctx.textAlign = 'left'; ctx.globalAlpha = 1;
      });
      tags = tags.filter(function (tg) { return tg.a > 0; });
      // 데이터 패킷 상승
      pk.forEach(function (p) {
        p.y -= dt * .22;
        ctx.fillStyle = 'rgba(111,179,255,.95)'; ctx.shadowColor = 'rgba(111,179,255,1)'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        if (p.y <= p.ty) { p.done = 1; p.ring = 1; }
      });
      pk.forEach(function (p) { if (p.done && p.ring > 0) { ctx.strokeStyle = 'rgba(111,179,255,' + p.ring + ')'; ctx.beginPath(); ctx.arc(p.x, p.ty, (1 - p.ring) * 16 + 2, 0, 7); ctx.stroke(); p.ring -= dt / 600; } });
      pk = pk.filter(function (p) { return !p.done || p.ring > 0; });
      requestAnimationFrame(frame);
    }
    if (reduce) return;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { run = es[0].isIntersecting; }).observe(cv);
    // 뒤로가기 캐시에서 돌아오거나 탭이 다시 보이면 처음부터 다시 맞춤
    function reset() { cells = []; tags = []; pk = []; last = 0; size(); }
    window.addEventListener('pageshow', reset);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) reset(); });
    window.addEventListener('orientationchange', function () { setTimeout(reset, 300); });
    requestAnimationFrame(frame);
  }

  // ── 셀 추적 구역: 라인 흐름 ──
  var svg = document.getElementById('lineSvg');
  if (svg && !reduce) lineFx(svg);
  function lineFx(svg) {
    var NS = 'http://www.w3.org/2000/svg', gC = svg.querySelector('#laCells'), gP = svg.querySelector('#laPk');
    var sts = [].slice.call(svg.querySelectorAll('.la-st:not(.off)'));
    var bounds = sts.map(function (s) { var r = s.querySelector('rect'); return [+r.getAttribute('x'), +r.getAttribute('x') + +r.getAttribute('width')]; });
    var cells = [], pks = [], last = 0, sp = 0, run = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { run = es[0].isIntersecting; }).observe(svg);
    function mk(tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; }
    function f(t) {
      var dt = Math.min(50, t - (last || t)); last = t;
      if (run) {
        sp -= dt;
        if (sp <= 0) { var el = mk('rect', { width: 20, height: 20, rx: 4, y: 174, fill: '#6FB3FF' }); gC.appendChild(el); cells.push({ x: -24, el: el, s: {} }); sp = 900; }
        var act = [0, 0, 0];
        cells.forEach(function (c) {
          c.x += dt * .12; c.el.setAttribute('x', c.x.toFixed(1));
          var cx = c.x + 11, end = bounds[2][1];
          bounds.forEach(function (b, i) {
            if (cx > b[0] && cx < b[1]) act[i] = 1;
            var mid = (b[0] + b[1]) / 2;
            if (!c.s[i] && cx >= mid) { c.s[i] = 1; var d = mk('circle', { cx: mid, cy: 78, r: 3.5, fill: '#6FB3FF' }); gP.appendChild(d); pks.push({ el: d, y: 78 }); }
          });
          var op = cx > end ? Math.max(0, 1 - (cx - end) / 40) : 1;
          c.el.setAttribute('opacity', op.toFixed(2));
          if (cx > end + 40) c.gone = 1;
        });
        cells = cells.filter(function (c) { if (c.gone) c.el.remove(); return !c.gone; });
        sts.forEach(function (s, i) { s.classList.toggle('on', !!act[i]); });
        pks.forEach(function (p) { p.y -= dt * .09; p.el.setAttribute('cy', p.y.toFixed(1)); p.el.setAttribute('opacity', Math.max(0, (p.y - 38) / 40).toFixed(2)); if (p.y < 40) p.gone = 1; });
        pks = pks.filter(function (p) { if (p.gone) p.el.remove(); return !p.gone; });
      }
      requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }

  onScroll();

  // ── 문의폼 ──
  var form = document.getElementById('inquiry');
  if (!form) return;
  var msg = form.querySelector('.form-msg'), submit = form.querySelector('button[type=submit]');
  var EN = document.documentElement.lang === 'en';
  var M = EN ? { req: 'Please fill in the required fields.', mail: 'Please check your email address.', agree: 'Consent to the collection and use of personal information is required.', sending: 'Sending…', ok: 'Your inquiry has been received. We will get back to you soon.', fail: 'Could not send. Please try again later.' } : { req: '필수 항목을 입력해 주세요.', mail: '이메일 주소를 확인해 주세요.', agree: '개인정보 수집·이용 동의가 필요합니다.', sending: '보내는 중입니다…', ok: '문의가 접수되었습니다. 확인 후 회신드리겠습니다.', fail: '전송하지 못했습니다. 잠시 후 다시 시도해 주세요.' };
  function say(text, kind) { msg.textContent = text; msg.className = 'form-msg ' + (kind || ''); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.website.value) return;
    var need = ['company', 'name', 'email', 'message'];
    for (var i = 0; i < need.length; i++) if (!form[need[i]].value.trim()) { say(M.req, 'err'); form[need[i]].focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value.trim())) { say(M.mail, 'err'); form.email.focus(); return; }
    if (!form.agree.checked) { say(M.agree, 'err'); return; }
    var data = { company: form.company.value.trim(), name: form.name.value.trim(), phone: form.phone.value.trim(), email: form.email.value.trim(), topic: form.topic.value, message: form.message.value.trim() };
    if (EN) data.topic = '[EN] ' + data.topic;
    if (!INQUIRY_ENDPOINT) {
      var body = '회사명: ' + data.company + '\n담당자: ' + data.name + '\n연락처: ' + data.phone + '\n이메일: ' + data.email + '\n문의 분야: ' + data.topic + '\n\n' + data.message;
      location.href = 'mailto:' + INQUIRY_MAILTO + '?subject=' + encodeURIComponent('[홈페이지 문의] ' + data.company) + '&body=' + encodeURIComponent(body);
      return;
    }
    submit.disabled = true; say(M.sending);
    fetch(INQUIRY_ENDPOINT, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) })
      .then(function () { form.reset(); say(M.ok, 'ok'); })
      .catch(function () { say(M.fail, 'err'); })
      .then(function () { submit.disabled = false; });
  });
})();

// ── 현재 페이지 메뉴 표시 ──
(function () {
  var path = location.pathname.replace(/\/index\.html$/, '/');
  document.querySelectorAll('.nav a').forEach(function (a) {
    var h = a.getAttribute('href');
    if (h !== '/' && !a.classList.contains('cta') && !a.classList.contains('lang') && path.indexOf(h) === 0) a.classList.add('on');
  });
})();

/* 카드·사업 분야 애니메이션과 영상: 메인은 마우스를 올렸을 때(터치 기기는 화면에 보일 때), 사업 분야는 계속 재생 */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var io = 'IntersectionObserver' in window;
  var save = navigator.connection && navigator.connection.saveData;
  function hoverHost(el) { var h = el.closest('[data-trigger="hover"]'); return h && canHover ? (el.closest('.bz') || el.closest('.pic')) : null; }
  function bind(el, ctl) {
    var host = hoverHost(el);
    if (host) { host.addEventListener('mouseenter', ctl.play); host.addEventListener('mouseleave', ctl.pause); return; }
    if (io) new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) ctl.play(); else ctl.pause(); }); }, { threshold: .35 }).observe(el);
    else ctl.play();
  }
  /* 래더 · ST · EPLAN */
  Array.prototype.forEach.call(document.querySelectorAll('svg.anim'), function (svg) {
    var lad = svg.classList.contains('lad'), wide = svg.classList.contains('wide');
    var all = Array.prototype.slice.call(svg.querySelectorAll('[data-s], .f'));
    var stItems = all.filter(function (e) { return e.closest('.stp'); });
    var ldItems = all.filter(function (e) { return !e.closest('.stp'); });
    var holder = svg.closest('.bz') || svg.closest('.pic'), pn = holder && holder.querySelector('.pn');
    var cur = svg.querySelector('.cur'), cnt = svg.querySelector('.cnt2');
    var timer = null, running = false, phase = 0, i = 0, n = 0;
    function reset() { clearTimeout(timer); svg.classList.remove('mon', 'run', 'sw'); all.forEach(function (e) { e.classList.remove('in'); }); if (pn) pn.classList.remove('in'); if (cnt) cnt.textContent = '0'; phase = 0; i = 0; n = 0; }
    function mark(e) { e.classList.add('in'); if (cur && e.getBBox) { try { var b = e.getBBox(), m = e.getCTM && svg.getCTM ? null : null; var ox = 0, oy = 0, g = e.closest('.stp'); if (g) { var t = g.transform.baseVal.consolidate(); if (t) { ox = t.matrix.e; oy = t.matrix.f; } } cur.setAttribute('transform', 'translate(' + (ox + b.x + b.width + 3) + ',' + (oy + b.y + b.height / 2 - 11) + ')'); } catch (x) {} } }
    function seq(list, step, done) { if (!running) return; if (i < list.length) { mark(list[i++]); timer = setTimeout(function () { seq(list, step, done); }, step); } else { i = 0; done(); } }
    function count(max, done) { if (!running) return; n++; if (cnt) cnt.textContent = n; timer = setTimeout(function () { n < max ? count(max, done) : done(); }, 480); }
    function loop() { timer = setTimeout(function () { reset(); go(); }, 2200); }
    function go() {
      if (!running) return;
      if (!lad) { seq(all, 30, function () { if (pn) pn.classList.add('in'); timer = setTimeout(function () { reset(); go(); }, 6000); }); return; }
      svg.classList.add('run');
      if (wide) seq(ldItems.concat(stItems), 70, function () { svg.classList.remove('run'); svg.classList.add('mon'); count(14, loop); });
      else seq(ldItems, 80, function () { svg.classList.remove('run'); svg.classList.add('mon'); count(5, function () { svg.classList.add('sw', 'run'); seq(stItems, 120, function () { svg.classList.remove('run'); loop(); }); }); });
    }
    if (reduce) { all.forEach(function (e) { e.classList.add('in'); }); if (pn) pn.classList.add('in'); if (lad) svg.classList.add('mon'); return; }
    function full() { all.forEach(function (e) { e.classList.add('in'); }); if (pn) pn.classList.add('in'); if (lad) { svg.classList.add('mon'); if (cnt) cnt.textContent = '128'; } }
    if (svg.closest('[data-static]')) { full(); if (cur) cur.style.display = 'none'; return; }
    var idle = !!hoverHost(svg);
    if (idle) full();
    bind(svg, { play: function () { if (running) return; running = true; reset(); timer = setTimeout(go, 200); }, pause: function () { running = false; clearTimeout(timer); if (idle) { reset(); full(); } } });
  });
  /* 라인 상태 표시 */
  Array.prototype.forEach.call(document.querySelectorAll('.kb'), function (kb) {
    var svg = kb.querySelector('svg.hud'), c = kb.querySelector('.cnt3'), t = null, n = 0;
    if (svg && svg.pauseAnimations) svg.pauseAnimations();
    if (kb.closest('[data-static]')) { kb.classList.add('still'); if (c) c.textContent = '128'; return; }
    if (reduce) return;
    function tick() { n++; if (c) c.textContent = n; t = setTimeout(tick, 1600); }
    bind(kb, { play: function () { if (kb.classList.contains('play')) return; kb.classList.add('play'); if (svg && svg.unpauseAnimations) svg.unpauseAnimations(); tick(); },
               pause: function () { kb.classList.remove('play'); if (svg && svg.pauseAnimations) svg.pauseAnimations(); clearTimeout(t); } });
  });
  /* XY 갠트리 트랜스퍼 */
  Array.prototype.forEach.call(document.querySelectorAll('svg.gx'), function (svg) {
    var sc = parseFloat(svg.getAttribute('data-sc')), C = 0.8660254 * sc, Hh = 0.5 * sc;
    function q(s) { return svg.querySelector(s); }
    function qa(s) { return Array.prototype.slice.call(svg.querySelectorAll(s)); }
    var gX = q('.gx-x'), gY = q('.gx-y'), gZ = q('.gx-z'), rod = q('.rod'), fl = q('.fl'), fr = q('.fr'), cr = q('.cr'), sh = q('.sh'), ph = q('.ph');
    var st = q('.pc.st'), crp = cr.querySelector('.pc'), ins = [0, 1, 2, 3].map(function (k) { return q('.in' + k); }), outs = [0, 1, 2, 3].map(function (k) { return q('.out' + k); });
    var vx = q('.vx'), vy = q('.vy'), vz = q('.vz'), sn = q('.sn'), sl = q('.sl'), cnt = q('.cnt4');
    var iGr = q('.i-gr'), iSh = q('.i-sh'), iPr = q('.i-pr'), sqs = qa('.sq');
    var NAMES = ['PICK', 'MOVE', 'PLACE', 'STAMP', 'TRANSFER', 'UNLOAD'];
    var IN = [[45, 52], [85, 52], [45, 98], [85, 98]], OUT = [[255, 52], [295, 52], [255, 98], [295, 98]], HX = 170, HY = 75;
    var S = { X: HX, Y: HY, Z: 46, g: 0, s: 0, p: 0 }, ZUP = 46, ZT = 12, ZS = 16;
    function tr(x, y, z) { return 'translate(' + ((x - y) * C).toFixed(2) + ',' + ((x + y) * Hh - z * sc).toFixed(2) + ')'; }
    function vis(el, on) { el.style.display = on ? '' : 'none'; }
    function mark(el, on) { el.classList.toggle('m', !!on); }
    function step(i) { sn.textContent = ('00' + (i + 1) * 10).slice(-3); sl.textContent = NAMES[i]; sqs.forEach(function (e, j) { e.classList.toggle('on', j === i); e.classList.toggle('dn', j < i); }); }
    var outN = 0;
    function draw() {
      gX.setAttribute('transform', tr(S.X, 0, 0));
      gY.setAttribute('transform', tr(0, S.Y, 0));
      gZ.setAttribute('transform', tr(0, 0, S.Z));
      var y1 = -84 * sc, y2 = -(S.Z + 34) * sc; rod.setAttribute('y1', y1.toFixed(2)); rod.setAttribute('y2', y2.toFixed(2));
      var o = (1 - S.g) * 5; fl.setAttribute('transform', tr(-o, 0, 0)); fr.setAttribute('transform', tr(o, 0, 0));
      sh.setAttribute('transform', tr(0, -S.s * 53, 0)); ph.setAttribute('transform', tr(0, 0, -S.p * 9));
      vx.textContent = S.X.toFixed(2); vy.textContent = S.Y.toFixed(2); vz.textContent = (ZUP - S.Z).toFixed(2);
      iGr.classList.toggle('on', S.g > .5); iSh.classList.toggle('on', S.s > .5); iPr.classList.toggle('on', S.p > .5);
      if (cnt) cnt.textContent = outN;
    }
    function base() {
      ins.forEach(function (e) { vis(e, 1); mark(e, 0); }); outs.forEach(function (e) { vis(e, 0); mark(e, 1); });
      vis(st, 0); mark(st, 0); vis(crp, 0); mark(crp, 0);
      S = { X: HX, Y: HY, Z: ZUP, g: 0, s: 0, p: 0 }; outN = 0; step(0);
    }
    function full() {
      base(); vis(ins[0], 0); vis(ins[1], 0); vis(outs[0], 1); vis(outs[1], 1); vis(st, 1); mark(st, 1);
      S = { X: HX, Y: HY, Z: ZUP, g: 0, s: 1, p: 1 }; outN = 2; step(3); draw();
    }
    function plan() {
      var A = [];
      function mv(d, to, ev) { A.push({ d: d, to: to, ev: ev }); }
      function ev(f) { A.push({ d: 0, to: {}, ev: f }); }
      [0, 1, 2, 3].forEach(function (k) {
        ev(function () { step(0); });
        mv(.85, { X: IN[k][0], Y: IN[k][1] }); mv(.4, { Z: ZT }); mv(.22, { g: 1 }, function () { vis(ins[k], 0); vis(crp, 1); mark(crp, 0); }); mv(.38, { Z: ZUP });
        ev(function () { step(1); }); mv(.85, { X: HX, Y: HY });
        ev(function () { step(2); }); mv(.4, { Z: ZS }); mv(.2, { g: 0 }, function () { vis(crp, 0); vis(st, 1); mark(st, 0); }); mv(.36, { Z: ZUP });
        ev(function () { step(3); }); mv(.55, { s: 1 }); mv(.22, { p: 1 }, function () { mark(st, 1); }); mv(.18, {}); mv(.28, { p: 0 }); mv(.55, { s: 0 });
        ev(function () { step(4); }); mv(.4, { Z: ZS }); mv(.22, { g: 1 }, function () { vis(st, 0); vis(crp, 1); mark(crp, 1); }); mv(.38, { Z: ZUP });
        ev(function () { step(5); }); mv(.85, { X: OUT[k][0], Y: OUT[k][1] }); mv(.4, { Z: ZT }); mv(.2, { g: 0 }, function () { vis(crp, 0); vis(outs[k], 1); outN++; }); mv(.36, { Z: ZUP });
      });
      mv(.85, { X: HX, Y: HY }); mv(1.2, {}); ev(base);
      return A;
    }
    function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    var A = null, ai = 0, t0 = 0, from = null, raf = 0, running = false;
    function frame(now) {
      if (!running) return;
      var a = A[ai];
      if (!from) { from = {}; for (var k in a.to) from[k] = S[k]; t0 = now; }
      var t = a.d ? Math.min(1, (now - t0) / (a.d * 1000)) : 1, e = ease(t);
      for (var k2 in a.to) S[k2] = from[k2] + (a.to[k2] - from[k2]) * e;
      if (t >= 1) { if (a.ev) a.ev(); ai++; from = null; if (ai >= A.length) ai = 0; }
      draw(); raf = requestAnimationFrame(frame);
    }
    if (svg.closest('[data-static]') || reduce) { full(); return; }
    var idle = !!hoverHost(svg);
    full();
    bind(svg, { play: function () { if (running) return; running = true; base(); draw(); A = plan(); ai = 0; from = null; raf = requestAnimationFrame(frame); },
                pause: function () { running = false; cancelAnimationFrame(raf); if (idle) full(); } });
  });
  /* 영상 */
  if (reduce || save) return;
  Array.prototype.forEach.call(document.querySelectorAll('video.vd'), function (v) {
    if (v.closest('[data-static]')) return;
    bind(v, { play: function () { if (v.preload === 'none') { v.preload = 'auto'; v.load(); } var p = v.play(); if (p && p.catch) p.catch(function () {}); },
              pause: function () { v.pause(); } });
  });
})();
