# KeyTips System Design Document

## Overview

The KeyTips system is a keyboard-driven command interface that allows users to execute spreadsheet operations through sequential keyboard shortcuts. The system integrates with the existing SpreadJS-based React application to provide Excel-like KeyTips functionality.

The design follows a modular architecture with clear separation of concerns:
- **KeyTips Manager**: Core state management and command routing
- **Command Registry**: Extensible command definition and registration
- **UI Components**: Visual feedback and overlay system
- **Event Handlers**: Keyboard event capture and processing
- **SpreadJS Integration**: Direct integration with the spreadsheet library

## Architecture

### High-Level Architecture

```mermaid
graph TB
    A[App Component] --> B[KeyTips Provider]
    B --> C[KeyTips Manager]
    B --> D[KeyTips UI Overlay]
    C --> E[Command Registry]
    C --> F[Event Handler]
    F --> G[SpreadJS Instance]
    E --> H[Command Implementations]
    H --> G
```

### Component Hierarchy

```
App
├── KeyTipsProvider (Context Provider)
│   ├── KeyTipsManager (State Management)
│   ├── KeyTipsOverlay (Visual Feedback)
│   └── SpreadSheets (Existing Component)
```

## Components and Interfaces

### 1. KeyTips Manager

**Purpose**: Central state management for KeyTips functionality

**Interface**:
```typescript
interface KeyTipsManager {
  isActive: boolean;
  currentSequence: string[];
  availableKeys: string[];
  activate(): void;
  deactivate(): void;
  handleKeyPress(key: string): void;
  executeCommand(commandPath: string[]): void;
}
```

**Responsibilities**:
- Track KeyTips activation state
- Manage current key sequence
- Coordinate with Command Registry
- Handle command execution
- Manage visual feedback state

### 2. Command Registry

**Purpose**: Extensible system for registering and organizing commands

**Interface**:
```typescript
interface Command {
  id: string;
  path: string[];
  description: string;
  execute: (spreadInstance: any) => void;
  canExecute?: (spreadInstance: any) => boolean;
}

interface CommandRegistry {
  registerCommand(command: Command): void;
  getCommand(path: string[]): Command | null;
  getAvailableKeys(currentPath: string[]): string[];
  getAllCommands(): Command[];
}
```

**Command Structure**:
```typescript
const commands: Command[] = [
  {
    id: 'paste-values',
    path: ['H', 'V', 'V'],
    description: 'Paste Values',
    execute: (spread) => { /* implementation */ }
  },
  {
    id: 'border-bottom',
    path: ['H', 'B', 'B'],
    description: 'Border Bottom',
    execute: (spread) => { /* implementation */ }
  }
  // ... other commands
];
```

### 3. KeyTips UI Components

**KeyTipsOverlay Component**:
```typescript
interface KeyTipsOverlayProps {
  isActive: boolean;
  currentSequence: string[];
  availableKeys: string[];
  onCancel: () => void;
}
```

**KeySequenceDisplay Component**:
```typescript
interface KeySequenceDisplayProps {
  sequence: string[];
  availableKeys: string[];
}
```

### 4. Event Handler System

**Purpose**: Capture and process keyboard events

**Interface**:
```typescript
interface KeyTipsEventHandler {
  attachListeners(): void;
  detachListeners(): void;
  handleKeyDown(event: KeyboardEvent): void;
  handleKeyUp(event: KeyboardEvent): void;
  handleClickOutside(event: MouseEvent): void;
}
```

## Data Models

### KeyTips State

```typescript
interface KeyTipsState {
  isActive: boolean;
  currentSequence: string[];
  availableCommands: Command[];
  spreadInstance: any;
  lastError?: string;
}
```

### Command Execution Context

```typescript
interface CommandContext {
  spreadInstance: any;
  activeSheet: any;
  selectedRange: any;
  clipboardData?: any;
}
```

## Error Handling

### Error Types

1. **Invalid Key Sequence**: User presses a key that doesn't match any command path
2. **Command Execution Error**: Command fails during execution
3. **No Selection Error**: Command requires selection but none exists
4. **Clipboard Error**: Paste operation fails due to clipboard issues

### Error Handling Strategy

```typescript
interface ErrorHandler {
  handleInvalidSequence(sequence: string[]): void;
  handleCommandError(command: Command, error: Error): void;
  handleNoSelection(command: Command): void;
  showErrorFeedback(message: string): void;
}
```

**Error Recovery**:
- Invalid sequences: Show feedback, remain in KeyTips mode
- Command errors: Show error message, exit KeyTips mode
- No selection: Show appropriate message based on command requirements

## Testing Strategy

### Unit Tests

1. **KeyTips Manager Tests**
   - State transitions (activate/deactivate)
   - Key sequence handling
   - Command execution flow

2. **Command Registry Tests**
   - Command registration
   - Path matching
   - Available keys calculation

3. **Individual Command Tests**
   - Each of the 5 core commands
   - Edge cases (no selection, invalid data)
   - SpreadJS integration

### Integration Tests

1. **End-to-End KeyTips Flow**
   - Full key sequence execution
   - Visual feedback validation
   - Cancellation scenarios

2. **SpreadJS Integration**
   - Command execution on actual spreadsheet
   - Data validation after operations
   - Multiple command sequences

### Component Tests

1. **UI Component Tests**
   - Overlay rendering
   - Key sequence display
   - Event handling

2. **Event Handler Tests**
   - Keyboard event capture
   - Click-outside detection
   - Event cleanup

## Implementation Details

### Platform Detection

```typescript
const getActivationKey = (): string => {
  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  return isMac ? 'Meta' : 'Alt';
};
```

### Command Implementations

Each command will be implemented as a separate function that receives the SpreadJS instance:

```typescript
const pasteValuesCommand = (spread: any) => {
  const sheet = spread.getActiveSheet();
  const selection = sheet.getSelections()[0];
  // Implementation using SpreadJS API
};
```

### Visual Feedback System

- **Overlay Position**: Fixed position overlay showing current sequence
- **Available Keys**: Dynamic display of next available keys
- **Animation**: Smooth transitions for activation/deactivation
- **Accessibility**: ARIA labels and keyboard navigation support

### Performance Considerations

1. **Event Throttling**: Prevent rapid key press issues
2. **Command Caching**: Cache command lookups for performance
3. **Lazy Loading**: Load command implementations on demand
4. **Memory Management**: Proper cleanup of event listeners

### Extensibility Design

The system is designed to easily support 100+ commands:

1. **Hierarchical Command Structure**: Commands organized in a tree structure
2. **Dynamic Registration**: Commands can be registered at runtime
3. **Plugin Architecture**: Commands can be loaded as separate modules
4. **Configuration-Driven**: Command definitions can be loaded from configuration

### Integration Points

1. **SpreadJS API Integration**: Direct calls to SpreadJS methods
2. **React Context**: State management through React Context
3. **Event System**: Global keyboard event handling
4. **CSS Styling**: Overlay and visual feedback styling