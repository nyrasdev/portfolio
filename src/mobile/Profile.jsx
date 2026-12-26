import { useEffect, useRef, useState } from 'react';
import { SiRoblox, SiDiscord, SiTelegram, SiInstagram } from 'react-icons/si';
import { T, LOG } from '../content';

const TRACK = 'ФРУКТОВЫЙ 2.0 · soit pas jaloux';

const Pause = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" fill="currentColor" /><rect x="14" y="5" width="4" height="14" fill="currentColor" /></svg>);
const Play = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>);

const UI = {
  en: { slide: 'slide down', ach: 'See achievements', achTitle: 'Achievements', close: 'Close', copy: 'Tap to copy', copied: 'Copied', regionals: 'Regionals', graph: 'graph', full: 'full site', lang: 'ES', langLabel: 'Ver en español', pfp: 'fer' },
  es: { slide: 'desliza', ach: 'Ver logros', achTitle: 'Logros', close: 'Cerrar', copy: 'Toca para copiar', copied: 'Copiado', regionals: 'Regionales', graph: 'grafo', full: 'sitio completo', lang: 'EN', langLabel: 'View in English', pfp: 'fer' },
};

export default function Profile() {
  const [lang, setLang] = useState('en'); // always opens in English; the toggle only lasts for the visit
  const [copied, setCopied] = useState(false);
  const dlg = useRef(null);
  const audio = useRef(null);
  const canvas = useRef(null);
  const ac = useRef(null);
  const playing = useRef(false);
  const startT = useRef(null);
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);
  const [dy, setDy] = useState(0);
  const [drag, setDrag] = useState(false);
  const y0 = useRef(null);
  const moved = useRef(0);
  const reveal = () => {
    setDrag(false); setOpen(true);
    const a = audio.current; if (a && !mutedRef.current) a.play().catch(() => {});
  };
  const onDown = e => { y0.current = e.clientY; moved.current = 0; setDrag(true); try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} };
  const onMove = e => { if (y0.current != null) { const d = e.clientY - y0.current; moved.current = Math.max(moved.current, Math.abs(d)); setDy(Math.max(0, d)); } };
  const onUp = () => {
    const d = dy; y0.current = null;
    if (d > 70) reveal(); else { setDy(0); setDrag(false); }
  };
  const [muted, setMuted] = useState(() => { try { return localStorage.getItem('bg') === 'off'; } catch { return false; } });
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const timer = useRef(0);
  const t = T[lang]; const ui = UI[lang];

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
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

  // cava-style spectrum: bars rise from the bottom edge, tall enough to reach the top of the screen
  useEffect(() => {
    const a = audio.current, cv = canvas.current; if (!a || !cv) return;
    const ctx = cv.getContext('2d');
    let raf = 0, analyser = null, data = null;
    const setup = () => {
      if (ac.current) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        const c = new AC(); const src = c.createMediaElementSource(a);
        analyser = c.createAnalyser(); analyser.fftSize = 512; analyser.smoothingTimeConstant = 0.82;
        src.connect(analyser); analyser.connect(c.destination);
        data = new Uint8Array(analyser.frequencyBinCount); ac.current = c;
      } catch {}
    };
    const onPlay = () => { setup(); ac.current?.resume?.(); if (!playing.current) startT.current = performance.now(); playing.current = true; };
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

    const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789:.=*+-<>|';
    const rnd = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
    const vals = []; let grid = [], cols = 0, rows = 0, cw = 14, ch = 16;
    const layout = () => {
      cw = W < 600 ? 13 : 15; ch = cw + 3;
      cols = Math.ceil(W / cw); rows = Math.ceil(H / ch);
      grid = Array.from({ length: cols }, () => Array.from({ length: rows }, rnd));
    };
    layout(); window.addEventListener('resize', layout);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // matrix-style spectrum: columns of glyphs rise from the bottom to their band's level.
    // Heights are float (the head glides between rows), smoothing is time-based, and each frame
    // only partly erases the last one, which leaves the motion-blur trail.
    let last = 0, ramp0 = -1e9;
    const draw = t => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016); last = t;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = `rgba(0,0,0,${1 - Math.pow(0.0009, dt)})`; // ~ fades to 0.1% in 1s
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      ctx.font = `${cw}px "IBM Plex Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (analyser && playing.current) analyser.getByteFrequencyData(data);
      const usable = data ? Math.floor(data.length * 0.62) : 0;
      const live = !!(data && playing.current);
      if (startT.current != null) { vals.fill(0); ramp0 = t; startT.current = null; }
      const ramp = Math.min(1, Math.max(0, (t - ramp0) / 2200)); const ease = ramp * ramp * (3 - 2 * ramp);
      const atk = 1 - Math.pow(0.0005, dt), rel = 1 - Math.pow(0.12, dt);
      for (let i = 0; i < cols; i++) {
        let target = 0.025;
        if (live) {
          const lo = Math.floor(Math.pow(i / cols, 1.7) * usable), hi = Math.max(lo + 1, Math.floor(Math.pow((i + 1) / cols, 1.7) * usable));
          let m = 0; for (let k = lo; k < hi; k++) m = Math.max(m, data[k]);
          target = Math.pow(m / 255, 1.7) * (0.85 + (i / cols) * 0.5) * ease;
        } else if (!reduce) {
          target = 0.03 + 0.02 * (1 + Math.sin(t / 1100 + i * 0.4));
        }
        const prev = vals[i] || 0;
        vals[i] = prev + (target - prev) * (target > prev ? atk : rel);
        const lvl = Math.max(1.2, vals[i] * rows * 0.8);
        const full = Math.floor(lvl), frac = lvl - full;
        const x = i * cw + cw / 2;
        for (let r = 0; r < full; r++) {
          if (Math.random() < (live ? 0.6 : 0.15) * dt) grid[i][r] = rnd();
          const y = H - r * ch - ch / 2;
          const a = 0.34 * (1 - r / (rows * 0.85)) + 0.05;
          ctx.fillStyle = `rgba(210,210,210,${Math.max(0.04, a)})`;
          ctx.fillText(grid[i][r], x, y);
        }
        // head glyph sits at the exact (fractional) level so it glides instead of stepping
        const hy = H - lvl * ch + ch / 2;
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fillText(grid[i][Math.min(full, rows - 1)], x, hy);
      }
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('resize', layout); a.removeEventListener('play', onPlay); a.removeEventListener('pause', onPause); };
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
      {!gone && (
        <div
          className={'pf-gate' + (open ? ' is-open' : '') + (drag ? ' is-drag' : '')}
          style={open ? undefined : { transform: `translateY(${dy}px)` }}
          role="button" tabIndex={0} aria-label={ui.slide}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          onWheel={() => !open && reveal()}
          onKeyDown={e => { if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } }}
          onClick={e => { if (e.detail > 0 && moved.current < 6 && !open) reveal(); }}
          onTransitionEnd={() => { if (open) setGone(true); }}
        >
          <span className="pf-gate-txt">{ui.slide}</span>
          <svg className="pf-gate-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
        </div>
      )}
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
