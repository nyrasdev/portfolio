import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { forceSimulation, forceLink, forceManyBody, forceCenter, forceCollide, forceX, forceY } from 'd3-force';
import { buildGraph, getDetail, CAT_LIST } from './data';

const UI = {
  en: { back: '← main site', title: 'fer / graph', search: 'Search nodes', hint: 'Tap a group to open it · drag nodes · scroll to zoom', nodes: 'nodes', links: 'links', close: 'Close panel', linked: 'Linked projects', related: 'Connected to', filters: 'Open or close groups', openAll: 'Open all', closeAll: 'Close all', toggle: 'ES', toggleLabel: 'Ver en español', canvas: 'Interactive graph of fer\'s projects, languages, systems and tools. A full list of nodes follows for keyboard and screen reader users.' },
  es: { back: '← sitio principal', title: 'fer / grafo', search: 'Buscar nodos', hint: 'Toca un grupo para abrirlo · arrastra nodos · scroll para zoom', nodes: 'nodos', links: 'enlaces', close: 'Cerrar panel', linked: 'Proyectos enlazados', related: 'Conectado con', filters: 'Abrir o cerrar grupos', openAll: 'Abrir todo', closeAll: 'Cerrar todo', toggle: 'EN', toggleLabel: 'View in English', canvas: 'Grafo interactivo de los proyectos, lenguajes, sistemas y herramientas de fer. Más abajo hay una lista completa de nodos para teclado y lectores de pantalla.' },
};

const C = { bg: '#0a0a0a', fg: '#f2f2f2', mute: '#8c8c8c', line: '#6b6b6b', soft: '#d4d4d4' };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => window.matchMedia('(max-width: 760px)').matches;

