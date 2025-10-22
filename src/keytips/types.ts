/**
 * Core TypeScript interfaces and types for the KeyTips system
 */

// Command definition interface
export interface Command {
  id: string;
  path: string[];
  description: string;
  execute: (spreadInstance: any) => void;
  canExecute?: (spreadInstance: any) => boolean;
}

// KeyTips state management interface
export interface KeyTipsState {
  isActive: boolean;
  currentSequence: string[];
  availableCommands: Command[];
  spreadInstance: any;
  lastError?: string;
}

// Command execution context
export interface CommandContext {
  spreadInstance: any;
  activeSheet: any;
  selectedRange: any;
  clipboardData?: any;
}

// KeyTips Manager interface
export interface IKeyTipsManager {
  isActive: boolean;
  currentSequence: string[];
  availableKeys: string[];
  activate(): void;
  deactivate(): void;
  handleKeyPress(key: string): void;
  printValue(): void;
  executeCommand(commandPath: string[]): void;
}

// Command Registry interface
export interface ICommandRegistry {
  registerCommand(command: Command): void;
  getCommand(path: string[]): Command | null;
  getAvailableKeys(currentPath: string[]): string[];
  getAvailableKeysWithDescriptions(currentPath: string[]): Array<{key: string, description: string}>;
  getAllCommands(): Command[];
  hasValidContinuation(partialPath: string[]): boolean;
  getCommandsStartingWith(partialPath: string[]): Command[];
}

// Event Handler interface
export interface IKeyTipsEventHandler {
  attachListeners(): void;
  detachListeners(): void;
  handleKeyDown(event: KeyboardEvent): void;
  handleKeyUp(event: KeyboardEvent): void;
  handleClickOutside(event: MouseEvent): void;
}

// Error Handler interface
export interface IErrorHandler {
  handleInvalidSequence(sequence: string[]): void;
  handleCommandError(command: Command, error: Error): void;
  handleNoSelection(command: Command): void;
  showErrorFeedback(message: string): void;
}

// Key with description for display
export interface KeyWithDescription {
  key: string;
  description: string;
}

// UI Component Props interfaces
export interface KeyTipsOverlayProps {
  isActive: boolean;
  currentSequence: string[];
  availableKeys: string[];
  availableKeysWithDescriptions: KeyWithDescription[];
  onCancel: () => void;
}

export interface KeySequenceDisplayProps {
  sequence: string[];
  availableKeys: string[];
  availableKeysWithDescriptions: KeyWithDescription[];
}

// KeyTips Provider Props
export interface KeyTipsProviderProps {
  children: React.ReactNode;
  spreadInstance?: any;
}

// KeyTips Context interface
export interface KeyTipsContextType {
  state: KeyTipsState;
  manager: IKeyTipsManager;
  activate: () => void;
  deactivate: () => void;
  handleKeyPress: (key: string) => void;
}

// Error types
export enum KeyTipsErrorType {
  INVALID_SEQUENCE = 'INVALID_SEQUENCE',
  COMMAND_EXECUTION_ERROR = 'COMMAND_EXECUTION_ERROR',
  NO_SELECTION_ERROR = 'NO_SELECTION_ERROR',
  CLIPBOARD_ERROR = 'CLIPBOARD_ERROR'
}

export interface KeyTipsError {
  type: KeyTipsErrorType;
  message: string;
  command?: Command;
  sequence?: string[];
}

// Platform detection utility type
export type PlatformType = 'mac' | 'windows' | 'linux';

// Activation key type
export type ActivationKey = 'Alt' | 'Meta';