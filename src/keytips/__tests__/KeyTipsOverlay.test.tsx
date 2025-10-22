/**
 * KeyTipsOverlay Component Tests
 * 
 * Tests for UI rendering, interactions, and event handling.
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { KeyTipsOverlay } from '../components/KeyTipsOverlay';

describe('KeyTipsOverlay', () => {
  const defaultProps = {
    isActive: true,
    currentSequence: ['H', 'V'],
    availableKeys: ['F', 'T', 'S'],
    onCancel: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should not render when isActive is false', () => {
      render(
        <KeyTipsOverlay
          {...defaultProps}
          isActive={false}
        />
      );

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should render overlay when isActive is true', () => {
      render(<KeyTipsOverlay {...defaultProps} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByLabelText('KeyTips Navigation')).toBeInTheDocument();
    });

    it('should display the title correctly', () => {
      render(<KeyTipsOverlay {...defaultProps} />);

      expect(screen.getByText('KeyTips Navigation')).toBeInTheDocument();
    });

    it('should render KeySequenceDisplay component', () => {
      render(<KeyTipsOverlay {...defaultProps} />);

      // Check that current sequence is displayed
      expect(screen.getByText('Current:')).toBeInTheDocument();
      expect(screen.getByText('Available:')).toBeInTheDocument();
    });

    it('should display close button', () => {
      render(<KeyTipsOverlay {...defaultProps} />);

      const closeButton = screen.getByLabelText('Close KeyTips');
      expect(closeButton).toBeInTheDocument();
      expect(closeButton).toHaveAttribute('title', 'Press Escape or click outside to close');
    });

    it('should display instruction text', () => {
      render(<KeyTipsOverlay {...defaultProps} />);

      expect(screen.getByText('Press Escape or click outside to cancel')).toBeInTheDocument();
    });
  });

  describe('Interactions', () => {
    it('should call onCancel when close button is clicked', () => {
      render(<KeyTipsOverlay {...defaultProps} />);

      const closeButton = screen.getByLabelText('Close KeyTips');
      fireEvent.click(closeButton);

      expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
    });

    it('should call onCancel when Escape key is pressed', async () => {
      render(<KeyTipsOverlay {...defaultProps} />);

      fireEvent.keyDown(document, { key: 'Escape' });

      await waitFor(() => {
        expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
      });
    });

    it('should not call onCancel for other keys', async () => {
      render(<KeyTipsOverlay {...defaultProps} />);

      fireEvent.keyDown(document, { key: 'Enter' });
      fireEvent.keyDown(document, { key: 'Space' });

      await waitFor(() => {
        expect(defaultProps.onCancel).not.toHaveBeenCalled();
      });
    });

    it('should call onCancel when clicking outside the overlay', async () => {
      render(
        <div>
          <div data-testid="outside-element">Outside</div>
          <KeyTipsOverlay {...defaultProps} />
        </div>
      );

      const outsideElement = screen.getByTestId('outside-element');
      fireEvent.mouseDown(outsideElement);

      await waitFor(() => {
        expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
      });
    });

    it('should not call onCancel when clicking inside the overlay', async () => {
      render(<KeyTipsOverlay {...defaultProps} />);

      const overlay = screen.getByRole('dialog');
      fireEvent.mouseDown(overlay);

      await waitFor(() => {
        expect(defaultProps.onCancel).not.toHaveBeenCalled();
      });
    });
  });

  describe('Event Cleanup', () => {
    it('should remove event listeners when component unmounts', () => {
      const addEventListenerSpy = jest.spyOn(document, 'addEventListener');
      const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');

      const { unmount } = render(<KeyTipsOverlay {...defaultProps} />);

      // Verify listeners were added
      expect(addEventListenerSpy).toHaveBeenCalledWith('mousedown', expect.any(Function));
      expect(addEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));

      unmount();

      // Verify listeners were removed
      expect(removeEventListenerSpy).toHaveBeenCalledWith('mousedown', expect.any(Function));
      expect(removeEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));

      addEventListenerSpy.mockRestore();
      removeEventListenerSpy.mockRestore();
    });

    it('should not add event listeners when isActive is false', () => {
      const addEventListenerSpy = jest.spyOn(document, 'addEventListener');

      render(
        <KeyTipsOverlay
          {...defaultProps}
          isActive={false}
        />
      );

      expect(addEventListenerSpy).not.toHaveBeenCalled();

      addEventListenerSpy.mockRestore();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<KeyTipsOverlay {...defaultProps} />);

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-label', 'KeyTips Navigation');
      expect(dialog).toHaveAttribute('aria-modal', 'true');
    });

    it('should have accessible close button', () => {
      render(<KeyTipsOverlay {...defaultProps} />);

      const closeButton = screen.getByLabelText('Close KeyTips');
      expect(closeButton).toBeInTheDocument();
    });
  });

  describe('Styling and Positioning', () => {
    it('should apply correct positioning styles', () => {
      render(<KeyTipsOverlay {...defaultProps} />);

      const overlay = screen.getByRole('dialog');
      const styles = window.getComputedStyle(overlay);
      
      expect(overlay).toHaveStyle({
        position: 'fixed',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)'
      });
    });

    it('should have high z-index for proper layering', () => {
      render(<KeyTipsOverlay {...defaultProps} />);

      const overlay = screen.getByRole('dialog');
      expect(overlay).toHaveStyle({ zIndex: '10000' });
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty current sequence', () => {
      render(
        <KeyTipsOverlay
          {...defaultProps}
          currentSequence={[]}
        />
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should handle empty available keys', () => {
      render(
        <KeyTipsOverlay
          {...defaultProps}
          availableKeys={[]}
        />
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should handle long sequences and key lists', () => {
      render(
        <KeyTipsOverlay
          {...defaultProps}
          currentSequence={['A', 'B', 'C', 'D', 'E']}
          availableKeys={['F', 'G', 'H', 'I', 'J', 'K', 'L', 'M']}
        />
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });
});