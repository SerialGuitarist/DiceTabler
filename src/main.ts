import {App, Editor, MarkdownView, Notice, Plugin} from 'obsidian';

export default class DiceTabler extends Plugin {

	printTable(data: string[]): string {
		let target = data.length
		let dice = [4, 6, 8, 10, 12, 20]
		let output = ""
		
		let bestOption: { type: 'single' | 'pair', dice: number | [number, number], rollAgain: number } = {
			type: 'single',
			dice: 20,
			rollAgain: Infinity
		}
		
		// Check single dice
		for (const die of dice) {
			if (die >= target) {
				let rollAgainCount = die - target
				if (rollAgainCount < bestOption.rollAgain) {
					bestOption = { type: 'single', dice: die, rollAgain: rollAgainCount }
				}
			}
		}
		
		// Check dice pairs
		for (const die1 of dice) {
			for (const die2 of dice) {
				let totalSlots = die1 * die2 
				if (totalSlots >= target) {
					let rollAgainCount = totalSlots - target
					if (rollAgainCount < bestOption.rollAgain) {
						bestOption = { type: 'pair', dice: [die1, die2], rollAgain: rollAgainCount }
					}
				}
			}
		}
		
		// Generate table based on best option
		if (bestOption.type === 'single') {
			let d = bestOption.dice as number
			output += `d${d}\n`
			for (let i = 0; i < d; i++) {
				let addition = data[i] == undefined ? "Roll again" : data[i]
				output += `- ${i+1}. ${addition}\n`
			}
		} else {
			let dice_pair = bestOption.dice as [number, number]
			let d1 = dice_pair[0]
			let d2 = dice_pair[1]
			
			output += `d${d1}, d${d2}\n`
			
			for (let i = 0; i < d1; i++) {
				for (let j = 0; j < d2; j++) {
					let addition = data[i*d2+j] == undefined ? "Roll again" : data[i*d2+j]
					output += `- ${i+1}-${j+1}. ${addition}\n`
				}
			}
		}

		return output
	}

	extractListItems(lines: string[], filterRollAgain: boolean = false): string[] {
		const items: string[] = []
		
		for (const line of lines) {
			// Match lines starting with "- " or number patterns like "1. ", "1) "
			const dashMatch = line.match(/^\s*-\s+(.+)/)
			const numberMatch = line.match(/^\s*\d+[.)]\s+(.+)/)
			
			let item: string | null = null
			if (dashMatch) {
				item = dashMatch[1]
			} else if (numberMatch) {
				item = numberMatch[1]
			}
			
			// Strip table indices like "1." or "1-1. " from the beginning
			if (item) {
				item = item.replace(/^\d+(-\d+)?\.?\s+/, '')
			}
			
			// Filter out "Roll again" entries if requested
			if (item && (!filterRollAgain || item.trim() !== "Roll again")) {
				items.push(item)
			}
		}
		
		return items
	}

	isAlreadyTableFormat(lines: string[]): boolean {
		// Check if first line is a dice notation like "d4", "d6, d20", etc.
		if (lines.length === 0) return false
		const firstLine = lines[0].trim()
		return /^d\d+/.test(firstLine)
	}

	async onload() {
		// This creates an icon in the left ribbon.
		this.addRibbonIcon('dice', 'Sample', (evt: MouseEvent) => {
			// Called when the user clicks the icon.
			new Notice('This is a notice!');
		});

		// This adds an editor command that can perform some operation on the current editor instance
		this.addCommand({
			id: 'dice-tabler-replace-selection',
			name: 'Turn list into a dice table',
			editorCallback: (editor: Editor, view: MarkdownView) => {
				const selections = editor.listSelections();
				const selection = selections[0];
				const startLine = Math.min(selection.anchor.line, selection.head.line);
				const endLine = Math.max(selection.anchor.line, selection.head.line);

				// Get all lines from start to end (inclusive)
				const lines: string[] = [];
				for (let i = startLine; i <= endLine; i++) {
					lines.push(editor.getLine(i));
				}

				let items: string[] = [];

				// Check if already converted
				if (this.isAlreadyTableFormat(lines)) {
					// Extract items from existing table, filtering out "Roll again" entries
					items = this.extractListItems(lines, true);
					if (items.length === 0) {
						new Notice('No items found in table (all entries were "Roll again").');
						return;
					}
				} else {
					// Extract list items (supports both "- item" and "1. item" formats)
					items = this.extractListItems(lines, false);
					if (items.length === 0) {
						new Notice('No valid list items found. Use "- item" or "1. item" format.');
						return;
					}
				}

				// Generate dice table
				const newText = this.printTable(items);

				// Replace the selection
				editor.replaceRange(newText, 
					{ line: startLine, ch: 0 }, 
					{ line: endLine, ch: editor.getLine(endLine).length }
				);

				new Notice(`Converted ${items.length} items into a dice table!`);
			}
		});

		// Command to convert dice table back to markdown list
		this.addCommand({
			id: 'dice-tabler-to-list',
			name: 'Convert table back to list',
			editorCallback: (editor: Editor, view: MarkdownView) => {
				const selections = editor.listSelections();
				const selection = selections[0];
				const startLine = Math.min(selection.anchor.line, selection.head.line);
				const endLine = Math.max(selection.anchor.line, selection.head.line);

				// Get all lines from start to end (inclusive)
				const lines: string[] = [];
				for (let i = startLine; i <= endLine; i++) {
					lines.push(editor.getLine(i));
				}

				// Check if it's a table format
				if (!this.isAlreadyTableFormat(lines)) {
					new Notice('This is not a dice table format. Select a table to convert back to a list.');
					return;
				}

				// Extract items, filtering out "Roll again" entries
				const items = this.extractListItems(lines, true);
				if (items.length === 0) {
					new Notice('No items found in table (all entries were "Roll again").');
					return;
				}

				// Convert to simple markdown list
				const newText = items.map(item => `- ${item}`).join('\n');

				// Replace the selection
				editor.replaceRange(newText, 
					{ line: startLine, ch: 0 }, 
					{ line: endLine, ch: editor.getLine(endLine).length }
				);

				new Notice(`Converted table back to markdown list with ${items.length} items!`);
			}
		});
	}

	onunload() {
	}

}
