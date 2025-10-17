/**
 * Tests for KeyTips types and interfaces
 */

import { 
  Command, 
  KeyTipsState, 
  CommandContext,
  KeyTipsErrorType,
  PlatformType 
} from '../types';
import { 
  COMMAND_PATHS, 
  COMMAND_IDS, 
  ACTIVATION_KEYS 
} from '../constants';
import { getPlatform, getActivationKey } from '../utils/platform';
import { createDefaultCommands } from '../commands/defaultCommands';

describe('KeyTips Types and Infrastructure', () => {
  describe('Command Interface', () => {
    it('should create a valid command object', () => {
      const command: Command = {
        id: 'test-command',
        path: ['T', 'E', 'S', 'T'],
        description: 'Test Command',
        execute: jest.fn()
      };

      expect(command.id).toBe('test-command');
      expect(command.path).toEqual(['T', 'E', 'S', 'T']);
      expect(command.description).toBe('Test Command');
      expect(typeof command.execute).toBe('function');
    });
  });

  describe('KeyTips State', () => {
    it('should create a valid KeyTips state object', () => {
      const state: KeyTipsState = {
        isActive: false,
        currentSequence: [],
        availableCommands: [],
        spreadInstance: null
      };

      expect(state.isActive).toBe(false);
      expect(state.currentSequence).toEqual([]);
      expect(state.availableCommands).toEqual([]);
      expect(state.spreadInstance).toBeNull();
    });
  });

  describe('Constants', () => {
    it('should have correct command paths', () => {
      expect(COMMAND_PATHS.PASTE_VALUES).toEqual(['H', 'V', 'V']);
      expect(COMMAND_PATHS.BORDER_BOTTOM).toEqual(['H', 'B', 'B']);
      expect(COMMAND_PATHS.BORDER_TOP).toEqual(['H', 'B', 'T']);
      expect(COMMAND_PATHS.AUTOFIT_COLUMN).toEqual(['H', 'O', 'I']);
      expect(COMMAND_PATHS.SORT_DESCENDING).toEqual(['A', 'S']);
    });

    it('should have correct command IDs', () => {
      expect(COMMAND_IDS.PASTE_VALUES).toBe('paste-values');
      expect(COMMAND_IDS.BORDER_BOTTOM).toBe('border-bottom');
      expect(COMMAND_IDS.BORDER_TOP).toBe('border-top');
      expect(COMMAND_IDS.AUTOFIT_COLUMN).toBe('autofit-column');
      expect(COMMAND_IDS.SORT_DESCENDING).toBe('sort-descending');
    });

    it('should have correct activation keys', () => {
      expect(ACTIVATION_KEYS.ALT).toBe('Alt');
      expect(ACTIVATION_KEYS.META).toBe('Meta');
      expect(ACTIVATION_KEYS.ESCAPE).toBe('Escape');
    });
  });

  describe('Platform Utilities', () => {
    it('should detect platform type', () => {
      const platform = getPlatform();
      expect(['mac', 'windows', 'linux']).toContain(platform);
    });

    it('should return correct activation key', () => {
      const activationKey = getActivationKey();
      expect(['Alt', 'Meta']).toContain(activationKey);
    });
  });

  describe('Default Commands', () => {
    it('should create 5 default commands', () => {
      const commands = createDefaultCommands();
      expect(commands).toHaveLength(5);
    });

    it('should have correct command structure', () => {
      const commands = createDefaultCommands();
      
      commands.forEach(command => {
        expect(command).toHaveProperty('id');
        expect(command).toHaveProperty('path');
        expect(command).toHaveProperty('description');
        expect(command).toHaveProperty('execute');
        expect(typeof command.execute).toBe('function');
        expect(Array.isArray(command.path)).toBe(true);
      });
    });

    it('should have the correct command IDs', () => {
      const commands = createDefaultCommands();
      const commandIds = commands.map(cmd => cmd.id);
      
      expect(commandIds).toContain(COMMAND_IDS.PASTE_VALUES);
      expect(commandIds).toContain(COMMAND_IDS.BORDER_BOTTOM);
      expect(commandIds).toContain(COMMAND_IDS.BORDER_TOP);
      expect(commandIds).toContain(COMMAND_IDS.AUTOFIT_COLUMN);
      expect(commandIds).toContain(COMMAND_IDS.SORT_DESCENDING);
    });
  });

  describe('Error Types', () => {
    it('should have correct error type enum values', () => {
      expect(KeyTipsErrorType.INVALID_SEQUENCE).toBe('INVALID_SEQUENCE');
      expect(KeyTipsErrorType.COMMAND_EXECUTION_ERROR).toBe('COMMAND_EXECUTION_ERROR');
      expect(KeyTipsErrorType.NO_SELECTION_ERROR).toBe('NO_SELECTION_ERROR');
      expect(KeyTipsErrorType.CLIPBOARD_ERROR).toBe('CLIPBOARD_ERROR');
    });
  });
});