/**
 * CommandRegistry Demo
 * 
 * This file demonstrates how to use the CommandRegistry with the default commands.
 * It's not a test file but shows practical usage examples.
 */

import { CommandRegistry } from '../core/CommandRegistry';
import { createDefaultCommands } from '../commands/defaultCommands';

// This function demonstrates the CommandRegistry usage
export function demonstrateCommandRegistry() {
  console.log('=== CommandRegistry Demo ===\n');
  
  // Create a new registry
  const registry = new CommandRegistry();
  
  // Register the default commands
  const defaultCommands = createDefaultCommands();
  defaultCommands.forEach(command => {
    registry.registerCommand(command);
    console.log(`Registered: ${command.id} -> [${command.path.join(', ')}]`);
  });
  
  console.log(`\nTotal commands registered: ${registry.getCommandCount()}\n`);
  
  // Demonstrate navigation flow
  console.log('=== Navigation Flow Demo ===');
  
  // Start with empty path
  let currentPath: string[] = [];
  console.log(`Current path: [${currentPath.join(', ')}]`);
  console.log(`Available keys: [${registry.getAvailableKeys(currentPath).join(', ')}]\n`);
  
  // Navigate to H
  currentPath = ['H'];
  console.log(`Current path: [${currentPath.join(', ')}]`);
  console.log(`Available keys: [${registry.getAvailableKeys(currentPath).join(', ')}]`);
  console.log(`Has continuation: ${registry.hasValidContinuation(currentPath)}\n`);
  
  // Navigate to H -> V
  currentPath = ['H', 'V'];
  console.log(`Current path: [${currentPath.join(', ')}]`);
  console.log(`Available keys: [${registry.getAvailableKeys(currentPath).join(', ')}]`);
  console.log(`Has continuation: ${registry.hasValidContinuation(currentPath)}\n`);
  
  // Complete path H -> V -> V
  currentPath = ['H', 'V', 'V'];
  console.log(`Current path: [${currentPath.join(', ')}]`);
  const command = registry.getCommand(currentPath);
  console.log(`Found command: ${command?.description} (${command?.id})`);
  console.log(`Available keys: [${registry.getAvailableKeys(currentPath).join(', ')}]`);
  console.log(`Has continuation: ${registry.hasValidContinuation(currentPath)}\n`);
  
  // Demonstrate command filtering
  console.log('=== Command Filtering Demo ===');
  
  const hCommands = registry.getCommandsStartingWith(['H']);
  console.log(`Commands starting with 'H': ${hCommands.length}`);
  hCommands.forEach(cmd => {
    console.log(`  - ${cmd.description}: [${cmd.path.join(', ')}]`);
  });
  
  const hbCommands = registry.getCommandsStartingWith(['H', 'B']);
  console.log(`\nCommands starting with 'H, B': ${hbCommands.length}`);
  hbCommands.forEach(cmd => {
    console.log(`  - ${cmd.description}: [${cmd.path.join(', ')}]`);
  });
  
  // Demonstrate case insensitivity
  console.log('\n=== Case Insensitivity Demo ===');
  const lowerCaseCommand = registry.getCommand(['h', 'v', 'v']);
  const upperCaseCommand = registry.getCommand(['H', 'V', 'V']);
  const mixedCaseCommand = registry.getCommand(['h', 'V', 'v']);
  
  console.log(`Lower case [h, v, v]: ${lowerCaseCommand?.id}`);
  console.log(`Upper case [H, V, V]: ${upperCaseCommand?.id}`);
  console.log(`Mixed case [h, V, v]: ${mixedCaseCommand?.id}`);
  
  console.log('\n=== Demo Complete ===');
}

// Example of extending the registry with custom commands
export function demonstrateExtensibility() {
  console.log('\n=== Extensibility Demo ===\n');
  
  const registry = new CommandRegistry();
  
  // Register default commands
  const defaultCommands = createDefaultCommands();
  defaultCommands.forEach(command => registry.registerCommand(command));
  
  console.log(`Initial command count: ${registry.getCommandCount()}`);
  
  // Add custom commands
  const customCommands = [
    {
      id: 'custom-bold',
      path: ['F', 'B'],
      description: 'Make Bold',
      execute: (spread: any) => console.log('Making text bold')
    },
    {
      id: 'custom-italic',
      path: ['F', 'I'],
      description: 'Make Italic',
      execute: (spread: any) => console.log('Making text italic')
    },
    {
      id: 'custom-underline',
      path: ['F', 'U'],
      description: 'Make Underline',
      execute: (spread: any) => console.log('Making text underline')
    }
  ];
  
  customCommands.forEach(command => {
    registry.registerCommand(command);
    console.log(`Added custom command: ${command.description} -> [${command.path.join(', ')}]`);
  });
  
  console.log(`\nFinal command count: ${registry.getCommandCount()}`);
  console.log(`Available root keys: [${registry.getAvailableKeys([]).join(', ')}]`);
  console.log(`Available F keys: [${registry.getAvailableKeys(['F']).join(', ')}]`);
  
  // Test the new commands
  console.log('\nTesting custom commands:');
  customCommands.forEach(customCmd => {
    const foundCommand = registry.getCommand(customCmd.path);
    console.log(`  ${customCmd.path.join(' -> ')}: ${foundCommand ? 'Found' : 'Not found'}`);
  });
}

// Uncomment to run the demos (useful for manual testing)
// demonstrateCommandRegistry();
// demonstrateExtensibility();