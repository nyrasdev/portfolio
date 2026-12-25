import { useEffect, useRef, useState } from 'react';
import { SiRoblox, SiDiscord, SiTelegram, SiInstagram } from 'react-icons/si';
import { T, LOG } from '../content';

const TRACK = 'ФРУКТОВЫЙ 2.0 · soit pas jaloux';

const Pause = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" fill="currentColor" /><rect x="14" y="5" width="4" height="14" fill="currentColor" /></svg>);
const Play = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>);

const UI = {
  en: { ach: 'See achievements', achTitle: 'Achievements', close: 'Close', copy: 'Tap to copy', copied: 'Copied', regionals: 'Regionals', graph: 'graph', full: 'full site', lang: 'ES', langLabel: 'Ver en español', pfp: 'fer' },
  es: { ach: 'Ver logros', achTitle: 'Logros', close: 'Cerrar', copy: 'Toca para copiar', copied: 'Copiado', regionals: 'Regionales', graph: 'grafo', full: 'sitio completo', lang: 'EN', langLabel: 'View in English', pfp: 'fer' },
};

export default function Profile() {
  const [lang, setLang] = useState(() => {
    try { const v = localStorage.getItem('lang'); if (v === 'es' || v === 'en') return v; } catch {}
    return 'en';
  });
  const [copied, setCopied] = useState(false);
  const dlg = useRef(null);
  const audio = useRef(null);
  const canvas = useRef(null);
  const ac = useRef(null);
  const playing = useRef(false);
  const [muted, setMuted] = useState(() => { try { return localStorage.getItem('bg') === 'off'; } catch { return false; } });
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const timer = useRef(0);
  const t = T[lang]; const ui = UI[lang];

  useEffect(() => { document.documentElement.lang = lang; try { localStorage.setItem('lang', lang); } catch {} }, [lang]);
  useEffect(() => {
    const d = dlg.current; if (!d) return;
    const onClick = e => { if (e.target === d) d.close(); };
    d.addEventListener('click', onClick);
    return () => d.removeEventListener('click', onClick);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  // browsers block sound until a gesture: try now, then start on the first tap/key
  useEffect(() => {
    const a = audio.current; if (!a) return;
    a.volume = 0.6;
    const start = () => { if (!mutedRef.current) a.play().then(off).catch(() => {}); };
    const evs = ['pointerdown', 'keydown', 'touchend'];
    const off = () => evs.forEach(e => window.removeEventListener(e, start));
    evs.forEach(e => window.addEventListener(e, start));
    start();
    return off;
  }, []);
  useEffect(() => {
    const a = audio.current; if (!a) return;
    if (muted) a.pause(); else a.play().catch(() => {});
    try { localStorage.setItem('bg', muted ? 'off' : 'on'); } catch {}
  }, [muted]);

  // cava-style spectrum: bars rise from the bottom edge and hang from the top edge
  useEffect(() => {
    const a = audio.current, cv = canvas.current; if (!a || !cv) return;
    const ctx = cv.getContext('2d');
    let raf = 0, analyser = null, data = null;
    const setup = () => {
      if (ac.current) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        const c = new AC(); const src = c.createMediaElementSource(a);
        analyser = c.createAnalyser(); analyser.fftSize = 512; analyser.smoothingTimeConstant = 0.78;
        src.connect(analyser); analyser.connect(c.destination);
        data = new Uint8Array(analyser.frequencyBinCount); ac.current = c;
      } catch {}
    };
    const onPlay = () => { setup(); ac.current?.resume?.(); playing.current = true; };
    const onPause = () => { playing.current = false; };
    a.addEventListener('play', onPlay); a.addEventListener('pause', onPause);
    if (!a.paused) onPlay();

    let W = 0, H = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize(); window.addEventListener('resize', resize);

    const vals = [];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = t => {
      raf = requestAnimationFrame(draw);
      const n = W < 600 ? 40 : 84;
      const gap = W < 600 ? 3 : 4;
      const bw = (W - gap * (n - 1)) / n;
      const maxH = Math.min(H * 0.15, 150);
      if (analyser && playing.current) analyser.getByteFrequencyData(data);
      ctx.clearRect(0, 0, W, H);
      const usable = data ? Math.floor(data.length * 0.62) : 0;
      for (let i = 0; i < n; i++) {
        let target = 0.02;
        if (data && playing.current) {
          // log-ish spread so bass gets room but highs still move
          const lo = Math.floor(Math.pow(i / n, 1.7) * usable), hi = Math.max(lo + 1, Math.floor(Math.pow((i + 1) / n, 1.7) * usable));
          let m = 0; for (let k = lo; k < hi; k++) m = Math.max(m, data[k]);
          target = Math.pow(m / 255, 1.35) * (0.85 + (i / n) * 0.5);
        } else if (!reduce) {
          target = 0.02 + 0.012 * (1 + Math.sin(t / 900 + i * 0.5));
        }
        const prev = vals[i] || 0;
        vals[i] = target > prev ? prev + (target - prev) * 0.55 : prev + (target - prev) * 0.12;
        const h = Math.max(2, vals[i] * maxH);
        const x = i * (bw + gap);
        const g1 = ctx.createLinearGradient(0, H, 0, H - h);
        g1.addColorStop(0, 'rgba(242,242,242,0.38)'); g1.addColorStop(1, 'rgba(242,242,242,0.04)');
        ctx.fillStyle = g1; ctx.fillRect(x, H - h, bw, h);
        const g2 = ctx.createLinearGradient(0, 0, 0, h);
        g2.addColorStop(0, 'rgba(242,242,242,0.38)'); g2.addColorStop(1, 'rgba(242,242,242,0.04)');
        ctx.fillStyle = g2; ctx.fillRect(x, 0, bw, h);
      }
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); a.removeEventListener('play', onPlay); a.removeEventListener('pause', onPause); };
  }, []);

  const copyDiscord = async () => {
    try { await navigator.clipboard.writeText('utmpx'); } catch {}
    setCopied(true); clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 1800);
  };

  const podium = [
    { rank: t.r1, event: t.p1, where: `${t.p1w} · ${t.p1d}` },
    { rank: t.r2, event: t.p2, where: `Future Innovators · Senior · ${t.p2d}` },
  ];

  return (
    <main className="pf">
      <audio ref={audio} src="/bg.mp3" loop preload="auto" />
      <canvas ref={canvas} className="pf-viz" aria-hidden="true" />
      <div className="pf-snd">
        <button type="button" onClick={() => setMuted(m => !m)} aria-label={muted ? 'Play music' : 'Pause music'} aria-pressed={!muted}>
          {muted ? <Pause /> : <Play />}
        </button>
        <span className="pf-track" title={TRACK}>{TRACK}</span>
      </div>
      <button type="button" className="pf-lang" onClick={() => setLang(l => (l === 'en' ? 'es' : 'en'))} aria-label={ui.langLabel} title={ui.langLabel}>{ui.lang}</button>

      <header className="pf-head">
        <img className="pf-pfp" src="/pfp.webp" alt={ui.pfp} width="512" height="512" />
        <h1>fer</h1>
        <p>utmpx</p>
      </header>

      <ul className="pf-links">
        <li>
          <a className="pf-row" aria-label="Roblox" href="https://www.roblox.com/user.aspx?username=Darkheart9831" target="_blank" rel="noreferrer">
            <SiRoblox aria-hidden="true" />
            <span className="pf-txt"><b>utmpx</b><em>@Darkheart9831</em></span>
          </a>
        </li>
        <li>
          <button type="button" className="pf-row" aria-label="Discord" onClick={copyDiscord}>
            <SiDiscord aria-hidden="true" />
            <span className="pf-txt"><b>utmpx</b></span>
            <span className="pf-go pf-copy" aria-live="polite">{copied ? ui.copied : ""}</span>
          </button>
        </li>
        <li>
          <a className="pf-row" aria-label="Telegram" href="https://t.me/utmpx" target="_blank" rel="noreferrer">
            <SiTelegram aria-hidden="true" />
            <span className="pf-txt"><b>t.me/utmpx</b></span>
          </a>
        </li>
        <li>
          <a className="pf-row" aria-label="Instagram" href="https://instagram.com/utmpx" target="_blank" rel="noreferrer">
            <SiInstagram aria-hidden="true" />
            <span className="pf-txt"><b>@utmpx</b></span>
          </a>
        </li>
      </ul>

      <button type="button" className="pf-ach" onClick={() => dlg.current?.showModal()}>{ui.ach}</button>

      <footer className="pf-foot">
        <a href="/graph/">{ui.graph}</a><span aria-hidden="true">·</span><a href="/?site">{ui.full}</a>
      </footer>

      <dialog ref={dlg} className="pf-dlg" aria-label={ui.achTitle}>
        <div className="pf-dlg-head">
          <h2>{ui.achTitle}</h2>
          <button type="button" onClick={() => dlg.current?.close()} aria-label={ui.close}>✕</button>
        </div>
        <div className="pf-dlg-body">
          <ul className="pf-podium">
            {podium.map(p => (
              <li key={p.event}><span className="pf-rank">{p.rank}</span><div><b>{p.event}</b><small>{p.where}</small></div></li>
            ))}
          </ul>
          <h3>{ui.regionals}</h3>
          <ul className="pf-log">
            {LOG.map(r => <li key={r.event}><span>{r.event}</span><span>{r.result}</span></li>)}
          </ul>
        </div>
      </dialog>
    </main>
  );
}
