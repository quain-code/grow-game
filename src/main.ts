import "./style.css";

type Category = {
  id: string;
  name: string;
  icon: string;
};

const categories: Category[] = [
  { id: "water", name: "Water", icon: "≈" },
  { id: "flora", name: "Flora", icon: "♣" },
  { id: "wildlife", name: "Wildlife", icon: "◆" },
  { id: "home", name: "Home", icon: "⌂" },
  { id: "craft", name: "Craft", icon: "⚒" },
  { id: "magic", name: "Magic", icon: "✦" },
  { id: "people", name: "People", icon: "●" },
  { id: "clouds", name: "Clouds", icon: "☁" },
];

let selected: string[] = [];
let screen: "title" | "game" | "ending" = "title";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) throw new Error("App root not found");

function renderIsland() {
  const has = (id: string) => selected.includes(id);

  return `
    <svg class="island" viewBox="0 0 640 400" role="img"
      aria-label="Your floating island">
      <!-- Sky -->
      <rect width="640" height="400" fill="#91c9ee" />

      <!-- Clouds -->
      ${
        has("clouds")
          ? `
            <g fill="#f1f3e8" stroke="#31445b" stroke-width="4"
              stroke-linejoin="round">
              <path d="M70 90 h30 v-18 h40 v18 h25 v25 h-95z"/>
              <path d="M450 70 h25 v-20 h45 v20 h25 v25 h-95z"/>
            </g>
          `
          : ""
      }

      <!-- Island underside -->
      <path d="M100 220 L540 220 L490 300 L400 350
        L320 380 L230 350 L150 300 Z"
        fill="#87634c" stroke="#31445b" stroke-width="6"
        stroke-linejoin="round"/>

      <!-- Rocky facets -->
      <path d="M150 280 L230 300 L210 340 L170 310 Z"
        fill="#a77b5d"/>
      <path d="M280 290 L350 310 L320 365 L280 340 Z"
        fill="#6f5143"/>
      <path d="M410 280 L480 270 L450 320 L400 340 Z"
        fill="#a77b5d"/>

      <!-- Grass -->
      <path d="M80 220 Q100 180 160 190
        L230 175 L320 185 L410 175
        L500 190 Q550 195 560 220
        L540 245 L100 245 Z"
        fill="${has("flora") ? "#75b84b" : "#8baf55"}"
        stroke="#31445b" stroke-width="6"
        stroke-linejoin="round"/>

      <!-- Water -->
      ${
        has("water")
          ? `
            <g fill="#4c9fd5" stroke="#31445b" stroke-width="4">
              <path d="M120 215 h70 v15 h-70z"/>
              <path d="M430 215 h85 v15 h-85z"/>
            </g>
          `
          : ""
      }

      <!-- Trees -->
      ${
        has("flora")
          ? `
            <g stroke="#31445b" stroke-width="5"
              stroke-linejoin="round">
              <rect x="205" y="140" width="20" height="65"
                fill="#79543c"/>
              <rect x="175" y="110" width="80" height="55"
                fill="#4c9142"/>
              <rect x="190" y="90" width="50" height="30"
                fill="#68aa4a"/>
            </g>
          `
          : ""
      }

      <!-- House -->
      ${
        has("home")
          ? `
            <g stroke="#31445b" stroke-width="5"
              stroke-linejoin="round">
              <rect x="340" y="155" width="85" height="65"
                fill="#e7d5a5"/>
              <path d="M325 160 L380 115 L440 160 Z"
                fill="#b85f4d"/>
              <rect x="370" y="180" width="22" height="40"
                fill="#78513c"/>
              <rect x="400" y="170" width="15" height="15"
                fill="#91c9ee"/>
            </g>
          `
          : ""
      }

      <!-- Wildlife placeholder -->
      ${
        has("wildlife")
          ? `
            <g fill="#d9d0b2" stroke="#31445b" stroke-width="4">
              <rect x="275" y="205" width="28" height="18"/>
              <rect x="280" y="195" width="18" height="15"/>
              <rect x="270" y="220" width="7" height="12"/>
              <rect x="298" y="220" width="7" height="12"/>
            </g>
          `
          : ""
      }

      <!-- Craft -->
      ${
        has("craft")
          ? `
            <g stroke="#31445b" stroke-width="4"
              stroke-linejoin="round">
              <rect x="460" y="195" width="35" height="25"
                fill="#c59b65"/>
              <path d="M470 195 v-20 h15 v20"
                fill="#87634c"/>
            </g>
          `
          : ""
      }

      <!-- Magic -->
      ${
        has("magic")
          ? `
            <g fill="#a6a0d8" stroke="#31445b" stroke-width="4">
              <path d="M300 150 L315 125 L330 150 L315 175 Z"/>
            </g>
          `
          : ""
      }

      <!-- People -->
      ${
        has("people")
          ? `
            <g fill="#d5a16b" stroke="#31445b" stroke-width="4">
              <rect x="250" y="190" width="14" height="20"/>
              <rect x="245" y="180" width="24" height="15"/>
              <rect x="250" y="210" width="5" height="15"/>
              <rect x="260" y="210" width="5" height="15"/>
            </g>
          `
          : ""
      }
    </svg>
  `;
}

function render() {
  if (screen === "title") {
    app.innerHTML = `
      <main class="title-screen">
        <h1>A World Above</h1>
        <div class="title-island">${renderIsland()}</div>
        <button id="play-button" class="primary-button">Play</button>
      </main>
    `;

    document.querySelector("#play-button")?.addEventListener("click", () => {
      selected = [];
      screen = "game";
      render();
    });

    return;
  }

  if (screen === "ending") {
    app.innerHTML = `
      <main class="ending-screen">
        <h1>Your world is complete.</h1>
        <div class="island-container">${renderIsland()}</div>
        <button id="replay-button" class="primary-button">Play Again</button>
      </main>
    `;

    document.querySelector("#replay-button")?.addEventListener("click", () => {
      selected = [];
      screen = "game";
      render();
    });

    return;
  }

  app.innerHTML = `
    <main class="game-screen">
      <header class="game-header">
        <h1>A World Above</h1>
        <p>${selected.length} / ${categories.length}</p>
      </header>

      <section class="island-container">
        ${renderIsland()}
      </section>

      <nav class="category-bar" aria-label="Choose a category">
        ${categories
          .map(
            (category) => `
              <button
                class="category-button ${
                  selected.includes(category.id) ? "used" : ""
                }"
                data-category="${category.id}"
                aria-label="${category.name}"
                title="${category.name}"
                ${selected.includes(category.id) ? "disabled" : ""}
              >
                <span class="category-icon">${category.icon}</span>
              </button>
            `,
          )
          .join("")}
      </nav>
    </main>
  `;

  document.querySelectorAll<HTMLButtonElement>("[data-category]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const id = button.dataset.category;

        if (!id || selected.includes(id)) return;

        selected.push(id);

        if (selected.length === categories.length) {
          screen = "ending";
        }

        render();
      });
    });
}

render();
