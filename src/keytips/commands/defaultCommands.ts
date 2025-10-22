/**
 * Default Commands
 * 
 * Creates the 5 core KeyTips commands as specified in the requirements.
 * Each command implements the corresponding SpreadJS functionality.
 */

import { Command } from '../types';
import { COMMAND_PATHS, COMMAND_IDS, ERROR_MESSAGES } from '../constants';
import * as GC from '@mescius/spread-sheets';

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
const borderBottomCommand = (spreadInstance: GC.Spread.Sheets.Workbook): void => {
  try {
    const sheet = spreadInstance.getActiveSheet();
    const selections = sheet.getSelections();

    if (!selections || selections.length === 0) {
      throw new Error(ERROR_MESSAGES.NO_SELECTION);
    }

    const selection = selections[0];
    const range = sheet.getRange(selection.row, selection.col, selection.rowCount, selection.colCount);


    // Apply bottom border
    range.borderBottom(new GC.Spread.Sheets.LineBorder('#000000',GC.Spread.Sheets.LineStyle.medium));
    
   // setBorder(borderStyle, { bottom: true });
  } catch (error) {
    console.error('Border Bottom command failed:', error);
    throw error;
  }
};

/**
 * Border Top command implementation
 * Adds top border to selected cells
 */
const borderTopCommand = (spreadInstance: GC.Spread.Sheets.Workbook): void => {
  try {
    const sheet = spreadInstance.getActiveSheet();
    const selections = sheet.getSelections();

    if (!selections || selections.length === 0) {
      throw new Error(ERROR_MESSAGES.NO_SELECTION);
    }

    const selection = selections[0];
    const range = sheet.getRange(selection.row, selection.col, selection.rowCount, selection.colCount);

    // Apply top border
    range.borderTop(new GC.Spread.Sheets.LineBorder('#000000',GC.Spread.Sheets.LineStyle.medium));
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
 * Sorts selected cells in descending order using manual implementation
 */
const sortDescendingCommand = (spreadInstance: any): void => {
  try {
    const sheet = spreadInstance.getActiveSheet();
    const selections = sheet.getSelections();

    if (!selections || selections.length === 0) {
      throw new Error(ERROR_MESSAGES.NO_SELECTION);
    }

    const selection = selections[0];

    // For single column selection, sort that column
    if (selection.colCount === 1) {
      // Get all values from the selected column
      const values: { value: any; row: number }[] = [];
      for (let row = selection.row; row < selection.row + selection.rowCount; row++) {
        const value = sheet.getValue(row, selection.col);
        values.push({ value, row });
      }

      // Sort values in descending order
      values.sort((a, b) => {
        // Handle different data types
        if (typeof a.value === 'number' && typeof b.value === 'number') {
          return b.value - a.value; // Descending numeric sort
        }
        // Handle null/undefined values
        if (a.value == null && b.value == null) return 0;
        if (a.value == null) return 1; // null values go to end
        if (b.value == null) return -1;

        // Convert to string for comparison
        const aStr = String(a.value);
        const bStr = String(b.value);
        return bStr.localeCompare(aStr); // Descending string sort
      });

      // Write sorted values back to the column
      for (let i = 0; i < values.length; i++) {
        sheet.setValue(selection.row + i, selection.col, values[i].value);
      }
    } else {
      // For multi-column selection, sort rows by the first column
      const rows: { values: any[]; rowIndex: number }[] = [];

      // Get all row data
      for (let row = selection.row; row < selection.row + selection.rowCount; row++) {
        const rowValues: any[] = [];
        for (let col = selection.col; col < selection.col + selection.colCount; col++) {
          rowValues.push(sheet.getValue(row, col));
        }
        rows.push({ values: rowValues, rowIndex: row });
      }

      // Sort rows by first column value in descending order
      rows.sort((a, b) => {
        const aVal = a.values[0];
        const bVal = b.values[0];

        // Handle different data types
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return bVal - aVal; // Descending numeric sort
        }
        // Handle null/undefined values
        if (aVal == null && bVal == null) return 0;
        if (aVal == null) return 1; // null values go to end
        if (bVal == null) return -1;

        // Convert to string for comparison
        const aStr = String(aVal);
        const bStr = String(bVal);
        return bStr.localeCompare(aStr); // Descending string sort
      });

      // Write sorted rows back to the selection
      for (let i = 0; i < rows.length; i++) {
        const targetRow = selection.row + i;
        for (let j = 0; j < rows[i].values.length; j++) {
          const targetCol = selection.col + j;
          sheet.setValue(targetRow, targetCol, rows[i].values[j]);
        }
      }
    }

    // Force a repaint to ensure the UI is updated
    sheet.repaint();
  } catch (error) {
    console.error("Sort Descending command failed:", error);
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