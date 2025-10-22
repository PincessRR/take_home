/**
 * KeyTips System - Main export file
 * 
 * This file exports all the public interfaces and components
 * of the KeyTips system for easy importing.
 */

// Export all types and interfaces
export * from './types';

// Export core components (will be implemented in subsequent tasks)
export { KeyTipsProvider } from './components/KeyTipsProvider';
export { KeyTipsOverlay } from './components/KeyTipsOverlay';
export { KeySequenceDisplay } from './components/KeySequenceDisplay';

// Export core classes (will be implemented in subsequent tasks)
export { KeyTipsManager } from './core/KeyTipsManager';
export { CommandRegistry } from './core/CommandRegistry';
export { KeyTipsEventHandler } from './core/KeyTipsEventHandler';

// Export utilities (will be implemented in subsequent tasks)
export { getActivationKey, getPlatform } from './utils/platform';
export { createDefaultCommands } from './commands/defaultCommands';