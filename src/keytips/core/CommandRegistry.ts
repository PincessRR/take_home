/**
 * CommandRegistry
 * 
 * Manages command registration, lookup, and hierarchical path matching.
 * Supports extensible command system with up to 100+ commands.
 */

import { Command, ICommandRegistry } from '../types';

export class CommandRegistry implements ICommandRegistry {
  private commands: Map<string, Command> = new Map();
  private pathTree: Map<string, Set<string>> = new Map();

  /**
   * Register a command in the registry
   * @param command The command to register
   */
  registerCommand(command: Command): void {
    if (!command.id || !command.path || command.path.length === 0) {
      throw new Error('Command must have a valid id and non-empty path');
    }

    // Store the command by its ID
    this.commands.set(command.id, command);

    // Build the path tree for efficient lookup
    this.buildPathTree(command.path);
  }

  /**
   * Get a command by its path
   * @param path The key sequence path
   * @returns The command if found, null otherwise
   */
  getCommand(path: string[]): Command | null {
    if (!path || path.length === 0) {
      return null;
    }

    // Find command with matching path
    for (const command of this.commands.values()) {
      if (this.pathsMatch(command.path, path)) {
        return command;
      }
    }

    return null;
  }

  /**
   * Get available keys for the current path
   * @param currentPath The current key sequence
   * @returns Array of available next keys
   */
  getAvailableKeys(currentPath: string[]): string[] {
    const pathKey = this.getPathKey(currentPath);
    const availableKeys = this.pathTree.get(pathKey);
    
    if (!availableKeys) {
      return [];
    }

    return Array.from(availableKeys).sort();
  }

  /**
   * Get available keys with their descriptions for the current path
   * @param currentPath The current key sequence
   * @returns Array of keys with descriptions
   */
  getAvailableKeysWithDescriptions(currentPath: string[]): Array<{key: string, description: string}> {
    const availableKeys = this.getAvailableKeys(currentPath);
    const keysWithDescriptions: Array<{key: string, description: string}> = [];

    for (const key of availableKeys) {
      const testPath = [...currentPath, key];
      
      // Check if this key leads to a complete command
      const directCommand = this.getCommand(testPath);
      if (directCommand) {
        keysWithDescriptions.push({
          key,
          description: directCommand.description
        });
        continue;
      }

      // Check if this key leads to a category of commands
      const commandsStartingWithKey = this.getCommandsStartingWith(testPath);
      if (commandsStartingWithKey.length > 0) {
        // Find a common description or create a category name
        const categoryDescription = this.getCategoryDescription(testPath, commandsStartingWithKey);
        keysWithDescriptions.push({
          key,
          description: categoryDescription
        });
      }
    }

    return keysWithDescriptions;
  }

  /**
   * Get a category description for a partial path
   * @param partialPath The partial path
   * @param commands Commands that start with this path
   * @returns Category description
   */
  private getCategoryDescription(partialPath: string[], commands: Command[]): string {
    // First level categories
    if (partialPath.length === 1) {
      switch (partialPath[0]) {
        case 'H': return 'Home Tab';
        case 'A': return 'Data Tab';
        case 'W': return 'View Tab';
        case 'P': return 'Page Layout Tab';
        case 'F': return 'Formulas Tab';
        default: return 'Commands';
      }
    }

    // Second level categories
    if (partialPath.length === 2) {
      const [first, second] = partialPath;
      if (first === 'H') {
        switch (second) {
          case 'V': return 'Paste Special';
          case 'B': return 'Borders';
          case 'O': return 'Format';
          case 'I': return 'Insert';
          case 'D': return 'Delete';
          default: return 'Home Options';
        }
      }
      if (first === 'A') {
        switch (second) {
          case 'S': return 'Sort & Filter';
          case 'T': return 'Data Tools';
          case 'C': return 'Connections';
          default: return 'Data Options';
        }
      }
    }

    // Fallback: use the first command's description or generic
    return commands.length > 0 ? `${commands[0].description} Options` : 'More Options';
  }

  /**
   * Get all registered commands
   * @returns Array of all commands
   */
  getAllCommands(): Command[] {
    return Array.from(this.commands.values());
  }

  /**
   * Check if a partial path has any valid continuations
   * @param partialPath The partial key sequence
   * @returns True if there are valid continuations
   */
  hasValidContinuation(partialPath: string[]): boolean {
    return this.getAvailableKeys(partialPath).length > 0;
  }

  /**
   * Get commands that start with the given path
   * @param partialPath The partial key sequence
   * @returns Array of commands that match the partial path
   */
  getCommandsStartingWith(partialPath: string[]): Command[] {
    if (!partialPath || partialPath.length === 0) {
      return this.getAllCommands();
    }

    return this.getAllCommands().filter(command => 
      this.pathStartsWith(command.path, partialPath)
    );
  }

  /**
   * Clear all registered commands
   */
  clear(): void {
    this.commands.clear();
    this.pathTree.clear();
  }

  /**
   * Get the number of registered commands
   * @returns Number of commands
   */
  getCommandCount(): number {
    return this.commands.size;
  }

  /**
   * Check if a command with the given ID exists
   * @param commandId The command ID to check
   * @returns True if command exists
   */
  hasCommand(commandId: string): boolean {
    return this.commands.has(commandId);
  }

  /**
   * Get a command by its ID
   * @param commandId The command ID
   * @returns The command if found, null otherwise
   */
  getCommandById(commandId: string): Command | null {
    return this.commands.get(commandId) || null;
  }

  // Private helper methods

  /**
   * Build the path tree for efficient key lookup
   * @param path The command path
   */
  private buildPathTree(path: string[]): void {
    for (let i = 0; i <= path.length; i++) {
      const partialPath = path.slice(0, i);
      const pathKey = this.getPathKey(partialPath);
      
      if (!this.pathTree.has(pathKey)) {
        this.pathTree.set(pathKey, new Set());
      }

      // Add the next key if it exists
      if (i < path.length) {
        const nextKey = path[i];
        this.pathTree.get(pathKey)!.add(nextKey);
      }
    }
  }

  /**
   * Generate a unique key for a path
   * @param path The path array
   * @returns String key for the path
   */
  private getPathKey(path: string[]): string {
    return path.join('->');
  }

  /**
   * Check if two paths match exactly
   * @param commandPath The command's path
   * @param inputPath The input path
   * @returns True if paths match
   */
  private pathsMatch(commandPath: string[], inputPath: string[]): boolean {
    if (commandPath.length !== inputPath.length) {
      return false;
    }

    return commandPath.every((key, index) => 
      key.toLowerCase() === inputPath[index].toLowerCase()
    );
  }

  /**
   * Check if a command path starts with the given partial path
   * @param commandPath The command's full path
   * @param partialPath The partial path to check
   * @returns True if command path starts with partial path
   */
  private pathStartsWith(commandPath: string[], partialPath: string[]): boolean {
    if (partialPath.length > commandPath.length) {
      return false;
    }

    return partialPath.every((key, index) => 
      key.toLowerCase() === commandPath[index].toLowerCase()
    );
  }
}