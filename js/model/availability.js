// Which shinies can be had: shiny locks (overall and per game) and event-only Pokémon.
import { GAMES } from "../core/config.js";
import { localToday } from "../core/util.js";
import { GAME_INFO } from "./games.js";

// Shiny availability (checked Sept 2026 against Serebii's unavailable-Shiny table and
// shiny event archive, and NationalDex). Keyed by national dex number.
const SHINY_LOCKED = new Set([494, 720, 789, 790, 801, 802, 891, 892, 893, 896, 897, 898,
  1009, 1010, 1014, 1015, 1016, 1017, 1020, 1021, 1022, 1023, 1024, 1025]);
export const EVENT_ONLY = {
  490: "Only via a Pokémon HOME gift (Brilliant Diamond & Shining Pearl Pokédex, 2025).",
  647: "Only via a Pokémon HOME gift (Sword & Shield Pokédexes, 2025).",
  648: "Only via a Pokémon HOME gift (Scarlet & Violet Pokédexes, 2024).",
  719: "Only via event distributions (2015) and a ticketed Pokémon GO research (2025).",
  721: "Only via a Pokémon HOME gift (Legends: Z-A Pokédex, 2026).",
  807: "Only via an event distribution (2020).",
  890: "Only via an event distribution (2022).",
  1001: "Only via Tera Raid event distributions (2025).",
  1002: "Only via Tera Raid event distributions (2025).",
  1003: "Only via Tera Raid event distributions (2025).",
  1004: "Only via Tera Raid event distributions (2025).",
  1007: "Only via an event distribution (2025).",
  1008: "Only via an event distribution (2025).",
};
// Shiny locks within one game (Serebii's shiny-lock table, Sept 2026), kept only when every way
// to get the Pokémon in that game is locked — checked against Serebii's locations. A locked
// gift doesn't count if it's also wild or breedable there (e.g. the Z-A starters in Wild
// Zone 20, the PLA starters in outbreaks). "dex:Form" locks only that form; evolutions of a
// locked-only line are locked too.
const GAME_LOCKS = {
  // Gold & Silver: the Kanto starters, fossils, legendary birds and Mewtwo only come from Gen 1; Mew and
  // Celebi only from events.
  gs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 138, 139, 140, 141, 144, 145, 146, 150, 151, 251],
  // Crystal: its Johto dex has all 251, but the Kanto starters, fossils, birds and Mewtwo only come from
  // Gen 1, Vulpix, Mankey, Mareep, Girafarig and Remoraid (and evolutions) only from Gold & Silver, Mew
  // only from events. Celebi is in: the Virtual Console Crystal has the GS Ball.
  crystal: [1, 2, 3, 4, 5, 6, 7, 8, 9, 37, 38, 56, 57, 138, 139, 140, 141, 144, 145, 146, 150, 151, 179, 180, 181, 203, 223, 224],
  // Ruby & Sapphire: Jirachi and Deoxys are in the Hoenn dex but only came through events and other games.
  rs: [385, 386],
  // FireRed & LeafGreen: Mew is in the Kanto dex but only came through events.
  frlg: [151],
  // Emerald: Meditite, Roselia, Zangoose and Lunatone (and Medicham) are in its Hoenn dex but only come by
  // trading from Ruby & Sapphire; Jirachi and Deoxys only through events (Birth Island needs a ticket).
  emerald: [307, 308, 315, 335, 337, 385, 386],
  // Diamond & Pearl: Manaphy is in the Sinnoh dex but only hatches from the Pokémon Ranger egg.
  dp: [490],
  // Platinum: Manaphy too, and Murkrow, Misdreavus, Glameow and Stunky (and their evolutions) are in its
  // Sinnoh dex but only come by trading from Diamond & Pearl.
  pt: [490, 198, 200, 429, 430, 431, 432, 434, 435],
  // HeartGold & SoulSilver: Mew and Celebi are in the Johto dex but only came through events there.
  hgss: [151, 251],
  // Black & White and Black 2 & White 2: Reshiram, Zekrom, Keldeo and Meloetta can't be shiny in Gen 5 and Genesect only
  // via later events (Bulbapedia); Rotom is only an in-game trade, which is never shiny, and can't breed.
  bw: [479, 643, 644, 647, 648, 649],
  // Black 2 & White 2 also has Tornadus, Thundurus and Landorus in its dex, only via the Dream Radar.
  bw2: [479, 641, 642, 643, 644, 645, 647, 648, 649],
  // Bulbapedia's shiny-lock table: in X & Y the legendary birds, Mewtwo and the Kalos trio can't be shiny.
  xy: [144, 145, 146, 150, 716, 717, 718],
  // Kyogre and Groudon are each only in one version, both locked there.
  oras: [382, 383, 384, 386],
  sm: [718, 785, 786, 787, 788, 791, 792, 793, 794, 795, 796, 797, 798, 799, 800],
  usum: [718, 785, 786, 787, 788, 791, 792, 800],
  swsh: [772, 773, 803, 804, 888, 889, "144:Galarian", "145:Galarian", "146:Galarian"],
  bdsp: [151, 385],
  pla: [480, 481, 482, 483, 484, 485, 486, 487, 488, 489, 490, 491, 492, 493, 641, 642, 645, 905],
  sv: [999, 1000, 144, 145, 146, 243, 244, 245, 249, 250, 380, 381, 382, 383, 384,
    638, 639, 640, 643, 644, 646, 791, 792, 800],
  lza: [150, 716, 717, 718, 382, 383, 384, 485, 491, 647, 648, 649, 720, 721, 801, 802, 807, 808, 809],
};
// Shiny events per game, shown at the top of the Shiny Dex while on or coming soon. When the
// Pokémon is shiny locked in that game (GAME_LOCKS), it stays locked, so it doesn't count toward
// that game's total (like Mew in FireRed & LeafGreen), and the game shows it as event only with
// the dates, worded by today's date. An event for a Pokémon that can also be hunted there only
// shows at the top of the Shiny Dex.
// Dates are YYYY-MM-DD in local time; `until` is the last day, left out while the end isn't known.
// A local start/end time can follow the date ("2026-12-01 10:00"): Pokémon GO events start and end
// at the same local time everywhere (dates from Serebii first, times from Leek Duck). `event` is the
// name of the in-game event it comes with (GO), shown on phones, where the `how` line is left out.
// `form` names the form that debuts when it isn't the plain one ("Gigantamax" → "Shiny Gigantamax Inteleon").
// `boosted: true` marks an event that only raises the shiny odds (outbreaks, raids, Community Day…)
// instead of handing out the shiny: its card gets a "Boosted odds" label, on phones too.
// `codeSoon: true` marks a Mystery Gift whose code isn't out yet: it isn't live until the code is
// added (then drop the flag), and its card says the code is coming instead of a start time.
const GAME_EVENTS = {
  lza: {
    // Serebii serial-code page: code CELEBRATE30TH, Nov 12 2026 – Jan 7 2027.
    716: { how: "Mystery Gift", code: "CELEBRATE30TH", from: "2026-11-12", until: "2027-01-07" },
    // Serebii serial-code page (Shiny Yveltal Distribution): code ENJ0YH0L1DAYS, Dec 10 2026 – Feb 4 2027.
    717: { how: "Mystery Gift", code: "ENJ0YH0L1DAYS", from: "2026-12-10", until: "2027-02-04" },
  },
  pogo: {
    // Serebii GO event page (tropicalparadise.shtml): Tropical Paradise, Dec 1 – 7 2026, new Shiny Pyukumuku;
    // times from Leek Duck (events/tropical-paradise-2026): Dec 1 10:00 – Dec 7 20:00 local time.
    771: { how: "Shiny debut in Tropical Paradise", event: "Tropical Paradise", from: "2026-12-01 10:00", until: "2026-12-07 20:00" },
    // Serebii GO Max Battle Day page (maxbattleday/gigantamaxinteleonday.shtml): Gigantamax Inteleon Day, Dec 5 2026,
    // new Shiny Gigantamax Inteleon (its "New Shiny" table shows the Gigantamax sprite; plain Shiny Inteleon was out already); times from Leek Duck (events/gigantamax-inteleon-max-battle-day-2026): 14:00 – 17:00 local time.
    818: { form: "Gigantamax", how: "Shiny debut on Max Battle Day", event: "Gigantamax Inteleon Day", from: "2026-12-05 14:00", until: "2026-12-05 17:00" },
    // Serebii GO event page (winterholiday2026.shtml): Winter Holiday 2026, Dec 22 – 28 2026, new Shiny Rolycoly
    // (in 1 Star Raids; Shiny Carkol & Coalossal only by evolving, left out); times from Leek Duck (events/winter-holiday-2026): Dec 22 10:00 – Dec 28 20:00 local time.
    837: { how: "Shiny debut in Winter Holiday", event: "Winter Holiday", from: "2026-12-22 10:00", until: "2026-12-28 20:00" },
    // Serebii front page news (Dec 3 2026, links pokemongo/hatchday.shtml): Chingling Hatch Day, Dec 26 2026, increased
    // chance of Shiny Chingling; times from Leek Duck (events/chingling-hatch-day-2026): 11:00 – 17:00 local time.
    433: { how: "Hatch Day", event: "Chingling Hatch Day", boosted: true, from: "2026-12-26 11:00", until: "2026-12-26 17:00" },
    // Serebii GO event page (newyear's2027.shtml): New Year's 2027, Dec 29 2026 – Jan 4 2027, increased Shiny chance
    // for Aipom, Abra & Popplio; times from Leek Duck (events/new-years-2027): Dec 29 10:00 – Jan 4 20:00 local time.
    63: { how: "During New Year's 2027", event: "New Year's 2027", boosted: true, from: "2026-12-29 10:00", until: "2027-01-04 20:00" },
    190: { how: "During New Year's 2027", event: "New Year's 2027", boosted: true, from: "2026-12-29 10:00", until: "2027-01-04 20:00" },
    728: { how: "During New Year's 2027", event: "New Year's 2027", boosted: true, from: "2026-12-29 10:00", until: "2027-01-04 20:00" },
    // Serebii GO Community Day page (communityday/classic:treecko.shtml): Treecko Community Day Classic, Jan 2 2027;
    // Leek Duck (events/january-communitydayclassic2027): increased Shiny chance, 14:00 – 17:00 local time.
    252: { how: "Community Day Classic", event: "Treecko Community Day Classic", boosted: true, from: "2027-01-02 14:00", until: "2027-01-02 17:00" },
    // Serebii GO Raid Day page (raidday/megafroslassday.shtml): Mega Froslass Day, Jan 9 2027, increased Froslass
    // Shiny chance; times from Leek Duck (events/froslass-super-mega-raid-day-2027): 14:00 – 17:00 local time.
    478: { how: "Raid Day", event: "Mega Froslass Day", boosted: true, from: "2027-01-09 14:00", until: "2027-01-09 17:00" },
    // Serebii GO Community Day page (communityday/january2027.shtml): Charcadet Community Day, Jan 16 2027;
    // Leek Duck (events/january-communityday2027): increased Shiny chance, 14:00 – 17:00 local time.
    935: { how: "Community Day", event: "Charcadet Community Day", boosted: true, from: "2027-01-16 14:00", until: "2027-01-16 17:00" },
    // Serebii front page news (Dec 15 2026): Winter Marathon: Warming Up, Jan 5 10:00 – Jan 11 20:00 2027, new Shiny
    // Clobbopus (5 km Eggs, Field Research; Shiny Grapploct only by evolving, left out) and increased chance of Shiny
    // Machop & Scraggy; same times on Leek Duck (events/winter-marathon-warming-up-2027).
    852: { how: "Shiny debut in Winter Marathon", event: "Winter Marathon: Warming Up", from: "2027-01-05 10:00", until: "2027-01-11 20:00" },
    66: { how: "During Winter Marathon", event: "Winter Marathon: Warming Up", boosted: true, from: "2027-01-05 10:00", until: "2027-01-11 20:00" },
    559: { how: "During Winter Marathon", event: "Winter Marathon: Warming Up", boosted: true, from: "2027-01-05 10:00", until: "2027-01-11 20:00" },
    // Serebii GO event page (events/gonefishing.shtml, its year says 2026 but it's listed after Winter Marathon 2027) and front
    // page news (Dec 18 2026): Gone Fishing, Jan 19 10:00 – Jan 25 20:00 2027, new Shiny Tatsugiri (all three forms);
    // same times on Leek Duck (events/gone-fishing-2027).
    978: { how: "Shiny debut in Gone Fishing", event: "Gone Fishing", from: "2027-01-19 10:00", until: "2027-01-25 20:00" },
  },
};
// Events for many Pokémon at once (e.g. a recap Community Day): ONE hero card with the event's
// logo and the Pokémon's sprites per day (`rows`: label → dex numbers), instead of a card each.
// Same fields as GAME_EVENTS otherwise; they only show in the hero.
const EVENT_GROUPS = {
  pogo: [
    // Serebii (front page news Nov 20 2026, communityday.shtml): December Community Day, Dec 12 & 13 2026,
    // 14:00 – 17:00 local time each day, shiny boost for that day's Pokémon (Saturday also Alolan Vulpix,
    // left out: regional form); same times on Leek Duck (events/december-communityday2026).
    { name: "December Community Day", logo: "logos/communityDayLogo.png", how: "Community Day, 2 – 5 PM each day", boosted: true,
      rows: { "Dec 12": [37, 810, 813, 915, 957, 393], "Dec 13": [570, 624, 816, 827, 996, 443, 633] },
      from: "2026-12-12 14:00", until: "2026-12-13 17:00" },
  ],
};
const day = d => new Date(`${d.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const today = () => localToday();
// "YYYY-MM-DD HH:MM" → that moment on this device's clock; a date alone starts at 0:00, or for an
// end date runs through 23:59:59.
const at = (s, end) => new Date(`${s.slice(0, 10)}T${s.slice(11) || (end ? "23:59:59" : "00:00")}`);
const started = ev => !ev.codeSoon && new Date() >= at(ev.from);
const ended = ev => !!ev.until && new Date() > at(ev.until, true);
const clock = s => s.length > 10 ? at(s).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : null;
const eventNote = ev => {
  const { how: h, code, from, until } = ev, how = code ? `${h} with the code ${code}` : h;
  if (ev.codeSoon && !ended(ev)) return `Coming via ${h} once the code is out${until ? ` (until ${day(until)})` : ""}.`;
  if (!started(ev)) return `Coming via ${how} on ${day(from)}.`;
  // Once it's over the code is no use any more, so it's left out.
  if (ended(ev)) return `Was only via ${h} (${day(from)} – ${day(until)}).`;
  return `Only via ${how}${until ? `, until ${day(until)}` : ` since ${day(from)}`}.`;
};
// Shiny Dex hero: events running now or starting within SOON_DAYS, soonest first.
const SOON_DAYS = 3; // owner's choice (Dec 2026): a card shows up 3 days before the event starts
const daysTo = d => Math.round((new Date(`${d.slice(0, 10)}T12:00:00Z`) - new Date(`${today()}T12:00:00Z`)) / 864e5);
const allEvents = () => [
  ...Object.entries(GAME_EVENTS).flatMap(([gid, evs]) => Object.entries(evs).map(([dex, ev]) => ({ gid, dex: +dex, ...ev }))),
  ...Object.entries(EVENT_GROUPS).flatMap(([gid, evs]) => evs.map(ev => ({ gid, dex: Object.values(ev.rows)[0][0], ...ev }))),
];
export const activeEvents = () => allEvents().map(ev => {
  const live = started(ev);
  return { ...ev, live, over: ended(ev), days: live ? (ev.until ? daysTo(ev.until) : null) : daysTo(ev.from),
    fromLabel: day(ev.from), untilLabel: ev.until && day(ev.until), fromTime: clock(ev.from), untilTime: ev.until && clock(ev.until) };
}).filter(e => !e.over && (e.live || e.days <= SOON_DAYS)).sort((a, b) => b.live - a.live || a.from.localeCompare(b.from));
// Event-only shinies (EVENT_ONLY, GAME_EVENTS) never count toward a game's total, like locks.
export const lockedIn = (m, gid) => !!gid && (SHINY_LOCKED.has(+m.dex) || !!EVENT_ONLY[+m.dex]
  || (GAME_LOCKS[gid] || []).some(k => k === +m.dex || k === `${+m.dex}:${m.form}`));
const gameEvent = (m, gid) => (GAME_LOCKS[gid] || []).includes(+m.dex) && GAME_EVENTS[gid]?.[+m.dex];
const NO_COUNT = " Doesn't count toward this game's total.";
export const shinyStatus = (m, gid) => SHINY_LOCKED.has(+m.dex)
  ? { kind: "locked", label: "Shiny locked", note: "No shiny has ever been released through legitimate means." }
  : gameEvent(m, gid) ? { kind: "event", label: "Event only", note: `Shiny can't be hunted in ${GAME_INFO[gid].name}. ${eventNote(gameEvent(m, gid))}${NO_COUNT}` }
  : EVENT_ONLY[+m.dex] ? { kind: "event", label: "Event only", note: `Shiny can't be hunted. ${EVENT_ONLY[+m.dex]}${gid ? NO_COUNT : ""}` }
  : lockedIn(m, gid) ? { kind: "locked", label: "Shiny locked", note: `Can't be shiny in ${GAME_INFO[gid].name}.${NO_COUNT}` } : null;
export const huntable = m => !shinyStatus(m) && GAMES.some(g => m.games[g]) && m.sprite;
