# KeyTips System - Adding New Commands

This guide explains how to add new keytip commands to the KeyTips system.

## Overview

The KeyTips system provides keyboard shortcuts for SpreadJS operations using sequential key presses. Users activate keytips with Alt (Windows/Linux) or Cmd (Mac), then type a sequence of keys to execute commands.

## Architecture

The system consists of several key components:

- **Command Registry**: Manages command registration and lookup
- **KeyTips Manager**: Handles state and command execution
- **Event Handler**: Processes keyboard input
- **UI Components**: Display available keys and current sequence
- **Commands**: Individual command implementations

## Adding a New Command

### Step 1: Define Your Command

Create a command object that implements the `Command` interface:

```typescript
import { Command } from '../types';

const myNewCommand: Command = {
  id: 'my-new-command',           // Unique identifier
  path: ['H', 'M', 'N'],          // Key sequence to trigger
  description: 'My New Command',   // User-friendly description
  execute: (spreadInstance) => {
    // Your command implementation
  },
  canExecute: (spreadInstance) => {
    // Optional: return true if command can execute
    return true;
  }
};
```

### Step 2: Implement the Execute Function

The execute function receives the SpreadJS workbook instance:

```typescript
const execute = (spreadInstance: any): void => {
  try {
    const sheet = spreadInstance.getActiveSheet();
    const selections = sheet.getSelections();

    // Check if user has selected cells
    if (!selections || selections.length === 0) {
      throw new Error('Please select cells to perform this action.');
    }

    const selection = selections[0];
    
    // Your SpreadJS operations here
    // Example: Set cell background color
    const range = sheet.getRange(
      selection.row, 
      selection.col, 
      selection.rowCount, 
      selection.colCount
    );
    range.backColor('#ffff00'); // Yellow background
    
  } catch (error) {
    console.error('Command failed:', error);
    throw error;
  }
};
```

### Step 3: Add Optional Validation

Implement `canExecute` to enable/disable the command based on current state:

```typescript
const canExecute = (spreadInstance: any): boolean => {
  const sheet = spreadInstance.getActiveSheet();
  const selections = sheet.getSelections();
  
  // Only enable if cells are selected
  return selections && selections.length > 0;
};
```

### Step 4: Choose a Key Sequence

Key sequences should be intuitive and not conflict with existing commands. Current sequences:

- `['H', 'V', 'V']` - Paste Values
- `['H', 'B', 'B']` - Border Bottom  
- `['H', 'B', 'T']` - Border Top
- `['H', 'O', 'I']` - AutoFit Column
- `['A', 'S']` - Sort Descending

Guidelines for key sequences:
- Use logical mnemonics (H for Home tab, B for Border, etc.)
- Keep sequences 2-3 keys long
- Avoid conflicts with existing sequences
- Consider grouping related commands under the same prefix

### Step 5: Register Your Command

Add your command to the default commands or create a separate registration:

**Option A: Add to defaultCommands.ts**

```typescript
// In src/keytips/commands/defaultCommands.ts
export const createDefaultCommands = (): Command[] => {
  return [
    // ... existing commands
    {
      id: 'highlight-cells',
      path: ['H', 'H', 'C'],
      description: 'Highlight Cells',
      execute: highlightCellsCommand,
      canExecute: (spreadInstance) => {
        const sheet = spreadInstance.getActiveSheet();
        const selections = sheet.getSelections();
        return selections && selections.length > 0;
      }
    }
  ];
};
```

**Option B: Register dynamically**

```typescript
// In your application code
import { useKeyTips } from './keytips';

const MyComponent = () => {
  const { manager } = useKeyTips();
  
  useEffect(() => {
    manager.commandRegistry.registerCommand(myNewCommand);
  }, []);
  
  return <div>...</div>;
};
```

## Command Examples

### Simple Cell Operation

```typescript
const setBoldCommand = (spreadInstance: any): void => {
  const sheet = spreadInstance.getActiveSheet();
  const selections = sheet.getSelections();
  
  if (selections && selections.length > 0) {
    const selection = selections[0];
    const range = sheet.getRange(
      selection.row, 
      selection.col, 
      selection.rowCount, 
      selection.colCount
    );
    
    // Toggle bold formatting
    const currentFont = range.font();
    range.font(`${currentFont.split(' ')[0]} bold ${currentFont.split(' ').slice(2).join(' ')}`);
  }
};
```

