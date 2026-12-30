// DnD Namer Foundry VTT module v0.2.0
// System-agnostic: works in any world. No network calls; engine runs locally.
import { RACES, generateSet } from "./engine.js";

const MODULE_ID = "dndnamer";
const PLACES = Object.keys(RACES).filter((k) => !!RACES[k]?.sep);
const CULTURES = Object.keys(RACES).filter((k) => !RACES[k]?.sep);
const label = (k) => RACES[k]?.label ?? k;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const Bank = {
  list: () => game.settings.get(MODULE_ID, "bank") ?? [],
  async save(name, note = "") {
    const rows = Bank.list();
    if (rows.some((r) => r.name.toLowerCase() === name.toLowerCase())) return false;
    rows.push({ name, note, by: game.user.name, at: new Date().toISOString() });
    await game.settings.set(MODULE_ID, "bank", rows);
    return true;
  },
  async remove(name) {
    const rows = Bank.list().filter((r) => r.name.toLowerCase() !== name.toLowerCase());
    await game.settings.set(MODULE_ID, "bank", rows);
  },
};

async function createActor(name) {
  if (!game.user.isGM) return ui.notifications.warn("Only the GM can create Actors.");
  const types = game.documentTypes?.Actor ?? ["character"];
  const type = types.includes("npc") ? "npc" : types[0];
  const actor = await Actor.create({ name, type });
  ui.notifications.info(`Created Actor: ${name}`);
  return actor;
}

async function createJournal(name, cultureKey) {
  const slug = cultureKey.replaceAll("_", "-");
  const content = `<h2>${esc(name)}</h2><p>${esc(label(cultureKey))} name generated with ` +
    `<a href="https://dndnamer.com/${slug}-name-generator/?utm_source=foundry&utm_medium=module">DnD Namer</a>.</p>`;
  const entry = await JournalEntry.create({
    name,
    pages: [{ name, type: "text", text: { content, format: 1 } }],
  });
  ui.notifications.info(`Created Journal: ${name}`);
  return entry;
}

async function postChat(names, cultureKey) {
  const list = names.map((n) => `<li><strong>${esc(n)}</strong></li>`).join("");
  await ChatMessage.create({
    content: `<div class="dndnamer-chat"><h3>${esc(label(cultureKey))} names</h3><ul>${list}</ul>` +
      `<p><a href="https://dndnamer.com/?utm_source=foundry&utm_medium=module">DnD Namer</a></p></div>`,
    speaker: { alias: "DnD Namer" },
  });
}

class DnDNamerApp extends Application {
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "dndnamer-app",
      title: game.i18n.localize("DNDNAMER.Title"),
      template: `modules/${MODULE_ID}/templates/app.hbs`,
      width: 480, height: "auto", resizable: true,
    });
  }
  getData() {
    return {
      cultures: CULTURES.map((k) => ({ key: k, label: label(k) })),
      places: PLACES.map((k) => ({ key: k, label: label(k) })),
      bank: Bank.list(),
    };
  }
  activateListeners(html) {
    super.activateListeners(html);
    const root = html[0] ?? html;
    const results = root.querySelector(".dndnamer-results");
    root.querySelector(".dndnamer-generate").addEventListener("click", () => {
      const culture = root.querySelector("[name=culture]").value;
      const gender = root.querySelector("[name=gender]").value || null;
      const count = Math.min(20, Math.max(1, Number(root.querySelector("[name=count]").value) || 10));
      const names = generateSet(culture, gender, `${Date.now()}-${Math.random()}`, count);
      results.innerHTML = names.map((n) => `
        <li><strong>${esc(n)}</strong>
          <button type="button" data-act="copy" data-name="${esc(n)}">Copy</button>
          <button type="button" data-act="save" data-name="${esc(n)}">Save</button>
          <button type="button" data-act="actor" data-name="${esc(n)}">Actor</button>
          <button type="button" data-act="journal" data-name="${esc(n)}">Journal</button>
        </li>`).join("") +
        `<li><button type="button" data-act="chat" data-names="${esc(names.join("|"))}">Post all to chat</button></li>`;
      results.dataset.culture = culture;
    });
    results.addEventListener("click", async (ev) => {
      const btn = ev.target.closest("button[data-act]");
      if (!btn) return;
      const { act, name } = btn.dataset;
      if (act === "copy") { await navigator.clipboard.writeText(name); ui.notifications.info(`Copied ${name}`); }
      if (act === "save") ui.notifications.info(await Bank.save(name) ? `Saved ${name}` : `${name} already in bank`);
      if (act === "actor") await createActor(name);
      if (act === "journal") await createJournal(name, results.dataset.culture);
      if (act === "chat") await postChat(btn.dataset.names.split("|"), results.dataset.culture);
    });
  }
}

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, "bank", {
    name: "Campaign name bank", scope: "world", config: false, type: Array, default: [],
  });
  game.settings.registerMenu(MODULE_ID, "openApp", {
    name: "DNDNAMER.Open", label: "DNDNAMER.Open", hint: "DNDNAMER.OpenHint",
    icon: "fas fa-dice-d20", type: DnDNamerApp, restricted: false,
  });
});

Hooks.once("ready", () => {
  // Macro / console API: game.dndnamer.generate("elf", "female", 5)
  game.dndnamer = {
    cultures: CULTURES, places: PLACES,
    generate: (culture = "elf", gender = null, count = 10) =>
      generateSet(culture, gender, `${Date.now()}-${Math.random()}`, Math.min(50, count)),
    open: () => new DnDNamerApp().render(true),
    bank: Bank, createActor, createJournal, postChat,
  };
  console.log(`DnDNamer | ready (${CULTURES.length} cultures, ${PLACES.length} places) — game.dndnamer.open() or Settings > DnDNamer`);
});
