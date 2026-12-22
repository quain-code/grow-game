import "./style.css";

type Category = "water" | "flora" | "wildlife" | "home" | "craft" | "magic" | "people" | "clouds";
type Phase = "title" | "playing" | "ending";
type WorldState = { order: Category[]; used: Set<Category>; effects: string[] };

const categories: { id: Category; label: string; icon: string }[] = [
  { id:"water",label:"Water",icon:"water" }, { id:"flora",label:"Flora",icon:"flora" },
  { id:"wildlife",label:"Wildlife",icon:"wildlife", }, { id:"home",label:"Home",icon:"home" },
  { id:"craft",label:"Craft",icon:"craft" }, { id:"magic",label:"Magic",icon:"magic" },
  { id:"people",label:"People",icon:"people" }, { id:"clouds",label:"Clouds",icon:"clouds" },
];

let phase: Phase = "title";
let world: WorldState = { order: [], used: new Set(), effects: [] };
let reduceMotion = false;
let musicMuted = true;
let effectsMuted = false;

const has = (c: Category) => world.used.has(c);
const before = (a: Category,b: Category) => world.order.indexOf(a) !== -1 && world.order.indexOf(b) !== -1 && world.order.indexOf(a) < world.order.indexOf(b);
const addEffect = (key: string) => { if (!world.effects.includes(key)) world.effects.push(key); };

