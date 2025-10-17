/**
 * CommandRegistry Unit Tests
 * 
 * Tests for command registration, lookup, and hierarchical path matching.
 */

import { CommandRegistry } from '../core/CommandRegistry';
import { Command } from '../types';

describe('CommandRegistry', () => {
  let registry: CommandRegistry;
  let mockCommands: Command[];

  beforeEach(() => {
    registry = new CommandRegistry();
    
    // Create mock commands for testing
    mockCommands = [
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
        id: 'sort-descending',
        path: ['A', 'S'],
        description: 'Sort Descending',
        execute: jest.fn()
      }
    ];
  });

  describe('registerCommand', () => {
    it('should register a valid command', () => {
      const command = mockCommands[0];
      registry.registerCommand(command);
      
      expect(registry.hasCommand(command.id)).toBe(true);
      expect(registry.getCommandCount()).toBe(1);
    });

    it('should register multiple commands', () => {
      mockCommands.forEach(command => registry.registerCommand(command));
      
      expect(registry.getCommandCount()).toBe(5);
      mockCommands.forEach(command => {
        expect(registry.hasCommand(command.id)).toBe(true);
      });
    });

    it('should throw error for command without id', () => {
      const invalidCommand = {
        id: '',
        path: ['H', 'V'],
        description: 'Invalid',
        execute: jest.fn()
      };

      expect(() => registry.registerCommand(invalidCommand)).toThrow(
        'Command must have a valid id and non-empty path'
      );
    });

    it('should throw error for command without path', () => {
      const invalidCommand = {
        id: 'test',
        path: [],
        description: 'Invalid',
        execute: jest.fn()
      };

      expect(() => registry.registerCommand(invalidCommand)).toThrow(
        'Command must have a valid id and non-empty path'
      );
    });

    it('should allow overwriting existing command', () => {
      const command1 = mockCommands[0];
      const command2 = {
        ...command1,
        description: 'Updated Description'
      };

      registry.registerCommand(command1);
      registry.registerCommand(command2);

      expect(registry.getCommandCount()).toBe(1);
      expect(registry.getCommandById(command1.id)?.description).toBe('Updated Description');
    });
  });

  describe('getCommand', () => {
    beforeEach(() => {
      mockCommands.forEach(command => registry.registerCommand(command));
    });

    it('should return command for exact path match', () => {
      const command = registry.getCommand(['H', 'V', 'V']);
      expect(command).toBeTruthy();
      expect(command?.id).toBe('paste-values');
    });

    it('should return command for case-insensitive path match', () => {
      const command = registry.getCommand(['h', 'v', 'v']);
      expect(command).toBeTruthy();
      expect(command?.id).toBe('paste-values');
    });

    it('should return null for non-existent path', () => {
      const command = registry.getCommand(['X', 'Y', 'Z']);
      expect(command).toBeNull();
    });

    it('should return null for partial path', () => {
      const command = registry.getCommand(['H', 'V']);
      expect(command).toBeNull();
    });

    it('should return null for empty path', () => {
      const command = registry.getCommand([]);
      expect(command).toBeNull();
    });

    it('should return null for null path', () => {
      const command = registry.getCommand(null as any);
      expect(command).toBeNull();
    });

    it('should handle all registered command paths', () => {
      const testCases = [
        { path: ['H', 'V', 'V'], expectedId: 'paste-values' },
        { path: ['H', 'B', 'B'], expectedId: 'border-bottom' },
        { path: ['H', 'B', 'T'], expectedId: 'border-top' },
        { path: ['H', 'O', 'I'], expectedId: 'autofit-column' },
        { path: ['A', 'S'], expectedId: 'sort-descending' }
      ];

      testCases.forEach(({ path, expectedId }) => {
        const command = registry.getCommand(path);
        expect(command?.id).toBe(expectedId);
      });
    });
  });

  describe('getAvailableKeys', () => {
    beforeEach(() => {
      mockCommands.forEach(command => registry.registerCommand(command));
    });

    it('should return root level keys for empty path', () => {
      const keys = registry.getAvailableKeys([]);
      expect(keys).toEqual(['A', 'H']);
    });

    it('should return available keys for partial path', () => {
      const keys = registry.getAvailableKeys(['H']);
      expect(keys.sort()).toEqual(['B', 'O', 'V']);
    });

    it('should return available keys for deeper partial path', () => {
      const keys = registry.getAvailableKeys(['H', 'B']);
      expect(keys.sort()).toEqual(['B', 'T']);
    });

    it('should return empty array for complete path', () => {
      const keys = registry.getAvailableKeys(['H', 'V', 'V']);
      expect(keys).toEqual([]);
    });

    it('should return empty array for invalid path', () => {
      const keys = registry.getAvailableKeys(['X', 'Y']);
      expect(keys).toEqual([]);
    });

    it('should return sorted keys', () => {
      const keys = registry.getAvailableKeys(['H']);
      const sortedKeys = [...keys].sort();
      expect(keys).toEqual(sortedKeys);
    });
  });

  describe('getAllCommands', () => {
    it('should return empty array when no commands registered', () => {
      const commands = registry.getAllCommands();
      expect(commands).toEqual([]);
    });

    it('should return all registered commands', () => {
      mockCommands.forEach(command => registry.registerCommand(command));
      
      const commands = registry.getAllCommands();
      expect(commands).toHaveLength(5);
      
      const commandIds = commands.map(cmd => cmd.id);
      mockCommands.forEach(mockCmd => {
        expect(commandIds).toContain(mockCmd.id);
      });
    });
  });

  describe('hasValidContinuation', () => {
    beforeEach(() => {
      mockCommands.forEach(command => registry.registerCommand(command));
    });

    it('should return true for empty path', () => {
      expect(registry.hasValidContinuation([])).toBe(true);
    });

    it('should return true for valid partial path', () => {
      expect(registry.hasValidContinuation(['H'])).toBe(true);
      expect(registry.hasValidContinuation(['H', 'B'])).toBe(true);
    });

    it('should return false for complete path', () => {
      expect(registry.hasValidContinuation(['H', 'V', 'V'])).toBe(false);
    });

    it('should return false for invalid path', () => {
      expect(registry.hasValidContinuation(['X'])).toBe(false);
    });
  });

  describe('getCommandsStartingWith', () => {
    beforeEach(() => {
      mockCommands.forEach(command => registry.registerCommand(command));
    });

    it('should return all commands for empty path', () => {
      const commands = registry.getCommandsStartingWith([]);
      expect(commands).toHaveLength(5);
    });

    it('should return commands starting with H', () => {
      const commands = registry.getCommandsStartingWith(['H']);
      expect(commands).toHaveLength(4);
      
      const commandIds = commands.map(cmd => cmd.id);
      expect(commandIds).toContain('paste-values');
      expect(commandIds).toContain('border-bottom');
      expect(commandIds).toContain('border-top');
      expect(commandIds).toContain('autofit-column');
      expect(commandIds).not.toContain('sort-descending');
    });

    it('should return commands starting with H,B', () => {
      const commands = registry.getCommandsStartingWith(['H', 'B']);
      expect(commands).toHaveLength(2);
      
      const commandIds = commands.map(cmd => cmd.id);
      expect(commandIds).toContain('border-bottom');
      expect(commandIds).toContain('border-top');
    });

    it('should return single command for complete path', () => {
      const commands = registry.getCommandsStartingWith(['H', 'V', 'V']);
      expect(commands).toHaveLength(1);
      expect(commands[0].id).toBe('paste-values');
    });

    it('should return empty array for invalid path', () => {
      const commands = registry.getCommandsStartingWith(['X']);
      expect(commands).toEqual([]);
    });
  });

  describe('getCommandById', () => {
    beforeEach(() => {
      mockCommands.forEach(command => registry.registerCommand(command));
    });

    it('should return command for valid ID', () => {
      const command = registry.getCommandById('paste-values');
      expect(command).toBeTruthy();
      expect(command?.path).toEqual(['H', 'V', 'V']);
    });

    it('should return null for invalid ID', () => {
      const command = registry.getCommandById('non-existent');
      expect(command).toBeNull();
    });
  });

  describe('clear', () => {
    it('should remove all commands', () => {
      mockCommands.forEach(command => registry.registerCommand(command));
      expect(registry.getCommandCount()).toBe(5);
      
      registry.clear();
      
      expect(registry.getCommandCount()).toBe(0);
      expect(registry.getAllCommands()).toEqual([]);
      expect(registry.getAvailableKeys([])).toEqual([]);
    });
  });

  describe('edge cases and extensibility', () => {
    it('should handle commands with single key paths', () => {
      const singleKeyCommand: Command = {
        id: 'single-key',
        path: ['X'],
        description: 'Single Key Command',
        execute: jest.fn()
      };

      registry.registerCommand(singleKeyCommand);
      
      expect(registry.getAvailableKeys([])).toContain('X');
      expect(registry.getCommand(['X'])?.id).toBe('single-key');
    });

    it('should handle commands with long paths', () => {
      const longPathCommand: Command = {
        id: 'long-path',
        path: ['A', 'B', 'C', 'D', 'E', 'F'],
        description: 'Long Path Command',
        execute: jest.fn()
      };

      registry.registerCommand(longPathCommand);
      
      expect(registry.getCommand(['A', 'B', 'C', 'D', 'E', 'F'])?.id).toBe('long-path');
      expect(registry.getAvailableKeys(['A', 'B', 'C'])).toContain('D');
    });

    it('should handle many commands efficiently', () => {
      // Register 50 commands to test scalability
      const manyCommands: Command[] = [];
      for (let i = 0; i < 50; i++) {
        manyCommands.push({
          id: `command-${i}`,
          path: ['T', String(i), 'X'],
          description: `Test Command ${i}`,
          execute: jest.fn()
        });
      }

      manyCommands.forEach(command => registry.registerCommand(command));
      
      expect(registry.getCommandCount()).toBe(50);
      expect(registry.getAvailableKeys(['T']).length).toBe(50);
    });

    it('should handle overlapping path prefixes correctly', () => {
      const overlappingCommands: Command[] = [
        {
          id: 'cmd1',
          path: ['A', 'B'],
          description: 'Command 1',
          execute: jest.fn()
        },
        {
          id: 'cmd2',
          path: ['A', 'B', 'C'],
          description: 'Command 2',
          execute: jest.fn()
        },
        {
          id: 'cmd3',
          path: ['A', 'B', 'C', 'D'],
          description: 'Command 3',
          execute: jest.fn()
        }
      ];

      overlappingCommands.forEach(command => registry.registerCommand(command));
      
      expect(registry.getCommand(['A', 'B'])?.id).toBe('cmd1');
      expect(registry.getCommand(['A', 'B', 'C'])?.id).toBe('cmd2');
      expect(registry.getCommand(['A', 'B', 'C', 'D'])?.id).toBe('cmd3');
      
      expect(registry.getAvailableKeys(['A'])).toEqual(['B']);
      expect(registry.getAvailableKeys(['A', 'B'])).toEqual(['C']);
      expect(registry.getAvailableKeys(['A', 'B', 'C'])).toEqual(['D']);
    });
  });
});