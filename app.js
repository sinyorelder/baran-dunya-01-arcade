// Arcade salonu: kabin açılışları, jeton sayacı, video düğmesi.
// requestAnimationFrame kullanılmıyor; her şey IntersectionObserver ve CSS ile.
(() => {
  'use strict';

  const azHareket = window.matchMedia('(prefers-reduced-motion: reduce)');
  const kabinler = Array.from(document.querySelectorAll('.bolum .kabin'));
  const video = document.querySelector('[data-video]');
  const videoDugme = document.querySelector('[data-video-dugme]');
  const videoEtiket = document.querySelector('[data-video-etiket]');
  const hud = document.querySelector('[data-hud]');
  const hudJeton = document.querySelector('[data-jeton]');
  const hudAd = document.querySelector('[data-kabin-ad]');
  const hudKabin = document.querySelector('.hud-kabin');

  let kullaniciDurdurdu = false;

  // ---------- video
  function videoDurum(oynuyor) {
    if (!videoDugme) return;
    videoDugme.dataset.durum = oynuyor ? 'oynuyor' : 'durdu';
    videoEtiket.textContent = oynuyor ? 'Durdur' : 'Oynat';
  }

  function videoOynat() {
    if (!video) return;
    const p = video.play();
    if (p && p.then) p.then(() => videoDurum(true)).catch(() => videoDurum(false));
    else videoDurum(true);
  }

  if (videoDugme && video) {
    videoDugme.addEventListener('click', () => {
      if (video.paused) {
        kullaniciDurdurdu = false;
        videoOynat();
      } else {
        kullaniciDurdurdu = true;
        video.pause();
        videoDurum(false);
      }
    });
  }

  // ---------- CRT açılışı
  if (!('IntersectionObserver' in window) || azHareket.matches) {
    kabinler.forEach((k) => k.classList.add('acik'));
  } else {
    const acici = new IntersectionObserver((girdiler) => {
      girdiler.forEach((g) => {
        if (!g.isIntersecting) return;
        g.target.classList.add('acik');
        acici.unobserve(g.target);
      });
    }, { threshold: 0.3 });
    kabinler.forEach((k) => acici.observe(k));
  }

  // Video yalnızca görünürken ve hareket azaltma kapalıyken kendiliğinden döner
  if (video && 'IntersectionObserver' in window) {
    new IntersectionObserver((girdiler) => {
      girdiler.forEach((g) => {
        if (g.isIntersecting) {
          if (!azHareket.matches && !kullaniciDurdurdu) videoOynat();
        } else if (!video.paused) {
          video.pause();
          videoDurum(false);
        }
      });
    }, { threshold: 0.5 }).observe(video);
  }

  // ---------- HUD: jeton sayacı ve kabin adı
  const bolumler = Array.from(document.querySelectorAll('#giris, .bolum, #iletisim'));
  let sonNo = -1;

  function hudGuncelle(bolum) {
    const no = Number(bolum.dataset.no || 0);
    if (no === sonNo) return;
    const ileri = no > sonNo;
    sonNo = no;
    hudJeton.textContent = String(Math.min(no, 9));
    hudAd.textContent = bolum.dataset.kabin || 'Salon';
    const renk = getComputedStyle(bolum).getPropertyValue('--a').trim();
    hudKabin.style.setProperty('--hud-renk', renk || '');
    if (ileri && no > 0 && no <= 9 && !azHareket.matches) {
      hud.classList.remove('zipla');
      void hud.offsetWidth; // animasyonu yeniden başlat
      hud.classList.add('zipla');
    }
  }

  if ('IntersectionObserver' in window) {
    const izci = new IntersectionObserver((girdiler) => {
      girdiler.forEach((g) => { if (g.isIntersecting) hudGuncelle(g.target); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    bolumler.forEach((b) => izci.observe(b));
  }

  // ---------- JETON AT: jeton yuvaya düşer, kaydırma bağlantının kendisinde
  const jetonAt = document.querySelector('[data-jeton-at]');
  if (jetonAt) {
    jetonAt.addEventListener('click', () => {
      if (azHareket.matches) return;
      jetonAt.classList.remove('atildi');
      void jetonAt.offsetWidth;
      jetonAt.classList.add('atildi');
    });
  }
})();
