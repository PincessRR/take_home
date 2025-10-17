/**
 * Default Commands
 * 
 * Creates the 5 core KeyTips commands as specified in the requirements.
 * This is a placeholder implementation that will be fully developed in task 3.
 */

import { Command } from '../types';
import { COMMAND_PATHS, COMMAND_IDS } from '../constants';

/**
 * Creates the default set of 5 core commands
 * This is a placeholder - full implementations will be added in task 3
 */
export const createDefaultCommands = (): Command[] => {
  return [
    {
      id: COMMAND_IDS.PASTE_VALUES,
      path: COMMAND_PATHS.PASTE_VALUES,
      description: 'Paste Values',
      execute: (spreadInstance: any) => {
        // Placeholder - will be implemented in task 3
        console.log('Executing Paste Values command');
      }
    },
    {
      id: COMMAND_IDS.BORDER_BOTTOM,
      path: COMMAND_PATHS.BORDER_BOTTOM,
      description: 'Border Bottom',
      execute: (spreadInstance: any) => {
        // Placeholder - will be implemented in task 3
        console.log('Executing Border Bottom command');
      }
    },
    {
      id: COMMAND_IDS.BORDER_TOP,
      path: COMMAND_PATHS.BORDER_TOP,
      description: 'Border Top',
      execute: (spreadInstance: any) => {
        // Placeholder - will be implemented in task 3
        console.log('Executing Border Top command');
      }
    },
    {
      id: COMMAND_IDS.AUTOFIT_COLUMN,
      path: COMMAND_PATHS.AUTOFIT_COLUMN,
      description: 'AutoFit Column',
      execute: (spreadInstance: any) => {
        // Placeholder - will be implemented in task 3
        console.log('Executing AutoFit Column command');
      }
    },
    {
      id: COMMAND_IDS.SORT_DESCENDING,
      path: COMMAND_PATHS.SORT_DESCENDING,
      description: 'Sort Descending',
      execute: (spreadInstance: any) => {
        // Placeholder - will be implemented in task 3
        console.log('Executing Sort Descending command');
      }
    }
  ];
};