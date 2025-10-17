/**
 * KeySequenceDisplay Component
 * 
 * UI component that displays the current key sequence and available next keys.
 * This is a placeholder implementation that will be fully developed in task 6.
 */

import React from 'react';
import { KeySequenceDisplayProps } from '../types';

// Placeholder implementation - will be fully implemented in task 6
export const KeySequenceDisplay: React.FC<KeySequenceDisplayProps> = ({
  sequence,
  availableKeys
}) => {
  return (
    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
      <div>
        <strong>Sequence:</strong> {sequence.join(' → ')}
      </div>
      <div>
        <strong>Available:</strong> {availableKeys.join(', ')}
      </div>
    </div>
  );
};