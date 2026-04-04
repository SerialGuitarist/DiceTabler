# Dice Tabler

An Obsidian plugin that converts markdown lists into optimized dice tables. Perfect for D&D and tabletop RPG content creators. This was a script written for DataView until I started using [Quartz](https://quartz.jzhao.xyz/), which doesn't play too well with this kind of dynamic DataView operations, so this provides a way to have the functionality hardcoded into the md files.

![demo](demo.gif)

## Features

- **Convert lists to dice tables** — Turn any markdown list into a properly formatted dice table
- **Intelligent dice selection** — Automatically picks the best single die or dice pair combination to minimize "Roll again" entries
- **Smart retabling** — Update tables by adding new items, then retable to recalculate the optimal dice configuration
- **Flexible list support** — Works with both dash (`- item`) and numbered (`1. item`) list formats
- **Bidirectional conversion** — Convert tables back to simple markdown lists

## Usage

Select a list in your note and run one of these commands:

### Turn into a Dice Table
**Command:** `Dice Tabler: Turn into a dice table`

Converts a markdown list into an optimized dice table.

Example:
```
- Dragon encounter
- Goblin ambush
- Treasure discovery
```

Becomes:
```
d4
- 1. Dragon encounter
- 2. Goblin ambush
- 3. Treasure discovery
- 4. Roll again
```

For larger lists, it uses multiple dice (e.g., `d6, d8`):
```
d6, d6
- 1-1. Item
- 1-2. Item
...
```

### Update Table with New Items
Add new items directly to the table entries (replacing "Roll again" entries), then run the command again to retable with the optimal dice configuration.

### Convert Back to List
**Command:** `Dice Tabler: Convert table back to list`

Converts a dice table back into a simple markdown list with dashes, removing all indices and "Roll again" placeholders.

## How It Works

The plugin evaluates both single dice (d4, d6, d8, d10, d12, d20) and dice pairs to find the configuration that minimizes wasted slots ("Roll again" entries). This ensures your tables are as efficient as possible.

For example, 13 items will use `2d4` (16 slots, 3 wasted) instead of `d20` (20 slots, 7 wasted).

## Installation

1. Download or clone this repository into your Obsidian vault's `.obsidian/plugins/` folder
2. Enable the plugin in Obsidian Settings → Community plugins
