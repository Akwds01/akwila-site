/* NYX — interaksi: tab (Alpine), reveal (GSAP), kode (highlight.js). */

/* ---------- salin ---------- */
function salinTeks(teks, tombol) {
  const selesai = () => {
    const lama = tombol.dataset.label || tombol.textContent;
    tombol.dataset.label = lama;
    tombol.textContent = 'tersalin';
    tombol.classList.add('done');
    setTimeout(() => { tombol.textContent = lama; tombol.classList.remove('done'); }, 2000);
  };
  const cadangan = () => {
    const ta = document.createElement('textarea');
    ta.value = teks; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); selesai(); } catch (e) {}
    document.body.removeChild(ta);
  };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(teks).then(selesai, cadangan);
  else cadangan();
}

/* hapus prompt ($ atau PS>) supaya yang tersalin hanya perintahnya */
function bersihkan(teks) {
  return teks.split('\n').map(l => l.replace(/^\s*(\$|PS>|>)\s*/, '')).join('\n');
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-copy]');
  if (!b) return;
  const sumber = b.dataset.copy === 'self'
    ? (b.closest('.panel, .code-wrap') || document).querySelector('pre')
    : document.getElementById(b.dataset.copy);
  if (!sumber) return;
  const teks = sumber.dataset.plain || sumber.innerText;
  salinTeks(b.classList.contains('copy-btn') ? bersihkan(teks) : teks, b);
});

/* ---------- reveal dengan GSAP ---------- */
window.addEventListener('load', () => {
  const kurangi = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (kurangi || !window.gsap) {
    document.querySelectorAll('.fade-up').forEach(el => el.classList.add('in'));
    document.querySelectorAll('.stagger>*').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; });
    return;
  }
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  document.querySelectorAll('.fade-up').forEach((el) => {
    gsap.to(el, {
      opacity: 1, y: 0, duration: .85, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      delay: parseFloat(el.dataset.delay || 0)
    });
  });

  document.querySelectorAll('.stagger').forEach((grup) => {
    gsap.to(grup.children, {
      opacity: 1, y: 0, duration: .6, ease: 'power2.out', stagger: .07,
      scrollTrigger: { trigger: grup, start: 'top 85%', once: true }
    });
  });
});

/* ---------- kode: ambil, warnai, beri nomor baris ---------- */
async function muatKode(wrap) {
  const pre = wrap.querySelector('pre');
  const stat = wrap.querySelector('[data-stats]');
  const url = pre.dataset.src;
  if (!url) return;
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const teks = await res.text();
    pre.dataset.plain = teks;
    if (window.hljs) {
      const hasil = hljs.highlight(teks, { language: 'javascript' });
      pre.innerHTML = hasil.value.split('\n').map(l => '<span class="ln">' + (l || ' ') + '</span>').join('');
    } else {
      pre.textContent = teks;
    }
    if (stat) stat.textContent = teks.split('\n').length + ' baris · ' + (teks.length / 1024).toFixed(1) + ' KB';
  } catch (err) {
    pre.textContent = '// gagal memuat: ' + err.message + '\n// buka tautan unduh di bawah.';
    if (stat) stat.textContent = 'tidak termuat';
  }
}
document.querySelectorAll('.code-wrap').forEach(muatKode);