### Working with Cell Values

```typescript
const sumSelectedCommand = (spreadInstance: any): void => {
  const sheet = spreadInstance.getActiveSheet();
  const selections = sheet.getSelections();
  
  if (selections && selections.length > 0) {
    const selection = selections[0];
    let sum = 0;
    
    // Calculate sum of selected cells
    for (let row = selection.row; row < selection.row + selection.rowCount; row++) {
      for (let col = selection.col; col < selection.col + selection.colCount; col++) {
        const value = sheet.getValue(row, col);
        if (typeof value === 'number') {
          sum += value;
        }
      }
    }
    
    // Display result (you might want to show this in a status bar or dialog)
    console.log(`Sum: ${sum}`);
  }
};
```

### Multi-step Operations

```typescript
const formatAsTableCommand = (spreadInstance: any): void => {
  const sheet = spreadInstance.getActiveSheet();
  const selections = sheet.getSelections();
  
  if (selections && selections.length > 0) {
    const selection = selections[0];
    const range = sheet.getRange(
      selection.row, 
      selection.col, 
      selection.rowCount, 
      selection.colCount
    );
    
    // Add borders
    range.setBorder(
      new GC.Spread.Sheets.LineBorder('#000000', GC.Spread.Sheets.LineStyle.thin),
      { all: true }
    );
    
    // Format header row
    if (selection.rowCount > 1) {
      const headerRange = sheet.getRange(selection.row, selection.col, 1, selection.colCount);
      headerRange.backColor('#f0f0f0');
      headerRange.font('bold 12pt Arial');
    }
  }
};
```

## Best Practices

### Error Handling

Always wrap your command logic in try-catch blocks:

```typescript
const execute = (spreadInstance: any): void => {
  try {
    // Your command logic
  } catch (error) {
    console.error('Command failed:', error);
    throw error; // Re-throw to trigger error UI
  }
};
```

### Performance

For operations on large ranges, consider:

- Batch operations when possible
- Use `sheet.suspendPaint()` and `sheet.resumePaint()` for multiple changes
- Validate selection size before processing

### User Experience

- Provide clear, descriptive command names
- Use logical key sequences
- Implement `canExecute` to prevent invalid operations
- Consider adding visual feedback for long-running operations

### Testing

Create unit tests for your commands:

```typescript
// In __tests__/myCommand.test.ts
import { myNewCommand } from '../commands/myCommands';

describe('My New Command', () => {
  it('should execute successfully with valid selection', () => {
    const mockSpread = createMockSpreadInstance();
    expect(() => myNewCommand.execute(mockSpread)).not.toThrow();
  });
  
  it('should validate selection exists', () => {
    const mockSpread = createMockSpreadInstanceNoSelection();
    expect(myNewCommand.canExecute(mockSpread)).toBe(false);
  });
});
```

## Constants and Configuration

Add your command constants to `constants.ts`:

```typescript
// Add to COMMAND_PATHS
export const COMMAND_PATHS = {
  // ... existing paths
  MY_NEW_COMMAND: ['H', 'M', 'N']
};

// Add to COMMAND_IDS  
export const COMMAND_IDS = {
  // ... existing IDs
  MY_NEW_COMMAND: 'my-new-command'
} as const;
```

## Debugging

Use the browser console to debug command execution:

1. Activate keytips (Alt/Cmd)
2. Open browser dev tools
3. Check console for error messages
4. Use `manager.printValue()` to inspect current state

## Common SpreadJS Operations

Here are some frequently used SpreadJS operations for commands:

```typescript
// Get/Set cell values
const value = sheet.getValue(row, col);
sheet.setValue(row, col, newValue);

// Formatting
range.backColor('#ff0000');
range.foreColor('#ffffff');
range.font('bold 12pt Arial');

// Borders
range.setBorder(borderStyle, { top: true, bottom: true });

// Column/Row operations
sheet.autoFitColumn(col);
sheet.autoFitRow(row);
sheet.setColumnWidth(col, width);
sheet.setRowHeight(row, height);

// Selection
const selections = sheet.getSelections();
sheet.setSelection(row, col, rowCount, colCount);
```

This guide should help you successfully add new keytip commands to the system. Remember to test thoroughly and follow the established patterns for consistency.