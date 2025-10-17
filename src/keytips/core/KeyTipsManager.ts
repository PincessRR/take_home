/**
 * KeyTipsManager
 * 
 * Central state management for KeyTips functionality.
 * Handles activation/deactivation, key sequence tracking, and command execution coordination.
 */

import { IKeyTipsManager, ICommandRegistry, KeyTipsState, KeyTipsError, KeyTipsErrorType } from '../types';
import { getActivationKey } from '../utils/platform';
import { ERROR_MESSAGES } from '../constants';

export class KeyTipsManager implements IKeyTipsManager {
  private state: KeyTipsState;
  private commandRegistry: ICommandRegistry;
  private errorCallback?: (error: KeyTipsError) => void;
  private stateChangeCallback?: (state: KeyTipsState) => void;

  constructor(
    commandRegistry: ICommandRegistry,
    spreadInstance?: any,
    errorCallback?: (error: KeyTipsError) => void,
    stateChangeCallback?: (state: KeyTipsState) => void
  ) {
    this.commandRegistry = commandRegistry;
    this.errorCallback = errorCallback;
    this.stateChangeCallback = stateChangeCallback;

    this.state = {
      isActive: false,
      currentSequence: [],
      availableCommands: [],
      spreadInstance: spreadInstance || null,
      lastError: undefined
    };
  }

  /**
   * Get the current activation state
   */
  get isActive(): boolean {
    return this.state.isActive;
  }

  /**
   * Get the current key sequence
   */
  get currentSequence(): string[] {
    return [...this.state.currentSequence];
  }

  /**
   * Get available keys for the current sequence
   */
  get availableKeys(): string[] {
    if (!this.state.isActive) {
      return [];
    }
    return this.commandRegistry.getAvailableKeys(this.state.currentSequence);
  }

  /**
   * Get available keys with descriptions for the current sequence
   */
  get availableKeysWithDescriptions(): Array<{key: string, description: string}> {
    if (!this.state.isActive) {
      return [];
    }
    return this.commandRegistry.getAvailableKeysWithDescriptions(this.state.currentSequence);
  }

  /**
   * Get the current state (read-only copy)
   */
  get currentState(): Readonly<KeyTipsState> {
    return {
      ...this.state,
      currentSequence: [...this.state.currentSequence],
      availableCommands: [...this.state.availableCommands]
    };
  }

  /**
   * Activate KeyTips mode
   */
  activate(): void {
    if (this.state.isActive) {
      // If already active, reset to initial state
      this.reset();
      return;
    }

    this.state.isActive = true;
    this.state.currentSequence = [];
    this.state.availableCommands = this.commandRegistry.getAllCommands();
    this.state.lastError = undefined;

    this.notifyStateChange();
  }

  printValue(): void {
    const sheet = this.state.spreadInstance.getActiveSheet();
    const selections = sheet.getSelections();
    const sel = selections[0]

    console.log(`selection row ${sel.row}, selection colum: ${sel.col}, value: ${sheet.getValue(sel.row, sel.col)}`)
  }

  /**
   * Deactivate KeyTips mode and reset state
   */
  deactivate(): void {
    if (!this.state.isActive) {
      return;
    }

    this.state.isActive = false;
    this.state.currentSequence = [];
    this.state.availableCommands = [];
    this.state.lastError = undefined;

    this.notifyStateChange();
  }

  /**
   * Handle a key press in KeyTips mode
   * @param key The pressed key
   */
  handleKeyPress(key: string): void {
    if (!this.state.isActive) {
      return;
    }

    // Handle escape key
    if (key === 'Escape') {
      this.deactivate();
      return;
    }

    // Normalize key to uppercase
    const normalizedKey = key.toUpperCase();

    // Check if this key is valid for the current sequence
    const availableKeys = this.availableKeys;
    if (!availableKeys.includes(normalizedKey)) {
      this.handleInvalidKey(normalizedKey);
      return;
    }

    // Add key to sequence
    const newSequence = [...this.state.currentSequence, normalizedKey];
    this.state.currentSequence = newSequence;

    // Check if we have a complete command
    const command = this.commandRegistry.getCommand(newSequence);
    if (command) {
      this.executeCommand(newSequence);
      return;
    }

    // Check if there are valid continuations
    if (!this.commandRegistry.hasValidContinuation(newSequence)) {
      this.handleInvalidSequence(newSequence);
      return;
    }

    // Update available commands for the new sequence
    this.state.availableCommands = this.commandRegistry.getCommandsStartingWith(newSequence);
    this.notifyStateChange();
  }

