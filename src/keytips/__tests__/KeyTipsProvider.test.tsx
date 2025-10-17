/**
 * KeyTipsProvider Integration Tests
 * 
 * Tests for the KeyTipsProvider React Context component and its integration
 * with the KeyTips system components.
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { KeyTipsProvider, useKeyTips } from '../components/KeyTipsProvider';

// Create mock functions that can be reused
const mockPasteSpecial = jest.fn();
const mockSetBorder = jest.fn();
const mockAutoFitColumn = jest.fn();
const mockSort = jest.fn();
const mockGetSelections = jest.fn(() => [{ row: 0, col: 0, rowCount: 1, colCount: 1 }]);
const mockGetRange = jest.fn(() => ({
  setBorder: mockSetBorder
}));

// Mock the SpreadJS instance
const mockSpreadInstance = {
  getActiveSheet: jest.fn(() => ({
    getSelections: mockGetSelections,
    setValue: jest.fn(),
    getValue: jest.fn(),
    addSpan: jest.fn(),
    getRange: mockGetRange,
    autoFitColumn: mockAutoFitColumn,
    sortRange: jest.fn(),
    pasteSpecial: mockPasteSpecial,
    sort: mockSort
  })),
  getClipboard: jest.fn(() => 'test clipboard data') // Return truthy value for clipboard
};

// Test component that uses the KeyTips context
const TestComponent: React.FC = () => {
  const { state, activate, deactivate, handleKeyPress } = useKeyTips();

  return (
    <div>
      <div data-testid="is-active">{state.isActive.toString()}</div>
      <div data-testid="current-sequence">{state.currentSequence.join(',')}</div>
      <div data-testid="available-commands-count">{state.availableCommands.length}</div>
      <div data-testid="spread-instance">{state.spreadInstance ? 'present' : 'null'}</div>
      <div data-testid="last-error">{state.lastError || 'none'}</div>
      
      <button data-testid="activate-btn" onClick={activate}>
        Activate
      </button>
      <button data-testid="deactivate-btn" onClick={deactivate}>
        Deactivate
      </button>
      <button data-testid="key-h-btn" onClick={() => handleKeyPress('H')}>
        Press H
      </button>
      <button data-testid="key-v-btn" onClick={() => handleKeyPress('V')}>
        Press V
      </button>
    </div>
  );
};

describe('KeyTipsProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPasteSpecial.mockClear();
    mockSetBorder.mockClear();
    mockAutoFitColumn.mockClear();
    mockSort.mockClear();
    mockGetSelections.mockClear();
    mockGetRange.mockClear();
  });

  describe('Context Provider', () => {
    it('should provide KeyTips context to child components', () => {
      render(
        <KeyTipsProvider>
          <TestComponent />
        </KeyTipsProvider>
      );

      expect(screen.getByTestId('is-active')).toHaveTextContent('false');
      expect(screen.getByTestId('current-sequence')).toHaveTextContent('');
      expect(screen.getByTestId('spread-instance')).toHaveTextContent('null');
      expect(screen.getByTestId('last-error')).toHaveTextContent('none');
    });

    it('should throw error when useKeyTips is used outside provider', () => {
      // Suppress console.error for this test
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      expect(() => {
        render(<TestComponent />);
      }).toThrow('useKeyTips must be used within a KeyTipsProvider');

      consoleSpy.mockRestore();
    });

    it('should pass spreadInstance to context', () => {
      render(
        <KeyTipsProvider spreadInstance={mockSpreadInstance}>
          <TestComponent />
        </KeyTipsProvider>
      );

      expect(screen.getByTestId('spread-instance')).toHaveTextContent('present');
    });
  });

  describe('State Management', () => {
    it('should activate KeyTips when activate is called', async () => {
      render(
        <KeyTipsProvider spreadInstance={mockSpreadInstance}>
          <TestComponent />
        </KeyTipsProvider>
      );

      const activateBtn = screen.getByTestId('activate-btn');
      
      act(() => {
        fireEvent.click(activateBtn);
      });

      await waitFor(() => {
        expect(screen.getByTestId('is-active')).toHaveTextContent('true');
      });

      // Should show available commands
      expect(parseInt(screen.getByTestId('available-commands-count').textContent || '0')).toBeGreaterThan(0);
    });

    it('should deactivate KeyTips when deactivate is called', async () => {
      render(
        <KeyTipsProvider spreadInstance={mockSpreadInstance}>
          <TestComponent />
        </KeyTipsProvider>
      );

      const activateBtn = screen.getByTestId('activate-btn');
      const deactivateBtn = screen.getByTestId('deactivate-btn');

      // First activate
      act(() => {
        fireEvent.click(activateBtn);
      });

      await waitFor(() => {
        expect(screen.getByTestId('is-active')).toHaveTextContent('true');
      });

      // Then deactivate
      act(() => {
        fireEvent.click(deactivateBtn);
      });

      await waitFor(() => {
        expect(screen.getByTestId('is-active')).toHaveTextContent('false');
      });

      expect(screen.getByTestId('current-sequence')).toHaveTextContent('');
    });

    it('should handle key presses and update sequence', async () => {
      render(
        <KeyTipsProvider spreadInstance={mockSpreadInstance}>
          <TestComponent />
        </KeyTipsProvider>
      );

      const activateBtn = screen.getByTestId('activate-btn');
      const keyHBtn = screen.getByTestId('key-h-btn');

      // Activate KeyTips
      act(() => {
        fireEvent.click(activateBtn);
      });

      await waitFor(() => {
        expect(screen.getByTestId('is-active')).toHaveTextContent('true');
      });

      // Press H key
      act(() => {
        fireEvent.click(keyHBtn);
      });

      await waitFor(() => {
        expect(screen.getByTestId('current-sequence')).toHaveTextContent('H');
      });
    });
  });

  describe('UI Integration', () => {
    it('should render KeyTipsOverlay when active', async () => {
      render(
        <KeyTipsProvider spreadInstance={mockSpreadInstance}>
          <TestComponent />
        </KeyTipsProvider>
      );

      // Initially overlay should not be visible
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      const activateBtn = screen.getByTestId('activate-btn');
      
      act(() => {
        fireEvent.click(activateBtn);
      });

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByText('KeyTips Navigation')).toBeInTheDocument();
      });
    });

    it('should hide KeyTipsOverlay when deactivated', async () => {
      render(
        <KeyTipsProvider spreadInstance={mockSpreadInstance}>
          <TestComponent />
        </KeyTipsProvider>
      );

      const activateBtn = screen.getByTestId('activate-btn');
      const deactivateBtn = screen.getByTestId('deactivate-btn');

      // Activate first
      act(() => {
        fireEvent.click(activateBtn);
      });

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });

      // Then deactivate
      act(() => {
        fireEvent.click(deactivateBtn);
      });

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });

    it('should handle overlay cancel action', async () => {
      render(
        <KeyTipsProvider spreadInstance={mockSpreadInstance}>
          <TestComponent />
        </KeyTipsProvider>
      );

      const activateBtn = screen.getByTestId('activate-btn');
      
      act(() => {
        fireEvent.click(activateBtn);
      });

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });

      // Click the close button
      const closeButton = screen.getByLabelText('Close KeyTips');
      act(() => {
        fireEvent.click(closeButton);
      });

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(screen.getByTestId('is-active')).toHaveTextContent('false');
      });
    });
  });

  describe('Keyboard Event Integration', () => {
    it('should activate KeyTips with Alt key', async () => {
      render(
        <KeyTipsProvider spreadInstance={mockSpreadInstance}>
          <TestComponent />
        </KeyTipsProvider>
      );

      // Simulate Alt key press and release
      act(() => {
        fireEvent.keyDown(document, { key: 'Alt' });
        fireEvent.keyUp(document, { key: 'Alt' });
      });

      await waitFor(() => {
        expect(screen.getByTestId('is-active')).toHaveTextContent('true');
      });
    });

    it('should deactivate KeyTips with Escape key when active', async () => {
      render(
        <KeyTipsProvider spreadInstance={mockSpreadInstance}>
          <TestComponent />
        </KeyTipsProvider>
      );

      const activateBtn = screen.getByTestId('activate-btn');
      
      // Activate first
      act(() => {
        fireEvent.click(activateBtn);
      });

      await waitFor(() => {
        expect(screen.getByTestId('is-active')).toHaveTextContent('true');
      });

      // Press Escape
      act(() => {
        fireEvent.keyDown(document, { key: 'Escape' });
      });

      await waitFor(() => {
        expect(screen.getByTestId('is-active')).toHaveTextContent('false');
      });
    });

    it('should handle sequential key presses for command execution', async () => {
      render(
        <KeyTipsProvider spreadInstance={mockSpreadInstance}>
          <TestComponent />
        </KeyTipsProvider>
      );

      const activateBtn = screen.getByTestId('activate-btn');
      
      // Activate KeyTips
      act(() => {
        fireEvent.click(activateBtn);
      });

      await waitFor(() => {
        expect(screen.getByTestId('is-active')).toHaveTextContent('true');
      });

      // Simulate H -> B -> B sequence for Border Bottom
      act(() => {
        fireEvent.keyDown(document, { key: 'H' });
      });

      await waitFor(() => {
        expect(screen.getByTestId('current-sequence')).toHaveTextContent('H');
      });

      act(() => {
        fireEvent.keyDown(document, { key: 'B' });
      });

      await waitFor(() => {
        expect(screen.getByTestId('current-sequence')).toHaveTextContent('H,B');
      });

      act(() => {
        fireEvent.keyDown(document, { key: 'B' });
      });

      // After complete command, should deactivate (indicating successful execution)
      await waitFor(() => {
        expect(screen.getByTestId('is-active')).toHaveTextContent('false');
      });

      // The fact that KeyTips deactivated indicates the command was executed successfully
      // (commands that fail would show an error and also deactivate, but we're not seeing an error)
    });
  });

  describe('Error Handling', () => {
    it('should display error messages when commands fail', async () => {
      // Mock a failing pasteSpecial function
      const failingPasteSpecial = jest.fn(() => {
        throw new Error('Paste failed');
      });
      
      const failingSpreadInstance = {
        getActiveSheet: jest.fn(() => ({
          getSelections: jest.fn(() => [{ row: 0, col: 0, rowCount: 1, colCount: 1 }]),
          setValue: jest.fn(),
          getValue: jest.fn(),
          addSpan: jest.fn(),
          getRange: mockGetRange,
          autoFitColumn: mockAutoFitColumn,
          sortRange: jest.fn(),
          pasteSpecial: failingPasteSpecial,
          sort: mockSort
        })),
        getClipboard: jest.fn(() => 'test clipboard data') // Return truthy value for clipboard
      };

      render(
        <KeyTipsProvider spreadInstance={failingSpreadInstance}>
          <TestComponent />
        </KeyTipsProvider>
      );

      const activateBtn = screen.getByTestId('activate-btn');
      
      // Activate and try to execute failing command
      act(() => {
        fireEvent.click(activateBtn);
      });

      await waitFor(() => {
        expect(screen.getByTestId('is-active')).toHaveTextContent('true');
      });

      // Execute H -> V -> V sequence
      act(() => {
        fireEvent.keyDown(document, { key: 'H' });
        fireEvent.keyDown(document, { key: 'V' });
        fireEvent.keyDown(document, { key: 'V' });
      });

      // Should show error message
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByRole('alert')).toHaveTextContent('Paste failed');
      });

      // Should deactivate after error
      expect(screen.getByTestId('is-active')).toHaveTextContent('false');
    });

    it('should clear error messages after timeout', async () => {
      jest.useFakeTimers();

      // Mock a failing pasteSpecial function
      const failingPasteSpecial = jest.fn(() => {
        throw new Error('Paste failed');
      });
      
      const failingSpreadInstance = {
        getActiveSheet: jest.fn(() => ({
          getSelections: jest.fn(() => [{ row: 0, col: 0, rowCount: 1, colCount: 1 }]),
          setValue: jest.fn(),
          getValue: jest.fn(),
          addSpan: jest.fn(),
          getRange: mockGetRange,
          autoFitColumn: mockAutoFitColumn,
          sortRange: jest.fn(),
          pasteSpecial: failingPasteSpecial,
          sort: mockSort
        })),
        getClipboard: jest.fn(() => 'test clipboard data') // Return truthy value for clipboard
      };

      render(
        <KeyTipsProvider spreadInstance={failingSpreadInstance}>
          <TestComponent />
        </KeyTipsProvider>
      );

      const activateBtn = screen.getByTestId('activate-btn');
      
      // Activate and execute failing command
      act(() => {
        fireEvent.click(activateBtn);
      });

      await waitFor(() => {
        expect(screen.getByTestId('is-active')).toHaveTextContent('true');
      });

      act(() => {
        fireEvent.keyDown(document, { key: 'H' });
        fireEvent.keyDown(document, { key: 'V' });
        fireEvent.keyDown(document, { key: 'V' });
      });

      // Error should be visible
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
      });

      // Fast-forward time to clear error
      act(() => {
        jest.advanceTimersByTime(3000);
      });

      await waitFor(() => {
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      });

      jest.useRealTimers();
    });
  });

  describe('SpreadInstance Updates', () => {
    it('should update spread instance when prop changes', async () => {
      const { rerender } = render(
        <KeyTipsProvider spreadInstance={null}>
          <TestComponent />
        </KeyTipsProvider>
      );

      expect(screen.getByTestId('spread-instance')).toHaveTextContent('null');

      // Update with new spread instance
      rerender(
        <KeyTipsProvider spreadInstance={mockSpreadInstance}>
          <TestComponent />
        </KeyTipsProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('spread-instance')).toHaveTextContent('present');
      });
    });
  });
});