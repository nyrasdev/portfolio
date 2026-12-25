// Shared copy and links (used by the main page and the graph view).
export const ME = { handle: 'fer', age: 16, place: 'Panamá' };

export const LINKS = {
  instagram: 'https://instagram.com/utmpx',
  github: 'https://github.com/nyrasdev',
  inapparency: 'https://github.com/nyrasdev/inapparency',
  nyrasview: 'https://github.com/nyrasdev/nyrasview',
  balboita: 'https://balboita.vercel.app',
  email: 'fer@nyras.dev',
};


export const ALL = {
  en: [
    { name: 'Languages', items: ['Python', 'JavaScript', 'C', 'C++20', 'C#', 'Assembly', 'Shell', 'Bash', 'HTML', 'CSS', 'SQL / SQLite'] },
    { name: 'Web & UI/UX', items: ['React', 'Vite', 'React Bits', 'UI/UX design'] },
    { name: 'Unix & operating systems', items: ['Linux', 'GNU', 'Unix', 'NixOS', 'Nix', 'Docker', 'Slackware', 'Gentoo', 'Arch Linux', 'Linux From Scratch', 'FireArch (in progress)'] },
    { name: 'Toolchain & build', items: ['GCC', 'Binutils', 'Glibc', 'GNU Make', 'CMake', 'GRUB', 'ESP-IDF'] },
    { name: 'Hardware & vision', items: ['ESP32', 'Raspberry Pi', 'Arduino', 'OpenCV', 'TensorFlow Lite', '802.11'] },
    { name: 'AI & workflow', items: ['Claude Code', 'Codex', 'Gemini CLI', 'Ollama', 'LM Studio', 'Obsidian', 'GitHub', 'Vercel', 'VS Code'] },
    { name: 'Projects', items: ['BALBOITA', 'inapparency', 'nyrasview', 'MesaFlow', 'FireArch', 'LFS build'] },
  ],
  es: [
    { name: 'Lenguajes', items: ['Python', 'JavaScript', 'C', 'C++20', 'C#', 'Assembly', 'Shell', 'Bash', 'HTML', 'CSS', 'SQL / SQLite'] },
    { name: 'Web y UI/UX', items: ['React', 'Vite', 'React Bits', 'Diseño UI/UX'] },
    { name: 'Unix y sistemas operativos', items: ['Linux', 'GNU', 'Unix', 'NixOS', 'Nix', 'Docker', 'Slackware', 'Gentoo', 'Arch Linux', 'Linux From Scratch', 'FireArch (en desarrollo)'] },
    { name: 'Toolchain y compilación', items: ['GCC', 'Binutils', 'Glibc', 'GNU Make', 'CMake', 'GRUB', 'ESP-IDF'] },
    { name: 'Hardware y visión', items: ['ESP32', 'Raspberry Pi', 'Arduino', 'OpenCV', 'TensorFlow Lite', '802.11'] },
    { name: 'IA y flujo de trabajo', items: ['Claude Code', 'Codex', 'Gemini CLI', 'Ollama', 'LM Studio', 'Obsidian', 'GitHub', 'Vercel', 'VS Code'] },
    { name: 'Proyectos', items: ['BALBOITA', 'inapparency', 'nyrasview', 'MesaFlow', 'FireArch', 'LFS build'] },
  ],
};