function iconSvg(icon: string) {
  const p = (d:string,fill:string,stroke="#283744") => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="miter"/>`;
  const icons:Record<string,string> = {
    water:`<svg viewBox="0 0 32 32">${p("M16 2 7 17a9 9 0 0 0 18 0Z","#559bd0")}<path d="M11 17l4-7" stroke="#c8e8f5" stroke-width="2"/></svg>`,
    flora:`<svg viewBox="0 0 32 32">${p("M13 17h6v13h-6z","#8b6246")}${p("M16 2 5 16h7l-5 7h18l-5-7h7Z","#6d9a50")}</svg>`,
    wildlife:`<svg viewBox="0 0 32 32">${p("M6 16 10 9h12l5 7v9H6Z","#9a8066")}${p("M9 9 7 3h6l3 6M20 9l3-6h5l-2 6","#9a8066")}`,
    home:`<svg viewBox="0 0 32 32">${p("M4 14 16 4 28 14v16H4Z","#d7c49a")}${p("M2 14 16 2 30 14","#b66d58")}${p("M13 19h6v11h-6z","#76513b")}</svg>`,
    craft:`<svg viewBox="0 0 32 32">${p("M5 24 20 9l4 4L9 28Z","#8b6246")}${p("M17 4 22 2 30 10 28 15 21 14 15 8Z","#9ba4aa")}</svg>`,
    magic:`<svg viewBox="0 0 32 32">${p("M10 2h12l8 11-14 17L2 13Z","#a0a2ad")}${p("M16 3 16 29 22 3M2 13h28","#c8d0d4","none")}</svg>`,
    people:`<svg viewBox="0 0 32 32">${p("M4 17h10v13H4z","#7796ac")}${p("M18 19h10v11H18z","#b66d58")}${p("M5 5h8v8H5z","#d6b58b")}${p("M19 7h8v8h-8z","#d6b58b")}</svg>`,
    clouds:`<svg viewBox="0 0 32 32">${p("M5 22a6 6 0 0 1 1-12 9 9 0 0 1 17 3 5 5 0 0 1 2 9Z","#d8e2e8")}</svg>`,
  };
  return icons[icon] || "";
}

function drawTree(x:number,y:number,variant:number) {
  const foliage = variant===0 ? "#6b9850" : variant===1 ? "#8ca75c" : "#557e4b";
  return `<g transform="translate(${x} ${y})" shape-rendering="crispEdges">
    <rect x="-6" y="15" width="12" height="30" fill="#805b40" stroke="#3e332d" stroke-width="3"/>
    <rect x="-19" y="-7" width="38" height="27" fill="${foliage}" stroke="#35563a" stroke-width="3"/>
    <rect x="-12" y="-20" width="24" height="20" fill="${foliage}" stroke="#35563a" stroke-width="3"/>
    <rect x="-8" y="-16" width="6" height="6" fill="#a8bf72"/>
  </g>`;
}
function drawHouse(x:number,y:number,variant=0) {
  const wall=variant ? "#d2c09a" : "#e0d0a7";
  const roof=variant ? "#8e6551" : "#b66d58";
  return `<g transform="translate(${x} ${y})" shape-rendering="crispEdges">
    <rect x="0" y="0" width="64" height="48" fill="${wall}" stroke="#493b31" stroke-width="3"/>
    <path d="M-7 3 32-28 71 3Z" fill="${roof}" stroke="#493b31" stroke-width="3"/>
    <rect x="25" y="25" width="14" height="23" fill="#76513b" stroke="#493b31" stroke-width="3"/>
    <rect x="7" y="12" width="12" height="12" fill="#83b7cf" stroke="#493b31" stroke-width="2"/>
  </g>`;
}
function drawVillager(x:number,y:number,shirt:string) {
  return `<g transform="translate(${x} ${y})" shape-rendering="crispEdges">
    <rect x="-7" y="-24" width="14" height="14" fill="#d7b68c" stroke="#493b31" stroke-width="2"/>
    <rect x="-9" y="-10" width="18" height="20" fill="${shirt}" stroke="#493b31" stroke-width="2"/>
    <rect x="-8" y="10" width="6" height="13" fill="#4b4b55"/><rect x="2" y="10" width="6" height="13" fill="#4b4b55"/>
    <rect x="-3" y="-19" width="2" height="2" fill="#283744"/><rect x="3" y="-19" width="2" height="2" fill="#283744"/>
  </g>`;
}
function drawCritter(x:number,y:number,shade="#9a8066") {
  return `<g transform="translate(${x} ${y})" shape-rendering="crispEdges">
    <rect x="-14" y="-9" width="28" height="18" fill="${shade}" stroke="#493b31" stroke-width="3"/>
    <rect x="-10" y="-17" width="7" height="9" fill="${shade}" stroke="#493b31" stroke-width="2"/><rect x="4" y="-17" width="7" height="9" fill="${shade}" stroke="#493b31" stroke-width="2"/>
    <rect x="-7" y="-2" width="3" height="3" fill="#283744"/><rect x="5" y="-2" width="3" height="3" fill="#283744"/>
    <rect x="-10" y="8" width="5" height="5" fill="#493b31"/><rect x="5" y="8" width="5" height="5" fill="#493b31"/>
  </g>`;
}

function sceneSvg() {
  const n=world.order.length;
  const water=has("water"), flora=has("flora"), wildlife=has("wildlife"), home=has("home"), craft=has("craft"), magic=has("magic"), people=has("people"), clouds=has("clouds");
  const rainBeforePlants=clouds&&flora&&before("clouds","flora");
  const grove=water&&flora&&before("water","flora");
  const settlement=people&&home&&before("people","home");
  const charged=clouds&&magic&&before("clouds","magic");
  const craftedShrine=craft&&magic&&before("craft","magic");
  const critters=wildlife&&flora;
  if(rainBeforePlants)addEffect("rain-grown");
  if(grove)addEffect("grove");
  if(settlement)addEffect("settlement");
  if(charged)addEffect("charged-cloud");
  if(craftedShrine)addEffect("stone-marker");

  const treePositions = grove ? [[310,338],[410,325],[675,335],[770,340],[860,350]] : [[390,340],[735,340]];
  const trees=flora?treePositions.map((p,i)=>drawTree(p[0],p[1],i%3)).join(""):"";
  const pond=water?`<g shape-rendering="crispEdges"><path d="M520 398h150v12h-18v10H548v-8h-28Z" fill="#559bd0" stroke="#29445d" stroke-width="3"/><path d="M542 402h36" stroke="#c8e8f5" stroke-width="3"/></g>`:"";
  const houses=home?drawHouse(settlement?510:620,355,0)+(settlement?drawHouse(590,370,1):""):"";
  const folks=people?drawVillager(490,420,"#7796ac")+(settlement?drawVillager(565,425,"#b66d58")+drawVillager(635,418,"#8a9b63"):""):"";
  const critter=wildlife?drawCritter(critters?365:445,412):"";
  const craftBits=craft?`<g stroke="#805b40" stroke-width="4" shape-rendering="crispEdges"><path d="M730 400h92M740 382v36M770 382v36M800 382v36" /></g>`:"";
  const marker=craftedShrine?`<g shape-rendering="crispEdges"><rect x="825" y="312" width="24" height="50" fill="#929ba2" stroke="#424b52" stroke-width="3"/><rect x="808" y="300" width="58" height="14" fill="#aab2b7" stroke="#424b52" stroke-width="3"/><rect x="833" y="322" width="8" height="17" fill="#d5d8b0"/></g>`:"";
  const bolt=charged?`<path d="M790 185 770 220h18l-12 30 34-42h-18l10-23Z" fill="#d5d8b0" stroke="#66735c" stroke-width="3" shape-rendering="crispEdges"/>`:"";
  const cloudsMarkup=clouds?`<g fill="#d8e2e8" stroke="#53616b" stroke-width="3" shape-rendering="crispEdges"><rect x="165" y="125" width="85" height="22"/><rect x="145" y="145" width="125" height="22"/><rect x="800" y="95" width="90" height="22"/><rect x="780" y="115" width="130" height="22"/></g>`:`<g fill="#d8e2e8" shape-rendering="crispEdges"><rect x="100" y="140" width="70" height="16"/><rect x="80" y="156" width="110" height="16"/><rect x="850" y="105" width="80" height="16"/><rect x="830" y="121" width="120" height="16"/></g>`;
  const weather=rainBeforePlants?`<g stroke="#dcebf3" stroke-width="3" shape-rendering="crispEdges"><path d="M300 220v16M340 225v16M380 220v16M420 225v16"/></g>`:"";
  const glow=charged?`<rect x="755" y="245" width="70" height="70" fill="#d5d8b0" opacity=".13"/>`:"";
  return `<svg id="world" viewBox="0 0 1100 620" role="img" aria-label="Floating island, evolving with your choices">
    <rect width="1100" height="620" fill="#78b9e8"/>
    ${cloudsMarkup}${glow}
    <path d="M185 360h55v-15h70v-10h110v-10h120v10h115v-10h100v10h80v15h35q28 35-20 70l-80 42-110 22-130 10-140-10-110-25-80-42q-45-25-10-47Z" fill="#6b4c3b" stroke="#3e332d" stroke-width="5" shape-rendering="crispEdges"/>
    <path d="M185 360h55v-15h70v-10h110v-10h120v10h115v-10h100v10h80v15h35q20 18-20 35l-80 20-110 10-130 5-140-5-110-20-80-25q-30-12-10-20Z" fill="#78a94f" stroke="#35563a" stroke-width="5" shape-rendering="crispEdges"/>
    <path d="M250 360h55m70-18h65m90 15h70m90-18h65m80 22h50" stroke="#a2c66a" stroke-width="6" shape-rendering="crispEdges"/>
    ${trees}${pond}${houses}${folks}${critter}${craftBits}${marker}${bolt}${weather}
    <text x="550" y="565" text-anchor="middle" fill="#314653" font-family="monospace" font-size="18">${n}/8 CATEGORIES</text>
  </svg>`;
}

function render() {
  if(phase==="title"){
    app.innerHTML=`<main class="title-screen"><h1>A WORLD<br>ABOVE</h1><div class="title-island">${sceneSvg()}</div><button id="play" class="pixel-button">▶ PLAY</button><p class="subtitle">A tiny world, shaped by your choices.</p></main>`;
    document.querySelector("#play")?.addEventListener("click",()=>{phase="playing";render();});
    return;
  }
  const complete=world.order.length===8;
  app.innerHTML=`<main class="game-shell">
    <header class="topbar"><div class="brand">A WORLD ABOVE</div><div class="progress">${world.order.length} / 8</div><div class="settings"><button id="motion" title="Toggle reduced motion">${reduceMotion?"MOTION: OFF":"MOTION: ON"}</button><button id="music" title="Toggle music">${musicMuted?"MUSIC: OFF":"MUSIC: ON"}</button><button id="sfx" title="Toggle effects">${effectsMuted?"SFX: OFF":"SFX: ON"}</button></div></header>
    <section class="scene-wrap">${sceneSvg()}${complete?`<div class="ending-overlay"><h2>YOUR WORLD</h2><p>Every choice left its mark.</p><button id="replay" class="pixel-button">PLAY AGAIN</button></div>`:""}</section>
    <footer class="category-bar">${categories.map(c=>{const used=world.used.has(c.id);return `<button class="category ${used?"used":""}" data-category="${c.id}" aria-label="${c.label}" title="${c.label}" ${used||complete?"disabled":""}>${iconSvg(c.icon)}<span class="used-mark">${used?"✓":""}</span></button>`;}).join("")}</footer>
    <div class="hintline">${complete?"A new sequence will grow a different world.":"Choose a category. The order matters."}</div>
  </main>`;
  document.querySelectorAll<HTMLButtonElement>("[data-category]").forEach(btn=>btn.addEventListener("click",()=>{
    const c=btn.dataset.category as Category;if(world.used.has(c))return;
    world.order.push(c);world.used.add(c);if(world.order.length===8)phase="ending";
    render();if(!reduceMotion)document.querySelector("#world")?.classList.add("pop-in");
  }));
  document.querySelector("#replay")?.addEventListener("click",()=>{world={order:[],used:new Set(),effects:[]};phase="playing";render();});
  document.querySelector("#motion")?.addEventListener("click",()=>{reduceMotion=!reduceMotion;render();});
  document.querySelector("#music")?.addEventListener("click",()=>{musicMuted=!musicMuted;render();});
  document.querySelector("#sfx")?.addEventListener("click",()=>{effectsMuted=!effectsMuted;render();});
}
render();