export default function GraphView() {
  const graph = useMemo(buildGraph, []);
  const [lang, setLang] = useState(() => {
    try { const v = localStorage.getItem('lang'); if (v === 'es' || v === 'en') return v; } catch {}
    return 'en';
  });
  const [sel, setSel] = useState(null);
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(() => new Set());
  const prevExpanded = useRef(new Set());
  const ui = UI[lang];

  const canvasRef = useRef(null);
  const panelRef = useRef(null);
  // everything the draw loop reads lives in a ref so React renders never restart the simulation
  const live = useRef({ sel: null, hover: null, query: '', lang, cam: { x: 0, y: 0, k: 1 }, anim: null, size: { W: 0, H: 0, dpr: 1 }, sim: null, schedule: () => {}, flyTo: () => {}, fit: null, fitTimer: 0 });

  useEffect(() => { document.documentElement.lang = lang; try { localStorage.setItem('lang', lang); } catch {} live.current.lang = lang; live.current.schedule(); }, [lang]);
  useEffect(() => { live.current.query = query.trim().toLowerCase(); live.current.schedule(); }, [query]);
  useEffect(() => {
    const L = live.current; L.sel = sel; L.schedule();
    if (sel) { L.flyTo(sel); panelRef.current?.focus({ preventScroll: true }); }
  }, [sel]);
  useEffect(() => {
    const L = live.current;
    const added = [...expanded].filter(c => !prevExpanded.current.has(c));
    prevExpanded.current = expanded;
    graph.nodes.forEach(n => { n.hide = (n.type === 'item' || n.type === 'project' || n.type === 'win') && !expanded.has(n.cat); });
    // newly opened children appear out of their group node
    added.forEach(c => {
      const hub = graph.byId[c]; let i = 0;
      graph.nodes.filter(n => n.cat === c && n.type !== 'cat').forEach(n => {
        const a = (i++) * 2.399963 + Math.random(); n.x = hub.x + Math.cos(a) * 26; n.y = hub.y + Math.sin(a) * 26; n.vx = 0; n.vy = 0; n.s = 0.05;
      });
    });
    if (L.sel && graph.byId[L.sel].hide) setSel(null);
    if (L.sim) {
      L.sim.nodes(graph.nodes.filter(n => !n.hide));
      L.sim.force('link').links(graph.links.filter(l => !l.source.hide && !l.target.hide));
      L.sim.alpha(0.7).restart();
      if (reduced()) { L.sim.stop(); L.sim.tick(250); }
    }
    L.schedule();
    clearTimeout(L.fitTimer);
    if (L.sim) L.fitTimer = setTimeout(() => { if (!live.current.sel && live.current.fit) live.current.fit(); }, 1100);
    return () => clearTimeout(L.fitTimer);
  }, [expanded, graph]);

  const reveal = useCallback(cat => setExpanded(e => (e.has(cat) ? e : new Set(e).add(cat))), []);
  const select = useCallback(id => { const n = graph.byId[id]; if (n && n.type !== 'me') reveal(n.cat); setSel(id); }, [graph, reveal]);
  const toggleCat = id => setExpanded(e => { const n = new Set(e); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const openAll = () => setExpanded(new Set(CAT_LIST));
  const closeAll = () => { setExpanded(new Set()); setSel(s => (s && graph.byId[s].type !== 'item' && graph.byId[s].type !== 'project' && graph.byId[s].type !== 'win' ? s : null)); };
  // tapping a group opens / closes it
  const onNodeRef = useRef();
  onNodeRef.current = id => {
    const n = graph.byId[id];
    if (n.type === 'cat') { if (expanded.has(id)) { toggleCat(id); setSel(null); } else { toggleCat(id); setSel(id); } }
    else setSel(id);
  };
  // typing in the search opens the groups that contain matches
  useEffect(() => {
    const q = query.trim().toLowerCase(); if (q.length < 2) return;
    const cats = graph.nodes.filter(n => n.type !== 'me' && n.type !== 'cat' && n.label[lang].toLowerCase().includes(q)).map(n => n.cat);
    if (cats.length) setExpanded(e => (cats.every(c => e.has(c)) ? e : new Set([...e, ...cats])));
  }, [query, lang, graph]);

  // ---------- simulation, drawing and input ----------
  useEffect(() => {
    const L = live.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const nodes = graph.nodes;
    nodes.forEach((n, i) => { // start near the centre, spread by angle so it unfolds smoothly
      const a = i * 2.399963; const r = 20 + 6 * Math.sqrt(i) * 4;
      n.x = Math.cos(a) * r; n.y = Math.sin(a) * r;
    });
    const sim = forceSimulation(nodes.filter(n => !n.hide))
      .alphaDecay(0.025).velocityDecay(0.38)
      .force('link', forceLink(graph.links.filter(l => !l.source.hide && !l.target.hide)).distance(l => (l.kind === 'rel' ? 120 : l.source.type === 'me' ? 160 : 78)).strength(l => (l.kind === 'rel' ? 0.07 : 0.55)))
      .force('charge', forceManyBody().strength(n => (n.type === 'me' ? -800 : n.type === 'cat' ? -460 : n.type === 'project' ? -340 : -150)))
      .force('center', forceCenter(0, 0))
      .force('collide', forceCollide(n => n.r + (n.type === 'item' ? 15 : 12)))
      .force('x', forceX(0).strength(0.025)).force('y', forceY(0).strength(0.025))
      .force('hover', () => {
        const id = L.hover; if (!id || reduced()) return;
        const f = graph.byId[id]; if (!f || f.hide) return;
        for (const nid of graph.adj[id]) { const n = graph.byId[nid]; if (n.hide || n.fx != null) continue; n.vx += (f.x - n.x) * 0.012; n.vy += (f.y - n.y) * 0.012; }
      });
    L.sim = sim;

    let raf = 0;
    const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };
    L.schedule = schedule;
    sim.on('tick', schedule);
    if (reduced()) { sim.stop(); sim.tick(300); }

    const resize = () => {
      const r = canvas.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const first = L.size.W === 0;
      L.size = { W: r.width, H: r.height, dpr };
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      if (first) { const k = clamp(isMobile() ? r.width / 520 : Math.min(r.width, r.height) / 760, 0.6, 1.15); L.cam = { x: r.width / 2, y: r.height / 2 - (isMobile() ? 10 : 0), k }; }
      schedule();
    };
    const ro = new ResizeObserver(resize); ro.observe(canvas); resize();

    // area of the screen not covered by the detail panel
    const freeCentre = () => {
      const { W, H } = L.size;
      return isMobile() ? { x: W / 2, y: H * 0.25 } : { x: (W - 400) / 2, y: H / 2 };
    };
    L.flyTo = id => {
      const n = graph.byId[id]; if (!n) return;
      const c = freeCentre(); const k = clamp(Math.max(L.cam.k, 1.1), 0.3, 2);
      const to = { k, x: c.x - n.x * k, y: c.y - n.y * k };
      if (reduced()) { L.cam = to; schedule(); return; }
      L.anim = { from: { ...L.cam }, to, t0: performance.now(), dur: 520, id };
      schedule();
    };

    // frame everything that is currently visible (used after groups open or close)
    L.fit = () => {
      const vis = nodes.filter(n => !n.hide); if (!vis.length) return;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      vis.forEach(n => { x0 = Math.min(x0, n.x - n.r - 40); x1 = Math.max(x1, n.x + n.r + 40); y0 = Math.min(y0, n.y - n.r - 20); y1 = Math.max(y1, n.y + n.r + 30); });
      const { W, H } = L.size; const top = 110, bottom = 60;
      const k = clamp(Math.min(W / (x1 - x0), (H - top - bottom) / (y1 - y0)), 0.35, 1.15);
      const to = { k, x: W / 2 - ((x0 + x1) / 2) * k, y: top + (H - top - bottom) / 2 - ((y0 + y1) / 2) * k };
      if (reduced()) { L.cam = to; schedule(); return; }
      L.anim = { from: { ...L.cam }, to, t0: performance.now(), dur: 700, id: null }; schedule();
    };

    const neighbours = id => { const s = new Set(graph.adj[id]); s.add(id); return s; };

    function frame(now) {
      raf = 0;
      if (L.anim) {
        const a = L.anim; const p = clamp((now - a.t0) / a.dur, 0, 1); const e = 1 - Math.pow(1 - p, 3);
        // follow the node while the simulation is still moving it
        const n = a.id && graph.byId[a.id]; const c = freeCentre();
        const tx = n ? c.x - n.x * a.to.k : a.to.x, ty = n ? c.y - n.y * a.to.k : a.to.y;
        L.cam = { k: a.from.k + (a.to.k - a.from.k) * e, x: a.from.x + (tx - a.from.x) * e, y: a.from.y + (ty - a.from.y) * e };
        if (p >= 1) L.anim = null; else schedule();
      }
      if (stepScales()) schedule();
      draw();
    }

    // hovered node grows, its neighbours grow a little (eased every frame)
    function stepScales() {
      const fid = L.hover || L.sel; const nb = fid ? graph.adj[fid] : null; let moving = false;
      for (const n of nodes) {
        const target = !fid ? 1 : n.id === fid ? 1.75 : nb.has(n.id) ? 1.3 : 1;
        const cur = n.s ?? 1;
        if (reduced()) { n.s = target; continue; }
        const nx = cur + (target - cur) * 0.2;
        n.s = Math.abs(nx - target) < 0.004 ? target : nx;
        if (n.s !== target) moving = true;
      }
      return moving;
    }

    function draw() {
      const { W, H, dpr } = L.size; const { x, y, k } = L.cam;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);

      const focusId = L.hover || L.sel;
      const focusSet = focusId ? neighbours(focusId) : null;
      const q = L.query;
      const match = q ? new Set(nodes.filter(n => !n.hide && n.label[L.lang].toLowerCase().includes(q)).map(n => n.id)) : null;
      const lit = id => (match ? match.has(id) : focusSet ? focusSet.has(id) : true);

      ctx.lineCap = 'round';
      for (const l of graph.links) {
        if (l.source.hide || l.target.hide) continue;
        const hot = focusId && (l.source.id === focusId || l.target.id === focusId);
        const on = match ? match.has(l.source.id) && match.has(l.target.id) : focusId ? hot : true;
        ctx.globalAlpha = on ? (hot ? 0.95 : l.kind === 'rel' ? 0.38 : 0.3) : 0.05;
        ctx.strokeStyle = hot ? C.fg : C.line;
        ctx.lineWidth = (hot ? 1.6 : 1) / Math.sqrt(k);
        if (l.kind === 'rel') ctx.setLineDash([4 / k, 4 / k]); else ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(l.source.x, l.source.y); ctx.lineTo(l.target.x, l.target.y); ctx.stroke();
      }
      ctx.setLineDash([]);

      const labelFade = clamp((k - 0.5) / 0.45, 0, 1);
      const draws = [];
      for (const n of nodes) {
        if (n.hide) continue;
        const on = lit(n.id);
        const isFocus = n.id === focusId; const isSel = n.id === L.sel;
        ctx.globalAlpha = (on ? 1 : 0.12) * clamp((n.s ?? 1) * 1.4, 0, 1);
        const rr = n.r * (n.s ?? 1);
        ctx.beginPath(); ctx.arc(n.x, n.y, rr, 0, 6.2832);
        if (n.type === 'cat') { ctx.fillStyle = C.bg; ctx.fill(); ctx.strokeStyle = C.soft; ctx.lineWidth = 2; ctx.stroke(); }
        else {
          ctx.fillStyle = n.type === 'me' ? C.fg : n.type === 'project' ? '#e6e6e6' : n.type === 'win' ? '#a3a3a3' : isFocus || (focusSet && on) ? '#bdbdbd' : '#6f6f6f';
          if (isSel) { ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 18; }
          ctx.fill(); ctx.shadowBlur = 0;
        }
        if (isSel || isFocus) { ctx.beginPath(); ctx.arc(n.x, n.y, rr + 5, 0, 6.2832); ctx.strokeStyle = C.fg; ctx.lineWidth = 1.5; ctx.globalAlpha = on ? 0.9 : 0.12; ctx.stroke(); }
        const always = n.type !== 'item';
        const show = always || (focusSet && focusSet.has(n.id)) || (match && match.has(n.id)) || labelFade > 0;
        if (show && on) draws.push([n, always || (focusSet && focusSet.has(n.id)) || (match && match.has(n.id)) ? 1 : labelFade]);
      }
      // labels last so lines never cross them
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      draws.sort((p, q) => (p[0].type === 'item') - (q[0].type === 'item')); // important labels claim space first
      const taken = [];
      for (const [n, a] of draws) {
        const base = n.type === 'me' ? 16 : n.type === 'cat' ? 12.5 : n.type === 'project' ? 13.5 : 11;
        const fs = (base / clamp(k, 0.75, 1.5)) * (1 + ((n.s ?? 1) - 1) * 0.35);
        ctx.font = `${n.type === 'item' ? 400 : 500} ${fs}px 'IBM Plex Mono', ui-monospace, monospace`;
        const label = n.label[L.lang]; const ty = n.y + n.r * (n.s ?? 1) + 4 / Math.min(k, 1.2);
        const w = ctx.measureText(label).width; const pinned = n.id === focusId || (focusSet && focusSet.has(n.id)) || (match && match.has(n.id));
        const box = [n.x - w / 2 - 2, ty - 1, n.x + w / 2 + 2, ty + fs + 1];
        if (n.type === 'item' && !pinned && taken.some(t => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) continue;
        taken.push(box);
        ctx.globalAlpha = a;
        ctx.lineWidth = 3.5 / k; ctx.strokeStyle = C.bg; ctx.strokeText(label, n.x, ty);
        ctx.fillStyle = n.type === 'item' ? C.soft : C.fg; ctx.fillText(label, n.x, ty);
      }
      ctx.restore(); ctx.globalAlpha = 1;
    }

    // --- input ---
    const toWorld = (sx, sy) => ({ x: (sx - L.cam.x) / L.cam.k, y: (sy - L.cam.y) / L.cam.k });
    const hit = (sx, sy) => {
      const w = toWorld(sx, sy); let best = null; let bd = Infinity;
      for (const n of nodes) {
        if (n.hide) continue;
        const d = Math.hypot(n.x - w.x, n.y - w.y); const lim = n.r * (n.s ?? 1) + 26 / L.cam.k;
        if (d < lim && d < bd) { best = n; bd = d; }
      }
      return best;
    };
    const rel = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const ptrs = new Map(); let drag = null; let pan = null; let pinch = null; let moved = false; let start = null;

    const zoomAt = (sx, sy, f) => {
      const k = clamp(L.cam.k * f, 0.3, 3); const w = toWorld(sx, sy);
      L.cam = { k, x: sx - w.x * k, y: sy - w.y * k }; L.anim = null; schedule();
    };
    const onDown = e => {
      canvas.setPointerCapture(e.pointerId); const p = rel(e); ptrs.set(e.pointerId, p); moved = false; start = p; L.anim = null;
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; drag = null; pan = null; return; }
      const n = hit(p.x, p.y);
      if (n) { drag = n; const w = toWorld(p.x, p.y); n.fx = w.x; n.fy = w.y; } else pan = { x: p.x, y: p.y };
    };
    const onMove = e => {
      const p = rel(e);
      if (!ptrs.has(e.pointerId)) { // hover (mouse)
        let n = e.pointerType === 'mouse' ? hit(p.x, p.y) : null;
        const cur = L.hover && graph.byId[L.hover]; // stay on the current node a bit longer so it doesn't flicker
        if (cur && !cur.hide && (!n || n.id === cur.id || Math.hypot(cur.x - toWorld(p.x, p.y).x, cur.y - toWorld(p.x, p.y).y) < cur.r * (cur.s ?? 1) + 46 / L.cam.k) && e.pointerType === 'mouse') {
          const w = toWorld(p.x, p.y); if (Math.hypot(cur.x - w.x, cur.y - w.y) < cur.r * (cur.s ?? 1) + 46 / L.cam.k) n = cur;
        }
        const id = n ? n.id : null;
        canvas.style.cursor = n ? 'pointer' : 'grab';
        if (id !== L.hover) { L.hover = id; if (!reduced()) sim.alpha(Math.max(sim.alpha(), 0.18)).restart(); schedule(); }
        return;
      }
      const prev = ptrs.get(e.pointerId); ptrs.set(e.pointerId, p);
      if (start && Math.hypot(p.x - start.x, p.y - start.y) > 5) moved = true;
      if (pinch && ptrs.size === 2) {
        const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
        zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinch.d); pinch.d = d; moved = true; return;
      }
      if (drag) { const w = toWorld(p.x, p.y); drag.fx = w.x; drag.fy = w.y; if (moved) sim.alphaTarget(0.25).restart(); schedule(); }
      else if (pan) { L.cam = { ...L.cam, x: L.cam.x + p.x - prev.x, y: L.cam.y + p.y - prev.y }; schedule(); }
    };
    const onUp = e => {
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) pinch = null;
      if (ptrs.size > 0) return;
      if (drag) { const n = drag; n.fx = null; n.fy = null; sim.alphaTarget(0); if (!moved) onNodeRef.current(n.id); }
      else if (pan && !moved) setSel(null);
      drag = null; pan = null; start = null;
      if (e.pointerType !== 'mouse') { L.hover = null; schedule(); }
    };
    const onLeave = () => { if (L.hover) { L.hover = null; if (!reduced()) sim.alpha(Math.max(sim.alpha(), 0.12)).restart(); schedule(); } };
    const onWheel = e => { e.preventDefault(); const p = rel(e); zoomAt(p.x, p.y, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0014))); };
    canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('pointerleave', onLeave); canvas.addEventListener('wheel', onWheel, { passive: false });
    const onKey = e => { if (e.key === 'Escape') setSel(null); };
    window.addEventListener('keydown', onKey);
    document.fonts?.ready.then(schedule);
    schedule();
    return () => {
      cancelAnimationFrame(raf); sim.stop(); ro.disconnect(); window.removeEventListener('keydown', onKey);
      canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave); canvas.removeEventListener('wheel', onWheel);
    };
  }, [graph]);

  const node = sel ? graph.byId[sel] : null;
  const detail = node ? getDetail(node, lang, graph) : null;
  const nbrs = node ? [...graph.adj[node.id]].map(id => graph.byId[id]).sort((a, b) => a.label[lang].localeCompare(b.label[lang])) : [];
  const nbrProj = nbrs.filter(n => n.type === 'project' || n.type === 'win');
  const nbrRest = nbrs.filter(n => n.type !== 'project' && n.type !== 'win');
  const firstMatch = () => {
    const q = query.trim().toLowerCase(); if (!q) return;
    const ms = graph.nodes.filter(n => n.label[lang].toLowerCase().includes(q))
      .sort((a, b) => (b.label[lang].toLowerCase().startsWith(q) - a.label[lang].toLowerCase().startsWith(q)) || a.label[lang].length - b.label[lang].length);
    if (ms[0]) select(ms[0].id);
  };
  const isHid = n => (n.type === 'item' || n.type === 'project' || n.type === 'win') && !expanded.has(n.cat);
  const visible = graph.nodes.filter(n => !isHid(n)).length;

  return (
    <div className={`gv${node ? ' has-panel' : ''}`}>
      <header className="gv-bar">
        <a className="gv-back" href="/?site">{ui.back}</a>
        <span className="gv-title">{ui.title}</span>
        <input className="gv-search" type="search" value={query} placeholder={ui.search} aria-label={ui.search}
          onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') firstMatch(); }} />
        <button type="button" className="gv-lang" onClick={() => setLang(l => (l === 'en' ? 'es' : 'en'))} aria-label={ui.toggleLabel} title={ui.toggleLabel}>{ui.toggle}</button>
      </header>

      <div className="gv-legend" role="group" aria-label={ui.filters}>
        {CAT_LIST.map(id => (
          <button key={id} type="button" className={expanded.has(id) ? '' : 'off'} aria-pressed={expanded.has(id)} onClick={() => { toggleCat(id); if (expanded.has(id) && sel && graph.byId[sel].cat === id) setSel(null); }}>
            {graph.byId[id].label[lang]}
          </button>
        ))}
        <button type="button" className="all" onClick={openAll}>{ui.openAll}</button>
        <button type="button" className="all" onClick={closeAll}>{ui.closeAll}</button>
      </div>

      <canvas ref={canvasRef} className="gv-canvas" role="img" aria-label={ui.canvas} />
      <p className="gv-hint">{ui.hint}</p>
      <p className="gv-count">{visible} {ui.nodes} · {graph.links.filter(l => !isHid(l.source) && !isHid(l.target)).length} {ui.links}</p>

      <aside ref={panelRef} tabIndex={-1} className={`gv-panel${node ? ' open' : ''}`} aria-hidden={!node} aria-label={detail?.title}>
        {detail && (
          <div className="gv-panel-in" data-lenis-prevent>
            <div className="gv-panel-top">
              <span className="gv-kicker">{detail.kicker}</span>
              <button type="button" className="gv-x" onClick={() => setSel(null)} aria-label={ui.close}>✕</button>
            </div>
            <h1>{detail.title}</h1>
            {detail.image && <img className="gv-img" src={detail.image} alt="" loading="lazy" />}
            {detail.lede && <p className="gv-lede">{detail.lede}</p>}
            {detail.parts.length > 0 && (
              <ul className="gv-parts">{detail.parts.map(([n, d]) => <li key={n}><b>{n}</b><span>{d}</span></li>)}</ul>
            )}
            {detail.paras.map((p, i) => <p key={i} className="gv-p">{p}</p>)}
            {detail.tags.length > 0 && <ul className="gv-tags">{detail.tags.map(x => <li key={x}>{x}</li>)}</ul>}
            {detail.link && <a className="gv-link" href={detail.link.href} target={detail.link.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{detail.link.label}</a>}
            {nbrProj.length > 0 && node.type !== 'project' && (
              <><h2>{ui.linked}</h2><ul className="gv-chips">{nbrProj.map(n => <li key={n.id}><button type="button" onClick={() => select(n.id)}>{n.label[lang]}</button></li>)}</ul></>
            )}
            {(node.type === 'project' ? nbrs : nbrRest).length > 0 && (
              <><h2>{ui.related}</h2><ul className="gv-chips">{(node.type === 'project' ? nbrs : nbrRest).map(n => <li key={n.id}><button type="button" onClick={() => select(n.id)}>{n.label[lang]}</button></li>)}</ul></>
            )}
          </div>
        )}
      </aside>

      <nav className="gv-sr" aria-label="Nodes">
        <ul>{graph.nodes.map(n => <li key={n.id}><button type="button" onClick={() => select(n.id)}>{n.label[lang]}</button></li>)}</ul>
      </nav>
    </div>
  );
}
