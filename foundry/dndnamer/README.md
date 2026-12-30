# DnD Namer — Fantasy Name Generator (Foundry VTT Module v0.3.0)

Native **ApplicationV2** module for Foundry VTT (**V12, V13, and V14**). Generate fantasy names inside Foundry from each tradition's documented phonetics: **73 character traditions** (Elf, High Elf, Wood Elf, Dwarf, Orc, Tiefling, Dragonborn, Human, Rogue, Cleric, Druid, Deity, and more) plus **16 place and item generators** (Tavern, Guild, City, Ship, Kingdom, Village, Dungeon, Castle, Forest, Mountain, Island, Temple, River, Magic Item, Fantasy World, and Fantasy Shop).

- **GMs** save favourites to the shared **world campaign name bank** and can create Actors, Journals, or post to chat.
- **Players** save favourites to their own **client personal name bank** (no GM-permission errors) and can copy names or post to chat; Actor and Journal buttons only display for users with permission to create them.

## Install

In Foundry VTT (V12–V14), open **Add-on Modules → Install Module** and paste the manifest URL:

```
https://dndnamer.com/foundry/module.json
```

## Usage

- Open via **Settings → DnD Namer**
- Or run a macro: `game.dndnamer.open()`
- Script API: `game.dndnamer.generate("tiefling", "female", 5)`

## Privacy & License

- **100% offline:** Names are generated locally with zero network requests and zero analytics.
- **System-agnostic:** Works in D&D 5e, Pathfinder 2e, and any other Foundry VTT game system.
- **License:** MIT License (see `LICENSE`).
- Full generators, meanings, and naming guides: https://dndnamer.com/foundry/

Unofficial fan tool, not affiliated with any game publisher.
