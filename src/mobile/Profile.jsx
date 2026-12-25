import { useEffect, useRef, useState } from 'react';
import { SiRoblox, SiDiscord, SiTelegram, SiInstagram } from 'react-icons/si';
import { T, LOG } from '../content';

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
      <button type="button" className="pf-lang" onClick={() => setLang(l => (l === 'en' ? 'es' : 'en'))} aria-label={ui.langLabel} title={ui.langLabel}>{ui.lang}</button>

      <header className="pf-head">
        <img className="pf-pfp" src="/pfp.webp" alt={ui.pfp} width="512" height="512" />
        <h1>fer</h1>
        <p>utmpx</p>
      </header>

      <ul className="pf-links">
        <li>
          <a className="pf-row" href="https://www.roblox.com/user.aspx?username=Darkheart9831" target="_blank" rel="noreferrer">
            <SiRoblox aria-hidden="true" />
            <span className="pf-txt"><small>Roblox</small><b>utmpx</b><em>@Darkheart9831</em></span>
            <span className="pf-go" aria-hidden="true">↗</span>
          </a>
        </li>
        <li>
          <button type="button" className="pf-row" onClick={copyDiscord}>
            <SiDiscord aria-hidden="true" />
            <span className="pf-txt"><small>Discord</small><b>utmpx</b></span>
            <span className="pf-go pf-copy" aria-live="polite">{copied ? ui.copied : ui.copy}</span>
          </button>
        </li>
        <li>
          <a className="pf-row" href="https://t.me/utmpx" target="_blank" rel="noreferrer">
            <SiTelegram aria-hidden="true" />
            <span className="pf-txt"><small>Telegram</small><b>t.me/utmpx</b></span>
            <span className="pf-go" aria-hidden="true">↗</span>
          </a>
        </li>
        <li>
          <a className="pf-row" href="https://instagram.com/utmpx" target="_blank" rel="noreferrer">
            <SiInstagram aria-hidden="true" />
            <span className="pf-txt"><small>Instagram</small><b>@utmpx</b></span>
            <span className="pf-go" aria-hidden="true">↗</span>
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
