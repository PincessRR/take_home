# KeyTips System

This directory contains the complete KeyTips system implementation for the spreadsheet application.

## Structure

```
src/keytips/
├── README.md                    # This file
├── index.ts                     # Main export file
├── types.ts                     # TypeScript interfaces and types
├── constants.ts                 # System constants
├── components/                  # React UI components
│   ├── index.ts
│   ├── KeyTipsProvider.tsx      # Context provider
│   ├── KeyTipsOverlay.tsx       # Main overlay component
│   └── KeySequenceDisplay.tsx   # Key sequence display
├── core/                        # Core system classes
│   ├── index.ts
│   ├── KeyTipsManager.ts        # State management
│   ├── CommandRegistry.ts       # Command registration
│   └── KeyTipsEventHandler.ts   # Event handling
├── utils/                       # Utility functions
│   ├── index.ts
│   └── platform.ts              # Platform detection
├── commands/                    # Command implementations
│   ├── index.ts
│   └── defaultCommands.ts       # 5 core commands
└── __tests__/                   # Test files
    └── types.test.ts            # Infrastructure tests
```

## Core Components

### Types and Interfaces
- **Command**: Interface for command definitions
- **KeyTipsState**: State management interface
- **IKeyTipsManager**: Manager interface for state coordination
- **ICommandRegistry**: Registry interface for command organization
- **IKeyTipsEventHandler**: Event handling interface

### Constants
- **COMMAND_PATHS**: Key sequences for the 5 core commands
- **COMMAND_IDS**: Unique identifiers for commands
- **ACTIVATION_KEYS**: Platform-specific activation keys
- **ERROR_MESSAGES**: User-facing error messages

### Core Commands
1. **Paste Values** (Alt/Cmd + H + V + V)
2. **Border Bottom** (Alt/Cmd + H + B + B)
3. **Border Top** (Alt/Cmd + H + B + T)
4. **AutoFit Column** (Alt/Cmd + H + O + I)
5. **Sort Descending** (Alt/Cmd + A + S)

## Implementation Status

✅ **Task 1: Core Infrastructure** - COMPLETED
- TypeScript interfaces and types
- Command structure definitions
- Basic project structure
- Platform detection utilities
- Default command placeholders

⏳ **Upcoming Tasks**:
- Task 2: Command Registry implementation
- Task 3: Core command implementations
- Task 4: KeyTips Manager
- Task 5: Event handling system
- Task 6: UI components
- Task 7: React Context integration
- Task 8: Error handling
- Task 9: Comprehensive testing
- Task 10: Documentation

## Usage

```typescript
import { KeyTipsProvider, useKeyTips } from './keytips';

// Wrap your app with the provider
<KeyTipsProvider spreadInstance={spreadRef.current}>
  <YourApp />
</KeyTipsProvider>

// Use the hook in components
const { activate, deactivate, state } = useKeyTips();
```

## Testing

Run KeyTips-specific tests:
```bash
npm test -- --testPathPattern=keytips --watchAll=false
```

## Requirements Addressed

This infrastructure addresses the following requirements:
- **5.1**: Support for 100+ potential keytips through extensible architecture
- **5.2**: System handles new keytips without core system changes
- **5.3**: Clear documentation and structure for adding new keytips
- **5.4**: Automatic inclusion of new commands in visual feedback system