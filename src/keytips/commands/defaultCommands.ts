/**
 * Default Commands
 * 
 * Creates the 5 core KeyTips commands as specified in the requirements.
 * Each command implements the corresponding SpreadJS functionality.
 */

import { Command } from '../types';
import { COMMAND_PATHS, COMMAND_IDS, ERROR_MESSAGES } from '../constants';

/**
 * Paste Values command implementation
 * Pastes only values without formulas or formatting
 */
const pasteValuesCommand = (spreadInstance: any): void => {
  try {
    const sheet = spreadInstance.getActiveSheet();
    const selections = sheet.getSelections();
    
    if (!selections || selections.length === 0) {
      throw new Error(ERROR_MESSAGES.NO_SELECTION);
    }

    // Get clipboard data
    const clipboardData = spreadInstance.getClipboard();
    if (!clipboardData) {
      throw new Error(ERROR_MESSAGES.NO_CLIPBOARD_DATA);
    }

    const selection = selections[0];
    const startRow = selection.row;
    const startCol = selection.col;

    // Paste values only (without formulas or formatting)
    sheet.pasteSpecial(startRow, startCol, clipboardData, {
      pasteOption: 1, // Values only
      operation: 0,   // None
      skipBlanks: false,
      transpose: false
    });
  } catch (error) {
    console.error('Paste Values command failed:', error);
    throw error;
  }
};

/**
 * Border Bottom command implementation
 * Adds bottom border to selected cells
 */
const borderBottomCommand = (spreadInstance: any): void => {
  try {
    const sheet = spreadInstance.getActiveSheet();
    const selections = sheet.getSelections();
    
    if (!selections || selections.length === 0) {
      throw new Error(ERROR_MESSAGES.NO_SELECTION);
    }

    const selection = selections[0];
    const range = sheet.getRange(selection.row, selection.col, selection.rowCount, selection.colCount);
    
    // Create border style
    const borderStyle = {
      color: '#000000',
      style: 1 // Solid line
    };

    // Apply bottom border
    range.setBorder(borderStyle, { bottom: true });
  } catch (error) {
    console.error('Border Bottom command failed:', error);
    throw error;
  }
};

/**
 * Border Top command implementation
 * Adds top border to selected cells
 */
const borderTopCommand = (spreadInstance: any): void => {
  try {
    const sheet = spreadInstance.getActiveSheet();
    const selections = sheet.getSelections();
    
    if (!selections || selections.length === 0) {
      throw new Error(ERROR_MESSAGES.NO_SELECTION);
    }

    const selection = selections[0];
    const range = sheet.getRange(selection.row, selection.col, selection.rowCount, selection.colCount);
    
    // Create border style
    const borderStyle = {
      color: '#000000',
      style: 1 // Solid line
    };

    // Apply top border
    range.setBorder(borderStyle, { top: true });
  } catch (error) {
    console.error('Border Top command failed:', error);
    throw error;
  }
};

/**
 * AutoFit Column command implementation
 * Adjusts column width to fit content of selected cells
 */
const autoFitColumnCommand = (spreadInstance: any): void => {
  try {
    const sheet = spreadInstance.getActiveSheet();
    const selections = sheet.getSelections();
    
    if (!selections || selections.length === 0) {
      throw new Error(ERROR_MESSAGES.NO_SELECTION);
    }

    const selection = selections[0];
    
    // Auto fit all columns in the selection
    for (let col = selection.col; col < selection.col + selection.colCount; col++) {
      sheet.autoFitColumn(col);
    }
  } catch (error) {
    console.error('AutoFit Column command failed:', error);
    throw error;
  }
};

/**
 * Sort Descending command implementation
 * Sorts selected cells in descending order
 */
const sortDescendingCommand = (spreadInstance: any): void => {
  try {
    const sheet = spreadInstance.getActiveSheet();
    const selections = sheet.getSelections();
    
    if (!selections || selections.length === 0) {
      throw new Error(ERROR_MESSAGES.NO_SELECTION);
    }

    const selection = selections[0];
    
    // Create sort info for descending order
    const sortInfo = {
      range: {
        row: selection.row,
        col: selection.col,
        rowCount: selection.rowCount,
        colCount: selection.colCount
      },
      sortInfos: [{
        index: 0, // Sort by first column in selection
        ascending: false // Descending order
      }]
    };

    // Perform the sort
    sheet.sort(sortInfo);
  } catch (error) {
    console.error('Sort Descending command failed:', error);
    throw error;
  }
};

/**
 * Creates the default set of 5 core commands
 * Each command includes proper error handling and SpreadJS API integration
 */
export const createDefaultCommands = (): Command[] => {
  return [
    {
      id: COMMAND_IDS.PASTE_VALUES,
      path: COMMAND_PATHS.PASTE_VALUES,
      description: 'Paste Values',
      execute: pasteValuesCommand,
      canExecute: (spreadInstance: any) => {
        const sheet = spreadInstance.getActiveSheet();
        const selections = sheet.getSelections();
        const clipboardData = spreadInstance.getClipboard();
        return !!(selections && selections.length > 0 && clipboardData);
      }
    },
    {
      id: COMMAND_IDS.BORDER_BOTTOM,
      path: COMMAND_PATHS.BORDER_BOTTOM,
      description: 'Border Bottom',
      execute: borderBottomCommand,
      canExecute: (spreadInstance: any) => {
        const sheet = spreadInstance.getActiveSheet();
        const selections = sheet.getSelections();
        return selections && selections.length > 0;
      }
    },
    {
      id: COMMAND_IDS.BORDER_TOP,
      path: COMMAND_PATHS.BORDER_TOP,
      description: 'Border Top',
      execute: borderTopCommand,
      canExecute: (spreadInstance: any) => {
        const sheet = spreadInstance.getActiveSheet();
        const selections = sheet.getSelections();
        return selections && selections.length > 0;
      }
    },
    {
      id: COMMAND_IDS.AUTOFIT_COLUMN,
      path: COMMAND_PATHS.AUTOFIT_COLUMN,
      description: 'AutoFit Column',
      execute: autoFitColumnCommand,
      canExecute: (spreadInstance: any) => {
        const sheet = spreadInstance.getActiveSheet();
        const selections = sheet.getSelections();
        return selections && selections.length > 0;
      }
    },
    {
      id: COMMAND_IDS.SORT_DESCENDING,
      path: COMMAND_PATHS.SORT_DESCENDING,
      description: 'Sort Descending',
      execute: sortDescendingCommand,
      canExecute: (spreadInstance: any) => {
        const sheet = spreadInstance.getActiveSheet();
        const selections = sheet.getSelections();
        return selections && selections.length > 0 && selections[0].rowCount > 1;
      }
    }
  ];
};