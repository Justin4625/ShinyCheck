// "How you got it" for Add a Pokémon GO shiny (features/dex-entry.js): the ways GO gives a shiny.
// The label is saved as the shiny's method. Checked Dec 2026: Serebii (Team GO Rocket Shadow Pokémon can be shiny),
// pokemongo.com (GO Battle League reward encounters), Max Battle and raid shiny odds (Sportskeeda, Dotesports).
import { esc } from "../core/util.js";

export const GO_HOW = [
  ["wild", "Wild"], ["raid", "Raid"], ["max", "Max Battle"], ["egg", "Egg"], ["research", "Research"],
  ["gbl", "GO Battle League"], ["rocket", "Team GO Rocket"], ["trade", "Traded"],
];
export const goHowLabel = id => (GO_HOW.find(([k]) => k === id) || GO_HOW[0])[1];

export const goHowHtml = cur => `<div class="wide en-how en-go-how">
    <span class="en-how-label">How you got it</span>
    <div class="hs-seg">${GO_HOW.map(([id, label]) =>
      `<button type="button" class="hs-chip ${id === cur ? "on" : ""}" data-go-how="${id}" aria-pressed="${id === cur}">${esc(label)}</button>`).join("")}</div>
  </div>`;
