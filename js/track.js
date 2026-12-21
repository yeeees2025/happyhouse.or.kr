/* 상담 클릭 세기 (준비만 됨)
   전화·카톡 버튼을 누를 때마다 "어느 구역의 어떤 버튼"인지 기록합니다.
   지금은 통계 도구가 없어 아무 데도 보내지 않습니다.
   도메인 연결 후 구글 애널리틱스(GA4, gtag) 또는 구글 태그 관리자 코드를
   index.html <head> 에 붙이면 자동으로 그쪽에 이벤트가 전달됩니다.
   이벤트 이름: call_click(전화) / kakao_click(카톡), 위치: 구역 id (예: hero, cost, faq, bar) */
(function () {
  function where(a) {
    if (/\bcb-/.test(a.className)) return 'bar';
    if (a.classList.contains('kakao-fab')) return 'float';
    if (a.closest('.top')) return 'header';
    if (a.closest('footer')) return 'footer';
    var s = a.closest('section[id], [id]');
    return s ? s.id : 'etc';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"], a[href*="pf.kakao.com"]');
    if (!a) return;
    var type = a.href.indexOf('tel:') === 0 ? 'call_click' : 'kakao_click';
    var spot = where(a);
    var data = { event: type, spot: spot, label: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30) };
    (window.dataLayer = window.dataLayer || []).push(data);
    try { if (window.gtag) gtag('event', type, { spot: spot }); } catch (err) {}
  }, true);
})();