export const T = {
  en: {
    role: 'Software & UI/UX engineer', age: 'age', roleL: 'role', host: 'host', best: 'best', bestV: '3rd · WRO Europe',
    balK: 'WRO · 3rd in Europe, 2nd in Panamá', balLede: 'A robot that reads coins and bills and tells the story behind each one. My part was the software.',
    balParts: [
      ['UI / UX', 'Designed the whole interface people see and use.'],
      ['Website', 'Built it end to end, frontend and backend.'],
      ['Robot code', 'Python on a Raspberry Pi 5: the vision model with OpenCV and TensorFlow Lite, plus the sensors.'],
    ],
    balTeam: 'Built with my team, Los Tres Mosqueteros.', balLink: 'balboita.vercel.app ↗',
    nvK: 'Open source · v2.0.0', nvLede: 'A control center for AI-driven development, running completely on your own machine.',
    nvBody: 'See what every agent is doing right now, down to the file it is editing, plus its CPU, tokens, cost and plan limits. Prompt several agents at once and compare their answers, let one fix a failing check, or hand the work to another when a limit hits.',
    nvWorks: 'Works with Claude Code, Codex, Gemini CLI, Cursor and more, plus local models through Ollama and LM Studio. It connects to Obsidian for notes, and you don\'t need a browser: there\'s a terminal UI and a command line, so most of the work happens right in your terminal.',
    nvLink: 'github.com/nyrasdev/nyrasview ↗', nvVideo: 'nyrasview demo: the overview, watching an agent edit a site, and two agents answering the same prompt',
    inK: 'Open source · v0.1.0', inTag: 'make the inapparent apparent.',
    inLede: 'A headless wireless security monitor for ESP32 boards.',
    inBody: "It listens to 802.11 management traffic, runs it through its own parser and detection rules, and tells you when something looks off and why: deauth floods, evil twins, auth floods and full attack chains. Passive by design, it never transmits. The whole detector fits in about 28 KB.",
    inLink: 'github.com/nyrasdev/inapparency ↗', inHint: 'live OLED, fresh critical alert',
    faK: 'Operating system · In progress', faT: 'My own Linux distro based on Arch, built with cybersecurity as the priority. The name is fire + Arch, from firewall and Arch Linux.',
    lfsK: 'Operating system · Built from source', lfsT: 'An operating system I built by hand with Linux From Scratch: a cross-toolchain (GCC, Binutils, Glibc), then the whole system compiled and configured from source, kernel and GRUB included. That is the low-level side of what I do, down to Assembly.',
    mesaK: 'B2B SaaS · Beta', mesaT: 'Order tracking for micro restaurants and small shops, built to make their accounting faster and easier. In beta, currently being tested by a micro restaurant.',
    p1: 'WRO Open Championship Europe', p1w: 'Zagreb, Croatia', p1d: 'Oct 2026', p2: 'WRO Panamá National', p2d: '2026', r1: '3rd', r2: '2nd',
    stackP: 'Languages, hardware, the Unix side (GNU, NixOS, Nix, Docker, Slackware, Gentoo, LFS), Assembly and the tools I ship with.',
    allBtn: 'See everything I work with', allTitle: 'Everything I work with', allClose: 'Close',
    dm: 'or DM', onIg: 'on Instagram.', contact: 'Contact', lang: 'ES', langLabel: 'Ver en español',
  },
  es: {
    role: 'Ingeniero de software y UI/UX', age: 'edad', roleL: 'rol', host: 'desde', best: 'mejor', bestV: '3.º · WRO Europa',
    balK: 'WRO · 3.º en Europa, 2.º en Panamá', balLede: 'Un robot que lee monedas y billetes y cuenta la historia detrás de cada uno. Mi parte fue el software.',
    balParts: [
      ['UI / UX', 'Diseñé toda la interfaz que la gente ve y usa.'],
      ['Web', 'La hice de principio a fin, frontend y backend.'],
      ['Código del robot', 'Python en una Raspberry Pi 5: el modelo de visión con OpenCV y TensorFlow Lite, y los sensores.'],
    ],
    balTeam: 'Hecho con mi equipo, Los Tres Mosqueteros.', balLink: 'balboita.vercel.app ↗',
    nvK: 'Código abierto · v2.0.0', nvLede: 'Un centro de control para el desarrollo con IA, que corre completamente en tu propia máquina.',
    nvBody: 'Ves qué está haciendo cada agente en este momento, hasta el archivo que edita, además de su CPU, tokens, costo y límites del plan. Le escribes a varios agentes a la vez y comparas sus respuestas, dejas que uno arregle un check que falla, o pasas el trabajo a otro cuando llega a un límite.',
    nvWorks: 'Funciona con Claude Code, Codex, Gemini CLI, Cursor y más, y con modelos locales vía Ollama y LM Studio. Se conecta con Obsidian para las notas, y no necesitas navegador: tiene interfaz de terminal y línea de comandos, así que casi todo el trabajo se hace desde la terminal.',
    nvLink: 'github.com/nyrasdev/nyrasview ↗', nvVideo: 'Demo de nyrasview: el resumen, un agente editando una web y dos agentes respondiendo el mismo prompt',
    inK: 'Código abierto · v0.1.0', inTag: 'make the inapparent apparent.',
    inLede: 'Un monitor de seguridad inalámbrica headless para placas ESP32.',
    inBody: 'Escucha el tráfico de gestión 802.11, lo pasa por su propio parser y reglas de detección, y te avisa cuando algo no cuadra y por qué: inundaciones de deauth, evil twins, auth floods y cadenas de ataque completas. Es pasivo por diseño: nunca transmite. Todo el detector cabe en unos 28 KB.',
    inLink: 'github.com/nyrasdev/inapparency ↗', inHint: 'OLED en vivo, alerta crítica',
    faK: 'Sistema operativo · En desarrollo', faT: 'Mi propia distro de Linux basada en Arch, hecha con la ciberseguridad como prioridad. El nombre es fire + Arch, de firewall y Arch Linux.',
    lfsK: 'Sistema operativo · Desde el código fuente', lfsT: 'Un sistema operativo que armé a mano con Linux From Scratch: una cross-toolchain (GCC, Binutils, Glibc) y luego todo el sistema compilado y configurado desde el código fuente, con kernel y GRUB incluidos. Es el lado de bajo nivel de lo que hago, hasta Assembly.',
    mesaK: 'SaaS B2B · Beta', mesaT: 'Control de pedidos para micro restaurantes y pequeñas tiendas, hecho para que su contabilidad sea más rápida y fácil. En beta, ahora mismo en pruebas con un micro restaurante.',
    p1: 'WRO Open Championship Europe', p1w: 'Zagreb, Croacia', p1d: 'oct 2026', p2: 'WRO Nacional Panamá', p2d: '2026', r1: '3.º', r2: '2.º',
    stackP: 'Lenguajes, hardware, el lado Unix (GNU, NixOS, Nix, Docker, Slackware, Gentoo, LFS), Assembly y las herramientas con las que trabajo.',
    allBtn: 'Ver todo con lo que trabajo', allTitle: 'Todo con lo que trabajo', allClose: 'Cerrar',
    dm: 'o escríbeme por', onIg: 'en Instagram.', contact: 'Contacto', lang: 'EN', langLabel: 'View in English',
  },
};

export const LOG = [
  { event: 'WRO Regional #2', result: '89.17 / 200' },
  { event: 'WRO Regional #1', result: '104.17 / 200' },
];
