// Builds the graph (nodes + links) from the same content the main page uses,
// and the text shown in the detail panel for each node.
import { T, ALL, LINKS } from '../content';

const slug = s => s.toLowerCase().replace(/\+/g, 'p').replace(/#/g, 'sharp').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const CAT_IDS = ['languages', 'web', 'systems', 'toolchain', 'hardware', 'ai', 'projects'];

const NV_TAGS = ['Runs locally', 'Local AI models', 'Obsidian', 'TUI + CLI', 'Web GUI', 'Python 3.11+', 'Linux · macOS · Windows', 'MIT'];
const INAP_TAGS = ['C++20', 'ESP-IDF', 'CMake', '802.11', 'ESP32 · S3 · C3 · C6'];

// short, neutral descriptions for the tool / system nodes (the rest show their connections)
const DESC = {
  'linux-from-scratch': { en: 'A guided way to build a complete Linux system by hand from source code. I built my own.', es: 'Una forma guiada de construir un sistema Linux completo a mano desde el código fuente. Armé el mío.' },
  'arch-linux': { en: 'Minimal, rolling-release Linux distribution. FireArch is built on top of it.', es: 'Distribución Linux mínima y de actualización continua. FireArch está construida sobre ella.' },
  slackware: { en: 'One of the oldest Linux distributions, known for staying close to plain Unix.', es: 'Una de las distribuciones Linux más antiguas, conocida por mantenerse cerca del Unix puro.' },
  gentoo: { en: 'Source-based Linux distribution where packages are compiled to fit your machine.', es: 'Distribución Linux basada en código fuente, donde los paquetes se compilan a la medida de tu máquina.' },
  nixos: { en: 'A Linux distribution configured declaratively with Nix.', es: 'Una distribución Linux que se configura de forma declarativa con Nix.' },
  nix: { en: 'The purely functional package manager behind NixOS.', es: 'El gestor de paquetes puramente funcional detrás de NixOS.' },
  gcc: { en: 'GNU Compiler Collection, the compiler at the heart of the LFS toolchain.', es: 'GNU Compiler Collection, el compilador en el centro de la toolchain de LFS.' },
  binutils: { en: 'Assembler, linker and other tools for building binaries. Part of the LFS cross-toolchain.', es: 'Ensamblador, linker y otras herramientas para construir binarios. Parte de la cross-toolchain de LFS.' },
  glibc: { en: 'The GNU C library that most Linux programs rely on. Part of the LFS cross-toolchain.', es: 'La biblioteca C de GNU de la que dependen la mayoría de los programas de Linux. Parte de la cross-toolchain de LFS.' },
  'gnu-make': { en: 'Build automation tool that drives compilation from Makefiles.', es: 'Herramienta de automatización que dirige la compilación a partir de Makefiles.' },
  cmake: { en: 'Cross-platform build system generator. inapparency uses it.', es: 'Generador de sistemas de compilación multiplataforma. inapparency lo usa.' },
  grub: { en: 'The bootloader that starts the system and loads the kernel.', es: 'El bootloader que inicia el sistema y carga el kernel.' },
  assembly: { en: 'Low-level programming that maps almost one-to-one to machine instructions.', es: 'Programación de bajo nivel que se corresponde casi uno a uno con instrucciones de máquina.' },
  obsidian: { en: 'Markdown notes app built around linked notes and a graph view. nyrasview connects to it, and this page borrows the idea.', es: 'App de notas en Markdown basada en notas enlazadas y una vista de grafo. nyrasview se conecta con ella y esta página toma la idea.' },
  ollama: { en: 'Runs AI models locally on your own hardware. nyrasview works with it.', es: 'Corre modelos de IA localmente en tu propio hardware. nyrasview funciona con él.' },
  'lm-studio': { en: 'Runs AI models locally on your own hardware. nyrasview works with it.', es: 'Corre modelos de IA localmente en tu propio hardware. nyrasview funciona con él.' },
  'esp-idf': { en: "Espressif's official framework for ESP32 firmware. inapparency is built on it.", es: 'El framework oficial de Espressif para firmware de ESP32. inapparency está construido sobre él.' },
  '802-11': { en: 'The Wi-Fi standard. inapparency analyzes its management traffic.', es: 'El estándar de Wi-Fi. inapparency analiza su tráfico de gestión.' },
  opencv: { en: 'Computer vision library. The BALBOITA robot uses it for its vision model.', es: 'Biblioteca de visión por computador. El robot de BALBOITA la usa en su modelo de visión.' },
  'tensorflow-lite': { en: 'Lightweight runtime for machine-learning models on small devices. BALBOITA uses it for vision.', es: 'Runtime ligero de modelos de aprendizaje automático para dispositivos pequeños. BALBOITA lo usa para visión.' },
  'raspberry-pi': { en: 'Small single-board computer. The BALBOITA robot code runs on a Raspberry Pi 5.', es: 'Computadora pequeña de una sola placa. El código del robot de BALBOITA corre en una Raspberry Pi 5.' },
  esp32: { en: 'Low-power Wi-Fi and Bluetooth microcontrollers. inapparency runs on them.', es: 'Microcontroladores de bajo consumo con Wi-Fi y Bluetooth. inapparency corre en ellos.' },
  'react-bits': { en: 'Animated React component library, used throughout this site.', es: 'Biblioteca de componentes animados de React, usada en todo este sitio.' },
};

const SITE = {
  en: { k: 'Portfolio', lede: 'This site.', body: 'React and Vite, with React Bits components, deployed on Vercel. The UI, the copy and the code are mine, and so is this graph view.' },
  es: { k: 'Portafolio', lede: 'Este sitio.', body: 'React y Vite, con componentes de React Bits, desplegado en Vercel. La UI, los textos y el código son míos, y esta vista de grafo también.' },
};
const RECORD = { en: 'Record', es: 'Logros' };
const NOW = { en: 'Now', es: 'Ahora' };
const CONTACT = { en: 'Contact', es: 'Contacto' };

export function buildGraph() {
  const nodes = [];
  const byId = {};
  const add = n => { nodes.push(n); byId[n.id] = n; return n; };

  add({ id: 'me', type: 'me', cat: 'me', label: { en: 'fer', es: 'fer' } });
  ALL.en.forEach((g, gi) => add({ id: CAT_IDS[gi], type: 'cat', cat: CAT_IDS[gi], label: { en: g.name, es: ALL.es[gi].name } }));
  add({ id: 'record', type: 'cat', cat: 'record', label: RECORD });
  add({ id: 'now', type: 'cat', cat: 'now', label: NOW });
  add({ id: 'contact', type: 'cat', cat: 'contact', label: CONTACT });

  ALL.en.forEach((g, gi) => {
    const cid = CAT_IDS[gi];
    if (cid === 'projects') return;
    g.items.forEach((it, ii) => {
      if (/^FireArch/.test(it)) return; // FireArch is a project node
      add({ id: slug(it), type: 'item', cat: cid, label: { en: it, es: ALL.es[gi].items[ii] } });
    });
  });

  const proj = (id, label) => add({ id, type: 'project', cat: 'projects', label: { en: label, es: label } });
  proj('balboita', 'BALBOITA'); proj('inapparency', 'inapparency'); proj('nyrasview', 'nyrasview');
  proj('mesaflow', 'MesaFlow'); proj('firearch', 'FireArch'); proj('lfs', 'LFS build'); proj('site', 'nyras.dev');

  add({ id: 'wro-eu', type: 'win', cat: 'record', label: { en: `${T.en.r1} · WRO Europe`, es: `${T.es.r1} · WRO Europa` } });
  add({ id: 'wro-pa', type: 'win', cat: 'record', label: { en: `${T.en.r2} · WRO Panamá`, es: `${T.es.r2} · WRO Panamá` } });

  const leaf = (id, cat, en, es = en) => add({ id, type: 'item', cat, label: { en, es } });
  leaf('now-nyrasview', 'now', 'nyrasview'); leaf('now-firearch', 'now', 'FireArch');
  leaf('c-email', 'contact', LINKS.email); leaf('c-instagram', 'contact', '@utmpx'); leaf('c-github', 'contact', 'GitHub · nyrasdev');

  const links = [];
  const link = (a, b, kind = 'tree') => {
    if (!byId[a] || !byId[b]) { console.warn('graph: missing node', a, b); return; }
    links.push({ source: byId[a], target: byId[b], kind });
  };
  [...CAT_IDS, 'record', 'now', 'contact'].forEach(c => link('me', c));
  nodes.forEach(n => { if (n.type === 'item' || n.type === 'project' || n.type === 'win') link(n.cat, n.id); });

  const rel = (a, bs) => bs.forEach(b => link(a, b, 'rel'));
  rel('balboita', ['python', 'opencv', 'tensorflow-lite', 'raspberry-pi', 'ui-ux-design', 'wro-eu', 'wro-pa']);
  rel('inapparency', ['cpp20', 'esp-idf', 'cmake', 'esp32', '802-11']);
  rel('nyrasview', ['python', 'obsidian', 'ollama', 'lm-studio', 'claude-code', 'codex', 'gemini-cli', 'linux']);
  rel('firearch', ['arch-linux', 'linux']);
  rel('lfs', ['linux-from-scratch', 'gcc', 'binutils', 'glibc', 'gnu-make', 'grub', 'assembly', 'linux']);
  rel('site', ['react', 'vite', 'react-bits', 'vercel', 'github', 'ui-ux-design']);
  rel('now-nyrasview', ['nyrasview']); rel('now-firearch', ['firearch']);
  rel('nix', ['nixos']); rel('gnu', ['linux']); rel('linux', ['unix']); rel('bash', ['shell']); rel('html', ['css']);

  // start collapsed: only fer and the groups are visible; tapping a group opens it
  nodes.forEach(n => { n.hide = n.type === 'item' || n.type === 'project' || n.type === 'win'; });

  const adj = {};
  nodes.forEach(n => { adj[n.id] = new Set(); });
  links.forEach(l => { adj[l.source.id].add(l.target.id); adj[l.target.id].add(l.source.id); });
  nodes.forEach(n => {
    n.deg = adj[n.id].size;
    n.r = n.type === 'me' ? 20 : n.type === 'cat' ? 12 : n.type === 'project' ? 11 : n.type === 'win' ? 8 : 4 + Math.min(n.deg, 6) * 0.7;
  });
  return { nodes, links, byId, adj };
}

// Text for the detail panel.
export function getDetail(node, lang, graph) {
  const t = T[lang];
  const label = node.label[lang];
  const d = { title: label, kicker: '', lede: '', paras: [], parts: [], tags: [], link: null, image: null };
  const catLabel = id => graph.byId[id].label[lang];

  switch (node.id) {
    case 'me':
      return { ...d, kicker: ME_KICKER[lang], title: 'fer', lede: t.role, paras: [lang === 'en' ? 'Everything below is connected to something else I build or use. Click a node to open it.' : 'Todo lo de abajo está conectado con algo que construyo o uso. Haz clic en un nodo para abrirlo.'], link: { href: LINKS.github, label: 'github.com/nyrasdev ↗' } };
    case 'balboita':
      return { ...d, kicker: t.balK, lede: t.balLede, parts: t.balParts, paras: [t.balTeam], link: { href: LINKS.balboita, label: t.balLink }, image: '/balboita.webp' };
    case 'inapparency':
      return { ...d, kicker: t.inK, lede: `${t.inLede} ${t.inTag}`, paras: [t.inBody], tags: INAP_TAGS, link: { href: LINKS.inapparency, label: t.inLink }, image: '/inapparency-oled.png' };
    case 'nyrasview':
      return { ...d, kicker: t.nvK, lede: t.nvLede, paras: [t.nvBody, t.nvWorks], tags: NV_TAGS, link: { href: LINKS.nyrasview, label: t.nvLink }, image: '/nyrasview-poster.jpg' };
    case 'mesaflow':
      return { ...d, kicker: t.mesaK, paras: [t.mesaT] };
    case 'firearch':
      return { ...d, kicker: t.faK, paras: [t.faT] };
    case 'lfs':
      return { ...d, kicker: t.lfsK, paras: [t.lfsT] };
    case 'site':
      return { ...d, kicker: SITE[lang].k, lede: SITE[lang].lede, paras: [SITE[lang].body], link: { href: '/?site', label: 'nyras.dev ↗' } };
    case 'wro-eu':
      return { ...d, kicker: `${t.p1w} · ${t.p1d}`, title: `${t.r1} · ${t.p1}` };
    case 'wro-pa':
      return { ...d, kicker: t.p2d, title: `${t.r2} · ${t.p2}` };
    case 'c-email':
      return { ...d, kicker: CONTACT[lang], title: 'Email', paras: [lang === 'en' ? 'The best way to reach me.' : 'La mejor forma de escribirme.'], link: { href: `mailto:${LINKS.email}`, label: LINKS.email } };
    case 'c-instagram':
      return { ...d, kicker: CONTACT[lang], title: 'Instagram', paras: [lang === 'en' ? 'Or send me a DM.' : 'O escríbeme por mensaje directo.'], link: { href: LINKS.instagram, label: 'instagram.com/utmpx ↗' } };
    case 'c-github':
      return { ...d, kicker: CONTACT[lang], title: 'GitHub', paras: [lang === 'en' ? 'My code and open-source projects.' : 'Mi código y proyectos de código abierto.'], link: { href: LINKS.github, label: 'github.com/nyrasdev ↗' } };
    case 'now-nyrasview':
      return { ...d, kicker: NOW[lang], title: 'nyrasview', lede: lang === 'en' ? 'Working on it right now.' : 'Trabajando en esto ahora mismo.', paras: [t.nvLede] };
    case 'now-firearch':
      return { ...d, kicker: NOW[lang], title: 'FireArch', lede: lang === 'en' ? 'Working on it right now.' : 'Trabajando en esto ahora mismo.', paras: [t.faT] };
    default: {
      const desc = DESC[node.id];
      return { ...d, kicker: node.type === 'cat' ? GROUP[lang] : catLabel(node.cat), paras: desc ? [desc[lang]] : [] };
    }
  }
}

const GROUP = { en: 'Group', es: 'Grupo' };
const ME_KICKER = { en: 'Graph view', es: 'Vista de grafo' };
export const CAT_LIST = [...CAT_IDS, 'record', 'now', 'contact'];
