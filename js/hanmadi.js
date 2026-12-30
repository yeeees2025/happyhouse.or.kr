/* 보호자 후기: 구글 시트에서 확인된 후기만 받아 와 보여 주고, 새 후기를 보냄 */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbwMeKj9lLs5e0qnwYUHlhFcqJtBwbicdJLLzIKCNVWelGddb1JvlwOGP-M5RK45FTfa/exec';
  var OPEN = false; // 후기를 모두에게 보일지. 저절로 바뀌지 않음. 사용자가 열어 달라고 할 때만 true 로 바꿈
                    // false 일 때: #write 로 온 분은 쓰는 칸만, #check 로 온 분은 올린 후기까지 봄
  var $ = function (i) { return document.getElementById(i); };
  var box = $('hanmadi'), form = $('hmForm'), done = $('hmDone'), err = $('hmErr'), list = $('hmList');
  var sendBtn = form.querySelector('[type=submit]');

  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 후기 쓰기 ---------- */
  var stars = [].slice.call(form.querySelectorAll('[name=star]'));
  var score = function () { var c = form.querySelector('[name=star]:checked'); return c ? +c.value : 0; };
  var paint = function () { stars.forEach(function (s) { s.parentNode.classList.toggle('on', +s.value <= score()); }); $('hmStarT').textContent = score() ? score() + '점' : '별을 눌러 주세요'; };
  var picked = function (n) { var c = form.querySelector('[name=' + n + ']:checked'); return c ? c.value : ''; };
  // 안내 글은 빠뜨린 칸 바로 아래에 보임
  var say = function (t, at) {
    var f = at && $(at).closest('.hm-f');
    if (f) f.append(err); else form.insertBefore(err, sendBtn);
    err.textContent = t; err.hidden = !t;
    if (f) { $(at).focus({ preventScroll: true }); f.scrollIntoView({ block: 'center', behavior: calm ? 'instant' : 'smooth' }); }
  };
  stars.forEach(function (s) { s.addEventListener('change', paint); });
  // 가장 만족하시는 점은 3개까지
  var goods = [].slice.call(form.querySelectorAll('[name=good]'));
  var limit = function () { var full = goods.filter(function (g) { return g.checked; }).length >= 3; goods.forEach(function (g) { g.disabled = full && !g.checked; }); };
  goods.forEach(function (g) { g.addEventListener('change', limit); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sendBtn.disabled) return;
    var bad = [
      [!score(), 'hmS1', '별점을 골라 주세요.'],
      [!picked('rel'), 'hmRel1', '어르신과의 관계를 골라 주세요.'],
      [!picked('term'), 'hmTerm1', '이용 기간을 골라 주세요.'],
      [!$('hmName').value.trim(), 'hmName', '성함을 적어 주세요.'],
      [!$('hmText').value.trim(), 'hmText', '후기를 적어 주세요.'],
      [!$('hmOpen').checked, 'hmOpen', '홈페이지에 올려도 되는지 체크해 주세요.'],
      [!$('hmAgree').checked, 'hmAgree', '개인정보 수집 동의에 체크해 주세요.']
    ].filter(function (b) { return b[0]; })[0];
    if (bad) { say(bad[2], bad[1]); return; }
    say('');
    sendBtn.disabled = true; sendBtn.textContent = '보내는 중입니다';
    fetch(API, { method: 'POST', body: JSON.stringify({
      star: score(), rel: picked('rel'), term: picked('term'), name: $('hmName').value, text: $('hmText').value,
      good: [].map.call(form.querySelectorAll('[name=good]:checked'), function (g) { return g.value; }), wish: $('hmWish').value,
      open: true, agree: true, site: $('hmSite').value
    }) }).then(function (r) { return r.json(); }).then(function (r) {
      if (!r.ok) throw new Error(r.why);
      form.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); done.scrollIntoView({ block: 'center', behavior: 'instant' });
    }).catch(function () { say('보내지 못했습니다. 쓰신 글은 그대로 있으니 잠시 뒤 다시 눌러 주세요. 계속 안 되면 063-246-0360으로 전화 주세요.'); })
      .then(function () { sendBtn.disabled = false; sendBtn.textContent = '후기 보내기'; });
  });
  var openForm = function () { done.hidden = true; form.hidden = false; $('hmWrite').hidden = true; form.scrollIntoView({ behavior: 'instant' }); };
  $('hmAgain').addEventListener('click', function () { form.reset(); paint(); limit(); openForm(); });
  $('hmWrite').addEventListener('click', openForm);

  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { document.body.classList.toggle('hm-writing', e[0].isIntersecting); }).observe(form);

  /* ---------- 후기 보여 주기: 7초마다 하나씩 ----------
     손이나 마우스를 대면 멈추고, 손을 떼고 10초 뒤 다시 움직임. 화면 밖이거나 글 쓰는 중에도 멈춤 */
  var WAIT = 7000, REST = 10000;
  var playing = !calm, over = false, seen = false, restUntil = 0, next = 0;
  var step = function () { var c = list.children; return c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft || 1 : 1; };
  var atEnd = function () { return list.scrollLeft + list.clientWidth >= list.scrollWidth - 2; };
  var draw = function () {
    var n = list.children.length;
    $('hmPos').textContent = (atEnd() ? n : Math.min(n, Math.round(list.scrollLeft / step()) + Math.max(1, Math.round(list.clientWidth / step())))) + ' / ' + n;
    $('hmNav').hidden = n < 2 || list.scrollWidth <= list.clientWidth + 2;
    $('hmPlay').textContent = playing ? '멈추기' : '움직이기';
  };
  var go = function (d) {
    var to = d > 0 && atEnd() ? 0 : d < 0 && list.scrollLeft < 2 ? list.scrollWidth : list.scrollLeft + d * step();
    list.scrollTo({ left: to, behavior: calm ? 'auto' : 'smooth' });
  };
  var rest = function () { restUntil = Date.now() + REST; };
  setInterval(function () {
    var t = Date.now();
    if (!playing || over || !seen || t < restUntil || !form.hidden || document.hidden) next = t + WAIT;
    else if (t >= next) { next = t + WAIT; go(1); }
  }, 250);
  $('hmPrev').addEventListener('click', function () { rest(); go(-1); });
  $('hmNext').addEventListener('click', function () { rest(); go(1); });
  $('hmPlay').addEventListener('click', function () { playing = !playing; restUntil = 0; draw(); });
  list.addEventListener('pointerenter', function (e) { over = e.pointerType === 'mouse'; });
  list.addEventListener('pointerleave', function () { over = false; });
  list.addEventListener('touchstart', function () { restUntil = Infinity; }, { passive: true });
  list.addEventListener('touchend', rest);
  list.addEventListener('touchcancel', rest);
  list.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); rest(); go(d); } });
  list.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) rest(); }, { passive: true });
  list.addEventListener('scroll', draw, { passive: true });
  addEventListener('resize', draw);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }, { threshold: 0.4 }).observe(list); else seen = true;

  // 보호자가 쓴 글은 언제나 글자로만 넣음 (textContent)
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  var card = function (r) {
    var li = el('li'), who = el('p', 'hm-who'), n = Math.max(1, Math.min(5, +r.star || 1)), p = el('p');
    who.append(el('b', '', r.who), ' · ' + r.rel + ' · ' + r.term + ' 이용');
    var s = el('i', 'hm-star', '★'.repeat(n) + '☆'.repeat(5 - n)); s.setAttribute('role', 'img'); s.setAttribute('aria-label', '별점 ' + n + '점');
    p.append(s, ' ', el('span', 'hm-ok', '✓ 보호자 확인'));
    li.append(el('p', 'hm-body cut', r.text), who, p, el('p', 'hm-date', r.day));
    if (r.reply) { var a = el('div', 'hm-reply'); a.append(el('b', '', '행복의집 답글'), r.reply); li.append(a); }
    return li;
  };
  var trim = function () { // 6줄을 넘는 후기에만 '이어서 읽기'를 붙임
    [].forEach.call(list.querySelectorAll('.hm-body.cut'), function (t) {
      if (!t.clientHeight || t.nextSibling.className === 'hm-full' || t.scrollHeight <= t.clientHeight + 4) return;
      var b = el('button', 'hm-full', '이어서 읽기'); b.type = 'button';
      b.addEventListener('click', function () { var c = t.classList.toggle('cut'); b.textContent = c ? '이어서 읽기' : '접기'; playing = c && !calm; draw(); });
      t.after(b);
    });
  };
  var count = 0, byLink = false, peek = false;
  var show = function () {
    var cards = count > 0 && (OPEN || peek);
    box.hidden = !(byLink || peek || cards);
    list.hidden = !cards;
    $('hmTitle').hidden = !cards; $('hmTitle0').hidden = cards;
    trim(); draw();
  };
  var link = function () { if (location.hash === '#write') { byLink = true; show(); openForm(); } else if (location.hash === '#check') { peek = true; show(); box.scrollIntoView({ behavior: 'instant' }); } };
  addEventListener('hashchange', link); addEventListener('load', link); show(); link();

  fetch(API).then(function (r) { return r.json(); }).then(function (r) {
    if (!r.ok) return;
    list.replaceChildren.apply(list, r.list.map(card)); count = r.list.length; show();
    if (byLink && document.activeElement === document.body) form.scrollIntoView({ behavior: 'instant' });
    if (peek) box.scrollIntoView({ behavior: 'instant' });
  }).catch(function () {}); // 못 받아 오면 후기 칸만 안 보임
})();