  /**
   * Execute a command by its path
   * @param commandPath The command path
   */
  executeCommand(commandPath: string[]): void {
    const command = this.commandRegistry.getCommand(commandPath);
    if (!command) {
      this.handleError({
        type: KeyTipsErrorType.INVALID_SEQUENCE,
        message: ERROR_MESSAGES.INVALID_SEQUENCE,
        sequence: commandPath
      });
      return;
    }

    try {
      // Check if command can be executed
      if (command.canExecute && !command.canExecute(this.state.spreadInstance)) {
        this.handleError({
          type: KeyTipsErrorType.NO_SELECTION_ERROR,
          message: ERROR_MESSAGES.NO_SELECTION,
          command
        });
        return;
      }

      // Execute the command
      command.execute(this.state.spreadInstance);

      // Deactivate KeyTips after successful execution
      this.deactivate();
    } catch (error) {
      this.handleError({
        type: KeyTipsErrorType.COMMAND_EXECUTION_ERROR,
        message: error instanceof Error ? error.message : ERROR_MESSAGES.COMMAND_FAILED,
        command,
        sequence: commandPath
      });
    }
  }

  /**
   * Update the SpreadJS instance
   * @param spreadInstance The new SpreadJS instance
   */
  updateSpreadInstance(spreadInstance: any): void {
    this.state.spreadInstance = spreadInstance;
    this.notifyStateChange();
  }

  /**
   * Get the activation key for the current platform
   */
  getActivationKey(): string {
    return getActivationKey();
  }

  /**
   * Check if a key sequence is valid (has continuations or is a complete command)
   * @param sequence The key sequence to check
   */
  isValidSequence(sequence: string[]): boolean {
    return this.commandRegistry.getCommand(sequence) !== null ||
      this.commandRegistry.hasValidContinuation(sequence);
  }

  /**
   * Reset KeyTips to initial active state (clear sequence but stay active)
   */
  private reset(): void {
    this.state.currentSequence = [];
    this.state.availableCommands = this.commandRegistry.getAllCommands();
    this.state.lastError = undefined;
    this.notifyStateChange();
  }

  /**
   * Handle an invalid key press
   * @param key The invalid key
   */
  private handleInvalidKey(key: string): void {
    this.handleError({
      type: KeyTipsErrorType.INVALID_SEQUENCE,
      message: `Invalid key '${key}'. ${ERROR_MESSAGES.INVALID_SEQUENCE}`,
      sequence: [...this.state.currentSequence, key]
    });
  }

  /**
   * Handle an invalid sequence
   * @param sequence The invalid sequence
   */
  private handleInvalidSequence(sequence: string[]): void {
    this.handleError({
      type: KeyTipsErrorType.INVALID_SEQUENCE,
      message: ERROR_MESSAGES.INVALID_SEQUENCE,
      sequence
    });
  }

  /**
   * Handle errors and update state
   * @param error The error to handle
   */
  private handleError(error: KeyTipsError): void {
    this.state.lastError = error.message;

    if (this.errorCallback) {
      this.errorCallback(error);
    }

    // For invalid sequences, stay in KeyTips mode but reset sequence
    if (error.type === KeyTipsErrorType.INVALID_SEQUENCE) {
      this.reset();
    } else {
      // For other errors, deactivate KeyTips
      this.deactivate();
    }
  }

  /**
   * Notify listeners of state changes
   */
  private notifyStateChange(): void {
    if (this.stateChangeCallback) {
      this.stateChangeCallback(this.currentState);
    }
  }
}