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
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
