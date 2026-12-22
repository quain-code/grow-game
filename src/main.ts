import "./style.css";

type Category = "water" | "flora" | "wildlife" | "home" | "craft" | "magic" | "people" | "clouds";
type GamePhase = "title" | "playing" | "ending";

const categories: { id: Category; label: string; icon: string }[] = [
  { id: "water", label: "Water", icon: "drop" },
  { id: "flora", label: "Flora", icon: "tree" },
  { id: "wildlife", label: "Wildlife", icon: "paw" },
  { id: "home", label: "Home", icon: "house" },
  { id: "craft", label: "Craft", icon: "hammer" },
  { id: "magic", label: "Magic", icon: "crystal" },
  { id: "people", label: "People", icon: "people" },
  { id: "clouds", label: "Clouds", icon: "cloud" },
];

const svgIcon = (icon: string) => {
  const common = `viewBox="0 0 32 32" shape-rendering="crispEdges"`;
  const icons: Record<string, string> = {
    drop: `<svg ${common}><path d="M16 3 7 17a9 9 0 0 0 18 0Z" fill="#4e9fe8" stroke="#29445d" stroke-width="2"/><path d="M11 17 15 10" stroke="#b9e5ff" stroke-width="2"/></svg>`,
    tree: `<svg ${common}><path d="M13 18h6v11h-6z" fill="#79513b" stroke="#3b302a" stroke-width="2"/><path d="M16 3 5 17h7l-5 6h18l-5-6h7Z" fill="#5c9b48" stroke="#294632" stroke-width="2"/></svg>`,
    paw: `<svg ${common}><g fill="#92745c" stroke="#493b31" stroke-width="2"><ellipse cx="16" cy="21" rx="8" ry="6"/><circle cx="7" cy="12" r="3.5"/><circle cx="13" cy="8" r="3.5"/><circle cx="20" cy="8" r="3.5"/><circle cx="26" cy="12" r="3.5"/></g></svg>`,
    house: `<svg ${common}><path d="M4 14 16 4 28 14v15H4Z" fill="#e6d3a6" stroke="#4b3a31" stroke-width="2"/><path d="M2 14 16 2 30 14" fill="#b85f4b" stroke="#4b3a31" stroke-width="2"/><path d="M13 19h6v10h-6z" fill="#76513d" stroke="#4b3a31" stroke-width="2"/></svg>`,
    hammer: `<svg ${common}><path d="m7 23 14-14 4 4-14 14z" fill="#9a704d" stroke="#43382f" stroke-width="2"/><path d="m17 4 4-2 9 9-2 4-7-1-5-5Z" fill="#8b9299" stroke="#3b4147" stroke-width="2"/></svg>`,
    crystal: `<svg ${common}><path d="M11 2h10l8 11-13 17L3 13Z" fill="#9a8baf" stroke="#494052" stroke-width="2"/><path d="m11 2 5 28 5-28M3 13h26" stroke="#c8bdd9" stroke-width="1.5" fill="none"/></svg>`,
    people: `<svg ${common}><g stroke="#39434b" stroke-width="2" fill="#d5b58c"><circle cx="10" cy="9" r="5"/><circle cx="23" cy="11" r="4"/><path d="M3 28V20a7 7 0 0 1 14 0v8z"/><path d="M18 28v-6a5 5 0 0 1 10 0v6z" fill="#7e9aaf"/></g></svg>`,
    cloud: `<svg ${common}><path d="M5 22a6 6 0 0 1 1-12 9 9 0 0 1 17 3 5 5 0 0 1 2 9Z" fill="#d7e0e6" stroke="#53616b" stroke-width="2"/></svg>`,
  };
  return icons[icon] ?? "";
};

const app = document.querySelector<HTMLDivElement>("#app")!;
let phase: GamePhase = "title";
let chosen: Category[] = [];
let flags = { rain: false, forest: false, village: false, charged: false, shrine: false, animal: false };

