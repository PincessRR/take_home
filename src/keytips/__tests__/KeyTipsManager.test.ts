/**
 * KeyTipsManager Unit Tests
 * 
 * Tests for state transitions, key sequence handling, and command execution coordination.
 */

import { KeyTipsManager } from '../core/KeyTipsManager';
import { CommandRegistry } from '../core/CommandRegistry';
import { Command, KeyTipsError, KeyTipsErrorType, KeyTipsState } from '../types';
import { ERROR_MESSAGES } from '../constants';

// Mock platform detection
jest.mock('../utils/platform', () => ({
  getActivationKey: () => 'Alt',
  getPlatform: () => 'windows'
}));

describe('KeyTipsManager', () => {
  let manager: KeyTipsManager;
  let registry: CommandRegistry;
  let mockSpreadInstance: any;
  let errorCallback: jest.Mock;
  let stateChangeCallback: jest.Mock;

  // Test commands
  const testCommands: Command[] = [
    {
      id: 'paste-values',
      path: ['H', 'V', 'V'],
      description: 'Paste Values',
      execute: jest.fn()
    },
    {
      id: 'border-bottom',
      path: ['H', 'B', 'B'],
      description: 'Border Bottom',
      execute: jest.fn()
    },
    {
      id: 'border-top',
      path: ['H', 'B', 'T'],
      description: 'Border Top',
      execute: jest.fn()
    },
    {
      id: 'autofit-column',
      path: ['H', 'O', 'I'],
      description: 'AutoFit Column',
      execute: jest.fn()
    },
    {
      id: 'sort-desc',
      path: ['A', 'S'],
      description: 'Sort Descending',
      execute: jest.fn()
    }
  ];

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    
    // Create fresh instances
    registry = new CommandRegistry();
    mockSpreadInstance = {
      getActiveSheet: jest.fn(),
      getSelections: jest.fn()
    };
    errorCallback = jest.fn();
    stateChangeCallback = jest.fn();

    // Register test commands
    testCommands.forEach(cmd => registry.registerCommand(cmd));

    // Create manager
    manager = new KeyTipsManager(
      registry,
      mockSpreadInstance,
      errorCallback,
      stateChangeCallback
    );
  });

  describe('Initial State', () => {
    it('should start in inactive state', () => {
      expect(manager.isActive).toBe(false);
      expect(manager.currentSequence).toEqual([]);
      expect(manager.availableKeys).toEqual([]);
    });

    it('should have correct initial state properties', () => {
      const state = manager.currentState;
      expect(state.isActive).toBe(false);
      expect(state.currentSequence).toEqual([]);
      expect(state.availableCommands).toEqual([]);
      expect(state.spreadInstance).toBe(mockSpreadInstance);
      expect(state.lastError).toBeUndefined();
    });
  });

  describe('Activation and Deactivation', () => {
    it('should activate KeyTips mode', () => {
      manager.activate();
      
      expect(manager.isActive).toBe(true);
      expect(manager.currentSequence).toEqual([]);
      expect(manager.availableKeys).toEqual(['A', 'H']);
      expect(stateChangeCallback).toHaveBeenCalledWith(
        expect.objectContaining({ isActive: true })
      );
    });

    it('should deactivate KeyTips mode', () => {
      manager.activate();
      manager.deactivate();
      
      expect(manager.isActive).toBe(false);
      expect(manager.currentSequence).toEqual([]);
      expect(manager.availableKeys).toEqual([]);
      expect(stateChangeCallback).toHaveBeenCalledWith(
        expect.objectContaining({ isActive: false })
      );
    });

    it('should reset when activating while already active', () => {
      manager.activate();
      manager.handleKeyPress('H');
      
      expect(manager.currentSequence).toEqual(['H']);
      
      manager.activate(); // Activate again
      
      expect(manager.isActive).toBe(true);
      expect(manager.currentSequence).toEqual([]); // Should reset
    });

    it('should do nothing when deactivating while inactive', () => {
      const initialCallCount = stateChangeCallback.mock.calls.length;
      manager.deactivate();
      
      expect(stateChangeCallback).toHaveBeenCalledTimes(initialCallCount);
    });
  });

  describe('Key Sequence Handling', () => {
    beforeEach(() => {
      manager.activate();
    });

    it('should handle valid key presses', () => {
      manager.handleKeyPress('H');
      
      expect(manager.currentSequence).toEqual(['H']);
      expect(manager.availableKeys).toEqual(['B', 'O', 'V']);
      expect(stateChangeCallback).toHaveBeenCalled();
    });

    it('should handle case-insensitive key presses', () => {
      manager.handleKeyPress('h');
      
      expect(manager.currentSequence).toEqual(['H']);
    });

    it('should handle multi-key sequences', () => {
      manager.handleKeyPress('H');
      manager.handleKeyPress('V');
      
      expect(manager.currentSequence).toEqual(['H', 'V']);
      expect(manager.availableKeys).toEqual(['V']);
    });

    it('should ignore key presses when inactive', () => {
      manager.deactivate();
      manager.handleKeyPress('H');
      
      expect(manager.currentSequence).toEqual([]);
      expect(manager.isActive).toBe(false);
    });

    it('should handle escape key to deactivate', () => {
      manager.handleKeyPress('H');
      manager.handleKeyPress('Escape');
      
      expect(manager.isActive).toBe(false);
      expect(manager.currentSequence).toEqual([]);
    });

    it('should handle invalid keys', () => {
      manager.handleKeyPress('X'); // Invalid key
      
      expect(errorCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          type: KeyTipsErrorType.INVALID_SEQUENCE,
          message: expect.stringContaining("Invalid key 'X'")
        })
      );
      expect(manager.currentSequence).toEqual([]); // Should reset
      expect(manager.isActive).toBe(true); // Should stay active
    });

    it('should handle invalid sequences', () => {
      manager.handleKeyPress('H');
      manager.handleKeyPress('X'); // Invalid continuation
      
      expect(errorCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          type: KeyTipsErrorType.INVALID_SEQUENCE
        })
      );
    });
  });

  describe('Command Execution', () => {
    beforeEach(() => {
      manager.activate();
    });

    it('should execute complete command sequences', () => {
      const pasteCommand = testCommands[0];
      
      manager.handleKeyPress('H');
      manager.handleKeyPress('V');
      manager.handleKeyPress('V');
      
      expect(pasteCommand.execute).toHaveBeenCalledWith(mockSpreadInstance);
      expect(manager.isActive).toBe(false); // Should deactivate after execution
    });

    it('should execute short command sequences', () => {
      const sortCommand = testCommands[4]; // Sort command is now at index 4
      
      manager.handleKeyPress('A');
      manager.handleKeyPress('S');
      
      expect(sortCommand.execute).toHaveBeenCalledWith(mockSpreadInstance);
      expect(manager.isActive).toBe(false);
    });

    it('should handle command execution errors', () => {
      const errorCommand: Command = {
        id: 'error-command',
        path: ['E'],
        description: 'Error Command',
        execute: jest.fn(() => { throw new Error('Test error'); })
      };
      
      registry.registerCommand(errorCommand);
      manager.activate();
      
      manager.handleKeyPress('E');
      
      expect(errorCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          type: KeyTipsErrorType.COMMAND_EXECUTION_ERROR,
          message: 'Test error',
          command: errorCommand
        })
      );
      expect(manager.isActive).toBe(false); // Should deactivate on error
    });

    it('should check canExecute before execution', () => {
      const conditionalCommand: Command = {
        id: 'conditional-command',
        path: ['C'],
        description: 'Conditional Command',
        execute: jest.fn(),
        canExecute: jest.fn(() => false)
      };
      
      registry.registerCommand(conditionalCommand);
      manager.activate();
      
      manager.handleKeyPress('C');
      
      expect(conditionalCommand.canExecute).toHaveBeenCalledWith(mockSpreadInstance);
      expect(conditionalCommand.execute).not.toHaveBeenCalled();
      expect(errorCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          type: KeyTipsErrorType.NO_SELECTION_ERROR,
          message: ERROR_MESSAGES.NO_SELECTION
        })
      );
    });

    it('should execute command directly by path', () => {
      const command = testCommands[0];
      
      manager.executeCommand(['H', 'V', 'V']);
      
      expect(command.execute).toHaveBeenCalledWith(mockSpreadInstance);
    });

    it('should handle invalid command paths in direct execution', () => {
      manager.executeCommand(['X', 'Y', 'Z']);
      
      expect(errorCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          type: KeyTipsErrorType.INVALID_SEQUENCE,
          sequence: ['X', 'Y', 'Z']
        })
      );
    });
  });

  describe('State Management', () => {
    it('should provide read-only state copy', () => {
      manager.activate();
      const state1 = manager.currentState;
      const state2 = manager.currentState;
      
      expect(state1).not.toBe(state2); // Different objects
      expect(state1).toEqual(state2); // Same content
    });

    it('should update spread instance', () => {
      const newSpreadInstance = { test: 'new' };
      
      manager.updateSpreadInstance(newSpreadInstance);
      
      expect(manager.currentState.spreadInstance).toBe(newSpreadInstance);
      expect(stateChangeCallback).toHaveBeenCalled();
    });

    it('should track available commands correctly', () => {
      manager.activate();
      
      expect(manager.currentState.availableCommands).toHaveLength(5);
      
      manager.handleKeyPress('H');
      
      const availableCommands = manager.currentState.availableCommands;
      expect(availableCommands).toHaveLength(4); // H-V-V, H-B-B, H-B-T, H-O-I
      expect(availableCommands.every(cmd => cmd.path[0] === 'H')).toBe(true);
    });
  });

  describe('Platform Detection', () => {
    it('should return activation key from platform utils', () => {
      expect(manager.getActivationKey()).toBe('Alt');
    });
  });

  describe('Sequence Validation', () => {
    it('should validate complete command sequences', () => {
      expect(manager.isValidSequence(['H', 'V', 'V'])).toBe(true);
      expect(manager.isValidSequence(['A', 'S'])).toBe(true);
    });

    it('should validate partial sequences', () => {
      expect(manager.isValidSequence(['H'])).toBe(true);
      expect(manager.isValidSequence(['H', 'V'])).toBe(true);
    });

    it('should reject invalid sequences', () => {
      expect(manager.isValidSequence(['X'])).toBe(false);
      expect(manager.isValidSequence(['H', 'X'])).toBe(false);
    });

    it('should handle empty sequences', () => {
      expect(manager.isValidSequence([])).toBe(true);
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      manager.activate();
    });

    it('should reset on invalid sequence errors', () => {
      manager.handleKeyPress('H');
      manager.handleKeyPress('X'); // Invalid
      
      expect(manager.currentSequence).toEqual([]); // Reset
      expect(manager.isActive).toBe(true); // Stay active
    });

    it('should deactivate on command execution errors', () => {
      const errorCommand: Command = {
        id: 'error-cmd',
        path: ['E'],
        description: 'Error',
        execute: () => { throw new Error('Test'); }
      };
      
      registry.registerCommand(errorCommand);
      manager.activate();
      manager.handleKeyPress('E');
      
      expect(manager.isActive).toBe(false); // Deactivate
    });

    it('should handle errors without callback gracefully', () => {
      const managerWithoutCallback = new KeyTipsManager(registry, mockSpreadInstance);
      managerWithoutCallback.activate();
      
      expect(() => {
        managerWithoutCallback.handleKeyPress('X');
      }).not.toThrow();
    });
  });

  describe('State Change Notifications', () => {
    it('should notify on activation', () => {
      manager.activate();
      
      expect(stateChangeCallback).toHaveBeenCalledWith(
        expect.objectContaining({ isActive: true })
      );
    });

    it('should notify on key press', () => {
      manager.activate();
      stateChangeCallback.mockClear();
      
      manager.handleKeyPress('H');
      
      expect(stateChangeCallback).toHaveBeenCalledWith(
        expect.objectContaining({ 
          currentSequence: ['H'],
          isActive: true
        })
      );
    });

    it('should notify on spread instance update', () => {
      const newInstance = { new: true };
      
      manager.updateSpreadInstance(newInstance);
      
      expect(stateChangeCallback).toHaveBeenCalledWith(
        expect.objectContaining({ 
          spreadInstance: newInstance
        })
      );
    });

    it('should work without state change callback', () => {
      const managerWithoutCallback = new KeyTipsManager(registry, mockSpreadInstance);
      
      expect(() => {
        managerWithoutCallback.activate();
        managerWithoutCallback.handleKeyPress('H');
        managerWithoutCallback.deactivate();
      }).not.toThrow();
    });
  });
});