// DnD Namer Foundry VTT module v0.3.0 (Foundry V12-V14 native ApplicationV2)
// System-agnostic: works in any world. 100% offline; engine runs locally with zero network calls.
import { RACES, generateSet } from "./engine.js";

const MODULE_ID = "dndnamer";
const PLACES = Object.keys(RACES).filter((k) => !!RACES[k]?.sep);
const CULTURES = Object.keys(RACES).filter((k) => !RACES[k]?.sep);
const label = (k) => RACES[k]?.label ?? k;
const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// GMs save to the shared world campaign bank; players save to their personal client bank
// so Save works cleanly for everyone without GM-permission errors.
const bankKey = () => (game.user?.isGM ? "bank" : "clientBank");

const Bank = {
  list: () => game.settings.get(MODULE_ID, bankKey()) ?? [],
  async save(name, note = "") {
    const key = bankKey();
    const rows = [...(game.settings.get(MODULE_ID, key) ?? [])];
    if (rows.some((r) => r.name.toLowerCase() === name.toLowerCase())) return false;
    rows.push({ name, note, by: game.user?.name ?? "User", at: new Date().toISOString() });
    await game.settings.set(MODULE_ID, key, rows);
    return true;
  },
  async remove(name) {
    const key = bankKey();
    const rows = (game.settings.get(MODULE_ID, key) ?? []).filter(
      (r) => r.name.toLowerCase() !== name.toLowerCase(),
    );
    await game.settings.set(MODULE_ID, key, rows);
  },
};

function canCreateActor() {
  if (typeof Actor?.canUserCreate === "function") return Actor.canUserCreate(game.user);
  return !!game.user?.isGM;
}

function canCreateJournal() {
  if (typeof JournalEntry?.canUserCreate === "function") return JournalEntry.canUserCreate(game.user);
  return !!game.user?.isGM;
}

async function createActor(name) {
  if (!canCreateActor()) return ui.notifications.warn("Only users with Actor creation permission can create Actors.");
  const types = game.documentTypes?.Actor ?? ["character"];
  const type = types.includes("npc") ? "npc" : types[0];
  const actor = await Actor.create({ name, type });
  ui.notifications.info(`Created Actor: ${name}`);
  return actor;
}

async function createJournal(name, cultureKey) {
  if (!canCreateJournal()) return ui.notifications.warn("You do not have permission to create Journal Entries.");
  const slug = cultureKey.replaceAll("_", "-");
  const content =
    `<h2>${esc(name)}</h2><p>${esc(label(cultureKey))} name generated with ` +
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
    content:
      `<div class="dndnamer-chat"><h3>${esc(label(cultureKey))} names</h3><ul>${list}</ul>` +
      `<p><a href="https://dndnamer.com/?utm_source=foundry&utm_medium=module">DnD Namer</a></p></div>`,
    speaker: { alias: "DnD Namer" },
  });
}

let DnDNamerApp;

