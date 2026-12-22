{
  // 운영 연차: 2007년 설립 기준으로 매년 자동 계산 (2026년 = 20년 차), 저작권 연도 자동 갱신
  const FOUNDED = 2007;
  const year = new Date().getFullYear();
  document.querySelectorAll('.js-years').forEach(el => { el.textContent = String(year - FOUNDED + 1); });
  document.querySelectorAll('.js-year').forEach(el => { el.textContent = String(year); });

  // 머리글: 첫 화면 위에서는 투명, 스크롤하거나 메뉴를 열면 흰 머리글
  const top = document.getElementById('top');
  const hero = document.querySelector('.hero');
  const btn = document.getElementById('menuBtn');
  const nav = document.getElementById('nav');
  const upd = () => {
    if (!top || !hero) return;
    const menuOpen = nav && nav.classList.contains('open');
    const past = hero.getBoundingClientRect().bottom < 90 || window.scrollY > 40;
    top.classList.toggle('on-hero', !past && !menuOpen);
  };
  window.addEventListener('scroll', upd, { passive: true });
  window.addEventListener('resize', upd);
  upd();

  // 휴대폰 메뉴
  if (btn && nav) {
    const close = () => { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.textContent = '메뉴'; upd(); };
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? '닫기' : '메뉴';
      upd();
    });
    nav.addEventListener('click', e => { if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { close(); btn.focus(); } });
  }

  // 자주 묻는 질문: 질문 줄 전체를 누르면 열리고 닫힘 (키보드 Enter·Space 지원, aria-expanded 갱신)
  document.querySelectorAll('.faq-q').forEach(q => {
    q.addEventListener('click', () => {
      const open = q.getAttribute('aria-expanded') !== 'true';
      q.setAttribute('aria-expanded', String(open));
      const panel = document.getElementById(q.getAttribute('aria-controls'));
      if (panel) panel.hidden = !open;
    });
  });

  // 사진 크게 보기: 사진을 누르면 화면 가득 크게 (Esc·닫기·바깥 누르면 닫힘)
  const box = document.createElement('div');
  box.className = 'lightbox'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '사진 크게 보기');
  box.innerHTML = '<p></p><img alt=""><button type="button">닫기</button>';
  document.body.appendChild(box);
  const bImg = box.querySelector('img'), bCap = box.querySelector('p'), bBtn = box.querySelector('button');
  let lastFocus = null;
  const biggest = img => {
    const set = (img.getAttribute('srcset') || '').split(',').map(s => s.trim().split(/\s+/)).filter(p => p[0]);
    set.sort((a, b) => parseInt(b[1] || 0) - parseInt(a[1] || 0));
    return set.length ? set[0][0] : img.currentSrc || img.src;
  };
  const openBox = img => {
    lastFocus = document.activeElement;
    bImg.src = biggest(img); bImg.alt = img.alt; bCap.textContent = img.alt;
    box.hidden = false; document.body.style.overflow = 'hidden'; bBtn.focus();
  };
  const closeBox = () => { box.hidden = true; bImg.removeAttribute('src'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
  box.addEventListener('click', e => { if (e.target !== bImg) closeBox(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) closeBox(); });
  document.querySelectorAll('.about-photos img, .space-grid img, .dc-photo img, .meal-photos img, .pg-photos img').forEach(img => {
    img.classList.add('zoomable'); img.tabIndex = 0; img.setAttribute('role', 'button');
    img.setAttribute('aria-label', img.alt + ' (크게 보기)');
    img.addEventListener('click', () => openBox(img));
    img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBox(img); } });
  });

  // 스크롤 효과(12/19 정리): 첫 화면 · 이런 걱정 답 · 가족 소식 메시지 세 곳만
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('reveal-on');
    // 넓은 화면은 구역이 한눈에 다 들어와서, 보기 전에 효과가 끝나 버림 → 화면 안쪽까지 올라왔을 때 시작 (휴대폰과 같은 느낌)
    const wideIO = window.matchMedia('(min-width: 861px)').matches;
    // 이런 걱정(12/20 사용자 "조급해 보임"): 고민은 그대로, 상자가 보이면 세 답이 한 번에 천천히 옅게 나타남
    const wqs = [...document.querySelectorAll('.worry ul > li')];
    wqs.forEach(li => li.classList.add('wq'));
    const wul = document.querySelector('.worry ul');
    if (wul) {
      const wo = new IntersectionObserver(en => {
        if (!en.some(e => e.isIntersecting)) return;
        wo.disconnect();
        setTimeout(() => wqs.forEach(li => { li.classList.add('in'); setTimeout(() => li.classList.add('wq-done'), 1800); }), 400);
      }, { rootMargin: '0px 0px -15% 0px', threshold: 0.25 });
      wo.observe(wul);
    }

    // 하루 일과(12/21 되살림): 시간표 목록이 화면 중간쯤 올라왔을 때 시간 순서대로. 넓은 화면은 오전→오후→저녁 카드 차례(지연은 CSS --b)
    const dayLists = [...document.querySelectorAll('#day .day-card .dc-list')];
    if (dayLists.length) {
      const dio = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (!en.isIntersecting) return;
          (wideIO ? dayLists : [en.target]).forEach(l => { l.closest('.day-card').classList.add('in'); dio.unobserve(l); });
        });
      }, wideIO ? { rootMargin: '0px 0px -15% 0px', threshold: 0.3 } : { rootMargin: '0px 0px -30% 0px', threshold: 0.5 });
      // 카카오톡 메뉴 등에서 #day 링크로 바로 들어오면 스크롤을 기다리지 않고 일정을 보여 줌
      if (location.hash === '#day') dayLists.forEach(l => l.closest('.day-card').classList.add('in'));
      else dayLists.forEach(l => dio.observe(l));
    }


  }
}

