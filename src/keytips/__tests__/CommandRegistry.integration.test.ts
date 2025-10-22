/**
 * CommandRegistry Integration Tests
 * 
 * Tests the CommandRegistry with actual default commands to ensure
 * proper integration and path resolution.
 */

import { CommandRegistry } from '../core/CommandRegistry';
import { createDefaultCommands } from '../commands/defaultCommands';
import { COMMAND_PATHS, COMMAND_IDS } from '../constants';

describe('CommandRegistry Integration', () => {
  let registry: CommandRegistry;

  beforeEach(() => {
    registry = new CommandRegistry();
    
    // Register all default commands
    const defaultCommands = createDefaultCommands();
    defaultCommands.forEach(command => registry.registerCommand(command));
  });

  describe('Default Commands Integration', () => {
    it('should register all 5 default commands', () => {
      expect(registry.getCommandCount()).toBe(5);
      
      // Verify all command IDs are registered
      Object.values(COMMAND_IDS).forEach(commandId => {
        expect(registry.hasCommand(commandId)).toBe(true);
      });
    });

    it('should resolve all default command paths correctly', () => {
      const testCases = [
        { path: COMMAND_PATHS.PASTE_VALUES, expectedId: COMMAND_IDS.PASTE_VALUES },
        { path: COMMAND_PATHS.BORDER_BOTTOM, expectedId: COMMAND_IDS.BORDER_BOTTOM },
        { path: COMMAND_PATHS.BORDER_TOP, expectedId: COMMAND_IDS.BORDER_TOP },
        { path: COMMAND_PATHS.AUTOFIT_COLUMN, expectedId: COMMAND_IDS.AUTOFIT_COLUMN },
        { path: COMMAND_PATHS.SORT_DESCENDING, expectedId: COMMAND_IDS.SORT_DESCENDING }
      ];

      testCases.forEach(({ path, expectedId }) => {
        const command = registry.getCommand(path);
        expect(command).toBeTruthy();
        expect(command?.id).toBe(expectedId);
      });
    });

    it('should provide correct navigation flow for H path', () => {
      // Root level should show A and H
      expect(registry.getAvailableKeys([])).toEqual(['A', 'H']);
      
      // H level should show B, O, V
      expect(registry.getAvailableKeys(['H'])).toEqual(['B', 'O', 'V']);
      
      // H -> B should show B, T
      expect(registry.getAvailableKeys(['H', 'B'])).toEqual(['B', 'T']);
      
      // H -> V should show V
      expect(registry.getAvailableKeys(['H', 'V'])).toEqual(['V']);
      
      // H -> O should show I
      expect(registry.getAvailableKeys(['H', 'O'])).toEqual(['I']);
    });

    it('should provide correct navigation flow for A path', () => {
      // A level should show S
      expect(registry.getAvailableKeys(['A'])).toEqual(['S']);
      
      // A -> S should be complete (no more keys)
      expect(registry.getAvailableKeys(['A', 'S'])).toEqual([]);
    });

    it('should handle case-insensitive command execution', () => {
      const testCases = [
        ['h', 'v', 'v'],
        ['H', 'B', 'b'],
        ['h', 'B', 'T'],
        ['H', 'o', 'i'],
        ['a', 's']
      ];

      testCases.forEach(path => {
        const command = registry.getCommand(path);
        expect(command).toBeTruthy();
        expect(typeof command?.execute).toBe('function');
      });
    });

    it('should support extensibility by adding new commands', () => {
      // Add a new command to test extensibility
      const newCommand = {
        id: 'new-test-command',
        path: ['T', 'E', 'S', 'T'],
        description: 'Test Command',
        execute: jest.fn()
      };

      registry.registerCommand(newCommand);
      
      expect(registry.getCommandCount()).toBe(6);
      expect(registry.getCommand(['T', 'E', 'S', 'T'])?.id).toBe('new-test-command');
      expect(registry.getAvailableKeys([])).toContain('T');
    });

    it('should handle partial path validation correctly', () => {
      // Valid partial paths
      expect(registry.hasValidContinuation([])).toBe(true);
      expect(registry.hasValidContinuation(['H'])).toBe(true);
      expect(registry.hasValidContinuation(['H', 'B'])).toBe(true);
      expect(registry.hasValidContinuation(['A'])).toBe(true);
      
      // Invalid partial paths
      expect(registry.hasValidContinuation(['X'])).toBe(false);
      expect(registry.hasValidContinuation(['H', 'X'])).toBe(false);
      
      // Complete paths (no continuation)
      expect(registry.hasValidContinuation(['H', 'V', 'V'])).toBe(false);
      expect(registry.hasValidContinuation(['A', 'S'])).toBe(false);
    });

    it('should filter commands by partial paths correctly', () => {
      // All H commands
      const hCommands = registry.getCommandsStartingWith(['H']);
      expect(hCommands).toHaveLength(4);
      
      const hCommandIds = hCommands.map(cmd => cmd.id);
      expect(hCommandIds).toContain(COMMAND_IDS.PASTE_VALUES);
      expect(hCommandIds).toContain(COMMAND_IDS.BORDER_BOTTOM);
      expect(hCommandIds).toContain(COMMAND_IDS.BORDER_TOP);
      expect(hCommandIds).toContain(COMMAND_IDS.AUTOFIT_COLUMN);
      expect(hCommandIds).not.toContain(COMMAND_IDS.SORT_DESCENDING);
      
      // H -> B commands
      const hbCommands = registry.getCommandsStartingWith(['H', 'B']);
      expect(hbCommands).toHaveLength(2);
      
      const hbCommandIds = hbCommands.map(cmd => cmd.id);
      expect(hbCommandIds).toContain(COMMAND_IDS.BORDER_BOTTOM);
      expect(hbCommandIds).toContain(COMMAND_IDS.BORDER_TOP);
    });
  });

  describe('Performance and Scalability', () => {
    it('should handle command lookup efficiently', () => {
      const startTime = performance.now();
      
      // Perform 1000 lookups
      for (let i = 0; i < 1000; i++) {
        registry.getCommand(['H', 'V', 'V']);
        registry.getAvailableKeys(['H']);
        registry.hasValidContinuation(['H', 'B']);
      }
      
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      // Should complete 3000 operations in under 100ms
      expect(duration).toBeLessThan(100);
    });

    it('should support adding many commands without performance degradation', () => {
      // Add 100 additional commands
      for (let i = 0; i < 100; i++) {
        registry.registerCommand({
          id: `perf-test-${i}`,
          path: ['P', String(i % 10), String(Math.floor(i / 10))],
          description: `Performance Test Command ${i}`,
          execute: jest.fn()
        });
      }
      
      expect(registry.getCommandCount()).toBe(105); // 5 default + 100 new
      
      // Verify performance is still good
      const startTime = performance.now();
      
      for (let i = 0; i < 100; i++) {
        registry.getAvailableKeys(['P']);
        registry.getCommand(['P', '5', '2']);
      }
      
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      expect(duration).toBeLessThan(50);
    });
  });
});