function buildAppClass() {
  const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

  class DnDNamerAppV2 extends HandlebarsApplicationMixin(ApplicationV2) {
    static DEFAULT_OPTIONS = {
      id: "dndnamer-app",
      tag: "div",
      classes: ["dndnamer-window"],
      window: {
        title: "DNDNAMER.Title",
        icon: "fas fa-dice-d20",
        resizable: true,
      },
      position: {
        width: 480,
        height: "auto",
      },
      actions: {
        generate: DnDNamerAppV2.#onGenerate,
        copy: DnDNamerAppV2.#onCopy,
        save: DnDNamerAppV2.#onSave,
        actor: DnDNamerAppV2.#onActor,
        journal: DnDNamerAppV2.#onJournal,
        chat: DnDNamerAppV2.#onChat,
        removeBank: DnDNamerAppV2.#onRemoveBank,
      },
    };

    static PARTS = {
      main: {
        template: `modules/${MODULE_ID}/templates/app.hbs`,
      },
    };

    constructor(options = {}) {
      super(options);
      this._selectedCulture = "elf";
      this._selectedGender = "";
      this._selectedCount = 10;
      this._results = [];
    }

    async _prepareContext(options) {
      const context = await super._prepareContext(options);
      const isGM = !!game.user?.isGM;
      return {
        ...context,
        cultures: CULTURES.map((k) => ({ key: k, label: label(k), selected: k === this._selectedCulture })),
        places: PLACES.map((k) => ({ key: k, label: label(k), selected: k === this._selectedCulture })),
        gender: this._selectedGender,
        count: this._selectedCount,
        results: this._results,
        resultsJoined: this._results.join("|"),
        bank: Bank.list(),
        bankHeading: game.i18n.localize(isGM ? "DNDNAMER.Bank" : "DNDNAMER.PersonalBank"),
        canActor: canCreateActor(),
        canJournal: canCreateJournal(),
      };
    }

    static #onGenerate() {
      const root = this.element;
      this._selectedCulture = root.querySelector("[name=culture]")?.value || "elf";
      this._selectedGender = root.querySelector("[name=gender]")?.value || "";
      this._selectedCount = Math.min(20, Math.max(1, Number(root.querySelector("[name=count]")?.value) || 10));
      this._results = generateSet(
        this._selectedCulture,
        this._selectedGender || null,
        `${Date.now()}-${Math.random()}`,
        this._selectedCount,
      );
      this.render();
    }

    static async #onCopy(_event, target) {
      const name = target.dataset.name;
      if (!name) return;
      await navigator.clipboard.writeText(name);
      ui.notifications.info(`Copied ${name}`);
    }

    static async #onSave(_event, target) {
      const name = target.dataset.name;
      if (!name) return;
      const saved = await Bank.save(name);
      ui.notifications.info(saved ? `Saved ${name}` : `${name} already in bank`);
      if (saved) this.render();
    }

    static async #onRemoveBank(_event, target) {
      const name = target.dataset.name;
      if (!name) return;
      await Bank.remove(name);
      ui.notifications.info(`Removed ${name}`);
      this.render();
    }

    static async #onActor(_event, target) {
      if (target.dataset.name) await createActor(target.dataset.name);
    }

    static async #onJournal(_event, target) {
      if (target.dataset.name) await createJournal(target.dataset.name, this._selectedCulture);
    }

    static async #onChat(_event, target) {
      const names = (target.dataset.names || "").split("|").filter(Boolean);
      if (names.length) await postChat(names, this._selectedCulture);
    }
  }

  return DnDNamerAppV2;
}

Hooks.once("init", () => {
  DnDNamerApp = buildAppClass();

  game.settings.register(MODULE_ID, "bank", {
    name: "Campaign name bank",
    scope: "world",
    config: false,
    type: Array,
    default: [],
  });

  game.settings.register(MODULE_ID, "clientBank", {
    name: "Personal name bank",
    scope: "client",
    config: false,
    type: Array,
    default: [],
  });

  game.settings.registerMenu(MODULE_ID, "openApp", {
    name: "DNDNAMER.Open",
    label: "DNDNAMER.Open",
    hint: "DNDNAMER.OpenHint",
    icon: "fas fa-dice-d20",
    type: DnDNamerApp,
    restricted: false,
  });
});

Hooks.once("ready", () => {
  // Macro / console API: game.dndnamer.generate("elf", "female", 5)
  game.dndnamer = {
    cultures: CULTURES,
    places: PLACES,
    generate: (culture = "elf", gender = null, count = 10) =>
      generateSet(culture, gender, `${Date.now()}-${Math.random()}`, Math.min(50, count)),
    open: () => new DnDNamerApp().render({ force: true }),
    bank: Bank,
    createActor,
    createJournal,
    postChat,
  };
  console.log(`DnDNamer | ready (${CULTURES.length} cultures, ${PLACES.length} places) — game.dndnamer.open() or Settings > DnD Namer`);
});
