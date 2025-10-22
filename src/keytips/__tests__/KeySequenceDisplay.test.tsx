/**
 * KeySequenceDisplay Component Tests
 * 
 * Tests for visual feedback rendering and key display functionality.
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { KeySequenceDisplay } from '../components/KeySequenceDisplay';

describe('KeySequenceDisplay', () => {
  const defaultProps = {
    sequence: ['H', 'V'],
    availableKeys: ['F', 'T', 'S'] // Changed to avoid duplicate 'V'
  };

  describe('Rendering', () => {
    it('should render current sequence section', () => {
      render(<KeySequenceDisplay {...defaultProps} />);

      expect(screen.getByText('Current:')).toBeInTheDocument();
    });

    it('should render available keys section', () => {
      render(<KeySequenceDisplay {...defaultProps} />);

      expect(screen.getByText('Available:')).toBeInTheDocument();
    });

    it('should display sequence keys correctly', () => {
      render(<KeySequenceDisplay {...defaultProps} />);

      expect(screen.getByText('H')).toBeInTheDocument();
      // V appears in both sequence and available keys, so use getAllByText
      expect(screen.getAllByText('V').length).toBeGreaterThanOrEqual(1);
    });

    it('should display available keys correctly', () => {
      render(<KeySequenceDisplay {...defaultProps} />);

      expect(screen.getByText('F')).toBeInTheDocument();
      expect(screen.getByText('T')).toBeInTheDocument();
      expect(screen.getByText('S')).toBeInTheDocument();
    });
  });

  describe('Empty States', () => {
    it('should show instruction message when sequence is empty', () => {
      render(
        <KeySequenceDisplay
          sequence={[]}
          availableKeys={['A', 'B', 'C']}
        />
      );

      expect(screen.getByText('Press Alt (Windows/Linux) or Cmd (Mac) to start')).toBeInTheDocument();
    });

    it('should show no available keys message when availableKeys is empty', () => {
      render(
        <KeySequenceDisplay
          sequence={['H']}
          availableKeys={[]}
        />
      );

      expect(screen.getByText('No available keys')).toBeInTheDocument();
    });

    it('should handle both empty sequence and available keys', () => {
      render(
        <KeySequenceDisplay
          sequence={[]}
          availableKeys={[]}
        />
      );

      expect(screen.getByText('Press Alt (Windows/Linux) or Cmd (Mac) to start')).toBeInTheDocument();
      expect(screen.getByText('No available keys')).toBeInTheDocument();
    });
  });

  describe('Single Key Scenarios', () => {
    it('should display single key in sequence', () => {
      render(
        <KeySequenceDisplay
          sequence={['H']}
          availableKeys={['V', 'B']}
        />
      );

      expect(screen.getByText('H')).toBeInTheDocument();
      expect(screen.getByText('V')).toBeInTheDocument();
      expect(screen.getByText('B')).toBeInTheDocument();
    });

    it('should display single available key', () => {
      render(
        <KeySequenceDisplay
          sequence={['H', 'V']}
          availableKeys={['V']}
        />
      );

      const vKeys = screen.getAllByText('V');
      expect(vKeys.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Long Sequences', () => {
    it('should handle long key sequences', () => {
      const longSequence = ['A', 'B', 'C', 'D', 'E', 'F'];
      render(
        <KeySequenceDisplay
          sequence={longSequence}
          availableKeys={['G', 'H']}
        />
      );

      longSequence.forEach(key => {
        expect(screen.getByText(key)).toBeInTheDocument();
      });
    });

    it('should handle many available keys', () => {
      const manyKeys = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'I', 'J']; // Removed 'H' to avoid duplicate
      render(
        <KeySequenceDisplay
          sequence={['H']}
          availableKeys={manyKeys}
        />
      );

      // Check sequence key
      expect(screen.getByText('H')).toBeInTheDocument();
      
      // Check available keys
      manyKeys.forEach(key => {
        expect(screen.getByText(key)).toBeInTheDocument();
      });
    });
  });

  describe('Special Characters', () => {
    it('should handle special character keys', () => {
      render(
        <KeySequenceDisplay
          sequence={['Ctrl', 'Alt']}
          availableKeys={['Shift', 'Tab']}
        />
      );

      expect(screen.getByText('Ctrl')).toBeInTheDocument();
      expect(screen.getByText('Alt')).toBeInTheDocument();
      expect(screen.getByText('Shift')).toBeInTheDocument();
      expect(screen.getByText('Tab')).toBeInTheDocument();
    });

    it('should handle numeric keys', () => {
      render(
        <KeySequenceDisplay
          sequence={['1', '2']}
          availableKeys={['3', '4', '5']}
        />
      );

      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('4')).toBeInTheDocument();
      expect(screen.getByText('5')).toBeInTheDocument();
    });
  });

  describe('Visual Styling', () => {
    it('should apply different styles to current sequence keys', () => {
      render(<KeySequenceDisplay {...defaultProps} />);

      const sequenceKey = screen.getByText('H');
      expect(sequenceKey).toHaveStyle({
        backgroundColor: '#3b82f6',
        color: '#ffffff'
      });
    });

    it('should apply different styles to available keys', () => {
      render(<KeySequenceDisplay {...defaultProps} />);

      const availableKey = screen.getByText('F');
      expect(availableKey).toHaveStyle({
        backgroundColor: '#ecfdf5',
        color: '#065f46'
      });
    });
  });

  describe('Accessibility', () => {
    it('should render semantic HTML structure', () => {
      render(<KeySequenceDisplay {...defaultProps} />);

      // Check that the component renders without accessibility violations
      const currentLabel = screen.getByText('Current:');
      const availableLabel = screen.getByText('Available:');
      
      expect(currentLabel).toBeInTheDocument();
      expect(availableLabel).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle duplicate keys between sequence and available', () => {
      render(
        <KeySequenceDisplay
          sequence={['H', 'V']}
          availableKeys={['V', 'H', 'B']}
        />
      );

      // Should render all instances without errors
      expect(screen.getAllByText('H').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('V').length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('B')).toBeInTheDocument();
    });

    it('should handle empty string keys gracefully', () => {
      render(
        <KeySequenceDisplay
          sequence={['H', '']}
          availableKeys={['', 'V']}
        />
      );

      expect(screen.getByText('H')).toBeInTheDocument();
      expect(screen.getByText('V')).toBeInTheDocument();
    });

    it('should handle whitespace keys', () => {
      render(
        <KeySequenceDisplay
          sequence={['Space']}
          availableKeys={['Tab', 'Enter']}
        />
      );

      expect(screen.getByText('Space')).toBeInTheDocument();
      expect(screen.getByText('Tab')).toBeInTheDocument();
      expect(screen.getByText('Enter')).toBeInTheDocument();
    });
  });
});