function islandScene() {
  const order = chosen.length;
  const flora = chosen.includes("flora");
  const water = chosen.includes("water");
  const home = chosen.includes("home");
  const people = chosen.includes("people");
  const clouds = chosen.includes("clouds");
  const magic = chosen.includes("magic");
  const wildlife = chosen.includes("wildlife");
  const craft = chosen.includes("craft");

  // Order-sensitive, intentionally small prototype chains.
  flags.rain = clouds && chosen.indexOf("clouds") < chosen.indexOf("flora");
  flags.forest = flora && water && chosen.indexOf("water") < chosen.indexOf("flora");
  flags.village = home && people && chosen.indexOf("people") < chosen.indexOf("home");
  flags.charged = magic && clouds && chosen.indexOf("clouds") < chosen.indexOf("magic");
  flags.shrine = magic && craft && chosen.indexOf("craft") < chosen.indexOf("magic");
  flags.animal = wildlife && flora;

  const trees = flora ? (flags.forest ? 4 : 2) : 0;
  const treeMarkup = Array.from({ length: trees }, (_, i) => {
    const x = [340, 470, 650, 770][i];
    const y = [345, 325, 348, 330][i];
    const size = flags.forest ? 1 : 0.82;
    return `<g transform="translate(${x} ${y}) scale(${size})" shape-rendering="crispEdges">
      <rect x="-7" y="25" width="14" height="38" fill="#76513b" stroke="#3b302a" stroke-width="3"/>
      <path d="M0 -38 -32 12 -16 12 -28 30 28 30 16 12 32 12Z" fill="#5e9849" stroke="#294632" stroke-width="3"/>
      <path d="M0 -38 0 30" stroke="#83b65d" stroke-width="3"/>
    </g>`;
  }).join("");

  const pond = water ? `<g shape-rendering="crispEdges"><path d="M570 430q45-22 93 0t-12 28q-55 17-96-2t15-26" fill="#4e9fe8" stroke="#29445d" stroke-width="3"/><path d="M590 435h28" stroke="#b9e5ff" stroke-width="3"/></g>` : "";
  const houseMarkup = home ? `<g transform="translate(${flags.village ? 535 : 620} 355)" shape-rendering="crispEdges">
    <rect x="0" y="0" width="92" height="72" fill="#e6d3a6" stroke="#4b3a31" stroke-width="4"/>
    <path d="M-10 4 46-40 102 4Z" fill="#b85f4b" stroke="#4b3a31" stroke-width="4"/>
    <rect x="36" y="34" width="22" height="38" fill="#76513d" stroke="#4b3a31" stroke-width="3"/>
    <rect x="9" y="18" width="18" height="18" fill="#83b7cf" stroke="#4b3a31" stroke-width="3"/>
  </g>` : "";
  const villagerMarkup = people ? Array.from({ length: flags.village ? 3 : 1 }, (_, i) => {
    const x = 500 + i * 48;
    return `<g transform="translate(${x} 435)" shape-rendering="crispEdges"><circle cx="0" cy="-16" r="10" fill="#d5b58c" stroke="#493b31" stroke-width="3"/><rect x="-9" y="-6" width="18" height="24" fill="${i % 2 ? "#7e9aaf" : "#b85f4b"}" stroke="#493b31" stroke-width="3"/><rect x="-10" y="16" width="7" height="15" fill="#4b4b55"/><rect x="3" y="16" width="7" height="15" fill="#4b4b55"/></g>`;
  }).join("") : "";
  const rockShrine = flags.shrine ? `<g shape-rendering="crispEdges"><rect x="710" y="335" width="32" height="58" fill="#777f89" stroke="#3e454c" stroke-width="3"/><rect x="695" y="320" width="62" height="18" fill="#8e969e" stroke="#3e454c" stroke-width="3"/><rect x="721" y="345" width="10" height="22" fill="#9bc5d0"/></g>` : "";
  const magicFx = flags.charged ? `<path d="M780 210 760 245h18l-12 32 34-43h-18l12-24Z" fill="#d7d9a0" stroke="#65715c" stroke-width="3" shape-rendering="crispEdges"/>` : "";
  const creature = wildlife ? `<g transform="translate(${flags.animal ? 410 : 450} 420)" shape-rendering="crispEdges"><rect x="-15" y="-12" width="30" height="22" rx="5" fill="#92745c" stroke="#493b31" stroke-width="3"/><rect x="-10" y="-20" width="8" height="10" fill="#92745c" stroke="#493b31" stroke-width="2"/><rect x="4" y="-20" width="8" height="10" fill="#92745c" stroke="#493b31" stroke-width="2"/><rect x="-8" y="-3" width="4" height="4" fill="#20242a"/><rect x="5" y="-3" width="4" height="4" fill="#20242a"/></g>` : "";
  const fence = craft ? `<g stroke="#76513b" stroke-width="5" shape-rendering="crispEdges"><path d="M710 430h100M720 410v40M750 410v40M780 410v40"/></g>` : "";

  return `<svg id="world" viewBox="0 0 1100 620" role="img" aria-label="Your growing floating island">
    <rect width="1100" height="620" fill="#78b9e8"/>
    <g fill="#d8e4ec" shape-rendering="crispEdges"><path d="M80 150h80v18H80zM55 168h130v18H55zM880 115h90v18h-90zM850 133h140v18H850zM220 230h70v16h-70zM200 246h110v16H200z"/></g>
    <path d="M190 365 Q260 320 360 330 Q480 300 600 330 Q750 300 870 350 Q930 390 850 435 Q740 470 560 470 Q350 470 230 430 Q160 405 190 365Z" fill="#6b4c3b" stroke="#3e332d" stroke-width="5" shape-rendering="crispEdges"/>
    <path d="M190 365 Q260 320 360 330 Q480 300 600 330 Q750 300 870 350 Q900 380 850 395 Q740 420 560 420 Q350 420 230 395 Q160 385 190 365Z" fill="#78a94f" stroke="#35563a" stroke-width="5" shape-rendering="crispEdges"/>
    <path d="M230 366h70m40-18h60m100 12h80m100-16h65m70 25h50" stroke="#a2c66a" stroke-width="7" shape-rendering="crispEdges"/>
    ${treeMarkup}${pond}${houseMarkup}${villagerMarkup}${rockShrine}${magicFx}${creature}${fence}
    ${flags.rain ? `<g stroke="#d7e0e6" stroke-width="3"><path d="M310 270v20M350 280v20M390 270v20M430 280v20"/></g>` : ""}
    <text x="550" y="570" text-anchor="middle" fill="#314653" font-family="monospace" font-size="18">${order}/8 CATEGORIES</text>
  </svg>`;
}