// 검토용: PC에서 휴대폰 크기(390px)로 미리보기
(function () {
  var btn = document.getElementById('phoneViewBtn');
  if (!btn || window.self !== window.top && document.referrer === location.href) return;
  btn.addEventListener('click', function () {
    var wrap = document.createElement('div');
    wrap.className = 'phone-view';
    wrap.innerHTML = '<iframe title="휴대폰 크기 미리보기"></iframe><button type="button">닫기</button>';
    wrap.querySelector('iframe').src = location.href.split('#')[0];
    var close = function () { wrap.remove(); document.removeEventListener('keydown', esc); };
    var esc = function (e) { if (e.key === 'Escape') close(); };
    wrap.querySelector('button').addEventListener('click', close);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    document.addEventListener('keydown', esc);
    document.body.appendChild(wrap);
  });
})();

// 휴대폰 하루일과: 탭 ↔ 옆으로 넘기기 연동
(function () {
  var tabs = [].slice.call(document.querySelectorAll('.day-tabs button'));
  var box = document.querySelector('.day-cards');
  if (!tabs.length || !box) return;
  var cards = [].slice.call(box.querySelectorAll('.day-card'));
  var dots = [].slice.call(document.querySelectorAll('.day-dots i'));
  var setOn = function (i) { tabs.forEach(function (t, k) { t.classList.toggle('is-on', k === i); }); dots.forEach(function (t, k) { t.classList.toggle('on', k === i); }); };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { box.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: 'smooth' }); setOn(i); });
  });
  var tick;
  box.addEventListener('scroll', function () {
    clearTimeout(tick);
    tick = setTimeout(function () {
      var x = box.scrollLeft, best = 0, d = 1e9;
      cards.forEach(function (c, i) { var dd = Math.abs(c.offsetLeft - cards[0].offsetLeft - x); if (dd < d) { d = dd; best = i; } });
      setOn(best);
    }, 60);
  }, { passive: true });
})();

// 가족 소식 예시: 메시지가 실시간으로 도착하는 것처럼 (입력 중 … → 말풍선)
(function () {
  var chat = document.querySelector('.chat');
  if (!chat || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var body = chat.querySelector('.chat-body');
  var items = [].slice.call(body.children);
  chat.classList.add('chat-anim');
  var typing = document.createElement('p');
  typing.className = 'bubble typing'; typing.setAttribute('aria-hidden', 'true');
  typing.innerHTML = '<i></i><i></i><i></i>';
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var show = function (el) { el.classList.add('is-in'); };
  // 사진과 첫 요일은 처음부터 보이고, 글 메시지만 점점 빠르게 도착
  items.forEach(function (el, k) { if (el.classList.contains('chat-photo') || k === 0) show(el); });
  var queue = items.filter(function (el) { return !el.classList.contains('is-in'); });
  var typeMs = [800, 550, 400], gapMs = [220, 160, 120], n = 0;
  async function play() {
    for (var i = 0; i < queue.length; i++) {
      var el = queue[i];
      if (el.classList.contains('bubble')) {
        typing.style.top = el.offsetTop + 'px'; body.appendChild(typing); typing.classList.add('is-in');
        await wait(typeMs[Math.min(n, typeMs.length - 1)]);
        typing.classList.remove('is-in'); typing.remove();
        show(el); await wait(gapMs[Math.min(n, gapMs.length - 1)]); n++;
      } else { show(el); await wait(140); }
    }
  }
  var io = new IntersectionObserver(function (en) {
    if (en[0].isIntersecting) { io.disconnect(); play(); }
  }, { rootMargin: '0px 0px -20% 0px', threshold: 0.35 });
  io.observe(chat);
})();

// 12/20 휴대폰: 구역 안 상담 버튼(첫 화면·비용·마무리)이 화면에 보이면 아래 고정 상담바를 잠깐 내림 (버튼 두 줄 겹침 방지)
{
  const bar = document.querySelector('.callbar');
  const spots = document.querySelectorAll('.hero .actions, .cost-bottom, .close-actions');
  if (bar && spots.length && 'IntersectionObserver' in window) {
    const seen = new Set();
    const io = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
      document.body.classList.toggle('cb-away', seen.size > 0);
    }, { rootMargin: '0px 0px -90px 0px' });
    spots.forEach(el => io.observe(el));
  }
}

// 12/21 프로그램 사진 더 보기 / 접기
(function () {
  var btn = document.querySelector('#programs .pg-morebtn');
  var more = document.getElementById('pgMore');
  if (!btn || !more) return;
  var label = btn.innerHTML;
  btn.addEventListener('click', function () {
    var open = more.hasAttribute('hidden');
    if (open) { more.removeAttribute('hidden'); btn.setAttribute('aria-expanded', 'true'); btn.innerHTML = '사진 접기'; }
    else { more.setAttribute('hidden', ''); btn.setAttribute('aria-expanded', 'false'); btn.innerHTML = label; btn.closest('section').querySelector('.pg-photos').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  });
})();
