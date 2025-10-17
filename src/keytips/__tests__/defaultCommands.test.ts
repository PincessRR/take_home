/**
 * Unit tests for default command implementations
 * Tests each of the 5 core KeyTips commands
 */

import { createDefaultCommands } from '../commands/defaultCommands';
import { COMMAND_IDS, ERROR_MESSAGES } from '../constants';

// Mock SpreadJS instance
const createMockSpreadInstance = () => {
  const mockSheet = {
    getSelections: jest.fn(),
    getRange: jest.fn(),
    autoFitColumn: jest.fn(),
    sort: jest.fn(),
    pasteSpecial: jest.fn(),
    setValue: jest.fn(),
    getValue: jest.fn()
  };

  const mockRange = {
    setBorder: jest.fn()
  };

  const mockSpread = {
    getActiveSheet: jest.fn(() => mockSheet),
    getClipboard: jest.fn()
  };

  mockSheet.getRange.mockReturnValue(mockRange);

  return { mockSpread, mockSheet, mockRange };
};

describe('Default Commands', () => {
  let commands: any[];
  let mockSpread: any;
  let mockSheet: any;
  let mockRange: any;

  beforeEach(() => {
    commands = createDefaultCommands();
    const mocks = createMockSpreadInstance();
    mockSpread = mocks.mockSpread;
    mockSheet = mocks.mockSheet;
    mockRange = mocks.mockRange;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Command Registration', () => {
    test('should create 5 commands', () => {
      expect(commands).toHaveLength(5);
    });    
test('should have correct command IDs', () => {
      const commandIds = commands.map(cmd => cmd.id);
      expect(commandIds).toContain(COMMAND_IDS.PASTE_VALUES);
      expect(commandIds).toContain(COMMAND_IDS.BORDER_BOTTOM);
      expect(commandIds).toContain(COMMAND_IDS.BORDER_TOP);
      expect(commandIds).toContain(COMMAND_IDS.AUTOFIT_COLUMN);
      expect(commandIds).toContain(COMMAND_IDS.SORT_DESCENDING);
    });
  });

  describe('Paste Values Command', () => {
    let pasteValuesCommand: any;

    beforeEach(() => {
      pasteValuesCommand = commands.find(cmd => cmd.id === COMMAND_IDS.PASTE_VALUES);
    });

    test('should execute paste values with valid selection and clipboard', () => {
      const mockSelection = { row: 0, col: 0, rowCount: 1, colCount: 1 };
      const mockClipboard = { data: 'test' };
      
      mockSheet.getSelections.mockReturnValue([mockSelection]);
      mockSpread.getClipboard.mockReturnValue(mockClipboard);

      expect(() => pasteValuesCommand.execute(mockSpread)).not.toThrow();
      expect(mockSheet.pasteSpecial).toHaveBeenCalledWith(0, 0, mockClipboard, {
        pasteOption: 1,
        operation: 0,
        skipBlanks: false,
        transpose: false
      });
    });

    test('should throw error when no selection', () => {
      mockSheet.getSelections.mockReturnValue([]);
      mockSpread.getClipboard.mockReturnValue({ data: 'test' });

      expect(() => pasteValuesCommand.execute(mockSpread)).toThrow(ERROR_MESSAGES.NO_SELECTION);
    });

    test('should throw error when no clipboard data', () => {
      const mockSelection = { row: 0, col: 0, rowCount: 1, colCount: 1 };
      mockSheet.getSelections.mockReturnValue([mockSelection]);
      mockSpread.getClipboard.mockReturnValue(null);

      expect(() => pasteValuesCommand.execute(mockSpread)).toThrow(ERROR_MESSAGES.NO_CLIPBOARD_DATA);
    });

    test('canExecute should return true with selection and clipboard', () => {
      const mockSelection = { row: 0, col: 0, rowCount: 1, colCount: 1 };
      mockSheet.getSelections.mockReturnValue([mockSelection]);
      mockSpread.getClipboard.mockReturnValue({ data: 'test' });

      expect(pasteValuesCommand.canExecute(mockSpread)).toBe(true);
    });

    test('canExecute should return false without selection', () => {
      mockSheet.getSelections.mockReturnValue([]);
      mockSpread.getClipboard.mockReturnValue({ data: 'test' });

      expect(pasteValuesCommand.canExecute(mockSpread)).toBe(false);
    });
  }); 
 describe('Border Bottom Command', () => {
    let borderBottomCommand: any;

    beforeEach(() => {
      borderBottomCommand = commands.find(cmd => cmd.id === COMMAND_IDS.BORDER_BOTTOM);
    });

    test('should execute border bottom with valid selection', () => {
      const mockSelection = { row: 1, col: 2, rowCount: 3, colCount: 4 };
      mockSheet.getSelections.mockReturnValue([mockSelection]);

      expect(() => borderBottomCommand.execute(mockSpread)).not.toThrow();
      expect(mockSheet.getRange).toHaveBeenCalledWith(1, 2, 3, 4);
      expect(mockRange.setBorder).toHaveBeenCalledWith(
        { color: '#000000', style: 1 },
        { bottom: true }
      );
    });

    test('should throw error when no selection', () => {
      mockSheet.getSelections.mockReturnValue([]);

      expect(() => borderBottomCommand.execute(mockSpread)).toThrow(ERROR_MESSAGES.NO_SELECTION);
    });

    test('canExecute should return true with selection', () => {
      const mockSelection = { row: 0, col: 0, rowCount: 1, colCount: 1 };
      mockSheet.getSelections.mockReturnValue([mockSelection]);

      expect(borderBottomCommand.canExecute(mockSpread)).toBe(true);
    });

    test('canExecute should return false without selection', () => {
      mockSheet.getSelections.mockReturnValue([]);

      expect(borderBottomCommand.canExecute(mockSpread)).toBe(false);
    });
  });

  describe('Border Top Command', () => {
    let borderTopCommand: any;

    beforeEach(() => {
      borderTopCommand = commands.find(cmd => cmd.id === COMMAND_IDS.BORDER_TOP);
    });

    test('should execute border top with valid selection', () => {
      const mockSelection = { row: 1, col: 2, rowCount: 3, colCount: 4 };
      mockSheet.getSelections.mockReturnValue([mockSelection]);

      expect(() => borderTopCommand.execute(mockSpread)).not.toThrow();
      expect(mockSheet.getRange).toHaveBeenCalledWith(1, 2, 3, 4);
      expect(mockRange.setBorder).toHaveBeenCalledWith(
        { color: '#000000', style: 1 },
        { top: true }
      );
    });

    test('should throw error when no selection', () => {
      mockSheet.getSelections.mockReturnValue([]);

      expect(() => borderTopCommand.execute(mockSpread)).toThrow(ERROR_MESSAGES.NO_SELECTION);
    });

    test('canExecute should return true with selection', () => {
      const mockSelection = { row: 0, col: 0, rowCount: 1, colCount: 1 };
      mockSheet.getSelections.mockReturnValue([mockSelection]);

      expect(borderTopCommand.canExecute(mockSpread)).toBe(true);
    });
  });

  describe('AutoFit Column Command', () => {
    let autoFitCommand: any;

    beforeEach(() => {
      autoFitCommand = commands.find(cmd => cmd.id === COMMAND_IDS.AUTOFIT_COLUMN);
    });

    test('should execute autofit for single column', () => {
      const mockSelection = { row: 0, col: 2, rowCount: 5, colCount: 1 };
      mockSheet.getSelections.mockReturnValue([mockSelection]);

      expect(() => autoFitCommand.execute(mockSpread)).not.toThrow();
      expect(mockSheet.autoFitColumn).toHaveBeenCalledWith(2);
      expect(mockSheet.autoFitColumn).toHaveBeenCalledTimes(1);
    });

    test('should execute autofit for multiple columns', () => {
      const mockSelection = { row: 0, col: 1, rowCount: 5, colCount: 3 };
      mockSheet.getSelections.mockReturnValue([mockSelection]);

      expect(() => autoFitCommand.execute(mockSpread)).not.toThrow();
      expect(mockSheet.autoFitColumn).toHaveBeenCalledWith(1);
      expect(mockSheet.autoFitColumn).toHaveBeenCalledWith(2);
      expect(mockSheet.autoFitColumn).toHaveBeenCalledWith(3);
      expect(mockSheet.autoFitColumn).toHaveBeenCalledTimes(3);
    });

    test('should throw error when no selection', () => {
      mockSheet.getSelections.mockReturnValue([]);

      expect(() => autoFitCommand.execute(mockSpread)).toThrow(ERROR_MESSAGES.NO_SELECTION);
    });

    test('canExecute should return true with selection', () => {
      const mockSelection = { row: 0, col: 0, rowCount: 1, colCount: 1 };
      mockSheet.getSelections.mockReturnValue([mockSelection]);

      expect(autoFitCommand.canExecute(mockSpread)).toBe(true);
    });
  });

  describe('Sort Descending Command', () => {
    let sortCommand: any;

    beforeEach(() => {
      sortCommand = commands.find(cmd => cmd.id === COMMAND_IDS.SORT_DESCENDING);
    });

    test('should execute sort descending with valid selection', () => {
      const mockSelection = { row: 1, col: 2, rowCount: 5, colCount: 3 };
      mockSheet.getSelections.mockReturnValue([mockSelection]);

      expect(() => sortCommand.execute(mockSpread)).not.toThrow();
      expect(mockSheet.sort).toHaveBeenCalledWith({
        range: {
          row: 1,
          col: 2,
          rowCount: 5,
          colCount: 3
        },
        sortInfos: [{
          index: 0,
          ascending: false
        }]
      });
    });

    test('should throw error when no selection', () => {
      mockSheet.getSelections.mockReturnValue([]);

      expect(() => sortCommand.execute(mockSpread)).toThrow(ERROR_MESSAGES.NO_SELECTION);
    });

    test('canExecute should return true with multi-row selection', () => {
      const mockSelection = { row: 0, col: 0, rowCount: 3, colCount: 1 };
      mockSheet.getSelections.mockReturnValue([mockSelection]);

      expect(sortCommand.canExecute(mockSpread)).toBe(true);
    });

    test('canExecute should return false with single-row selection', () => {
      const mockSelection = { row: 0, col: 0, rowCount: 1, colCount: 1 };
      mockSheet.getSelections.mockReturnValue([mockSelection]);

      expect(sortCommand.canExecute(mockSpread)).toBe(false);
    });
  });
});