function render() {
  if (phase === "title") {
    app.innerHTML = `<main class="title-screen"><div class="skyline"></div><h1>A WORLD<br>ABOVE</h1><div class="title-island">${islandScene()}</div><button class="play-button" id="play">▶ PLAY</button><p class="subtitle">A tiny world, shaped by your choices.</p></main>`;
    document.querySelector("#play")?.addEventListener("click", () => { phase = "playing"; render(); });
    return;
  }

  const completed = chosen.length === categories.length;
  app.innerHTML = `<main class="game-shell">
    <header class="topbar"><div class="brand">A WORLD ABOVE</div><div class="progress">${chosen.length} / 8</div></header>
    <section class="scene-wrap">${islandScene()}${completed ? `<div class="ending-overlay"><h2>YOUR WORLD</h2><p>Every choice left its mark.</p><button id="replay">PLAY AGAIN</button></div>` : ""}</section>
    <footer class="category-bar">${categories.map(c => {
      const used = chosen.includes(c.id);
      return `<button class="category ${used ? "used" : ""}" data-category="${c.id}" aria-label="${c.label}" title="${c.label}" ${used || completed ? "disabled" : ""}>
        ${svgIcon(c.icon)}<span class="used-mark">${used ? "✓" : ""}</span>
      </button>`;
    }).join("")}</footer>
    <div class="hintline">${completed ? "A new sequence will grow a different world." : "Choose a category. The order matters."}</div>
  </main>`;

  document.querySelectorAll<HTMLButtonElement>("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      const category = button.dataset.category as Category;
      if (chosen.includes(category)) return;
      chosen.push(category);
      if (chosen.length === 8) phase = "ending";
      render();
      const scene = document.querySelector("#world");
      scene?.classList.add("pop-in");
    });
  });
  document.querySelector("#replay")?.addEventListener("click", () => { chosen = []; flags = { rain: false, forest: false, village: false, charged: false, shrine: false, animal: false }; phase = "playing"; render(); });
}

render();
