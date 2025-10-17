/**
 * KeyTipsOverlay Component
 * 
 * UI component that displays the KeyTips overlay with current sequence and available keys.
 * This is a placeholder implementation that will be fully developed in task 6.
 */

import React from 'react';
import { KeyTipsOverlayProps } from '../types';

// Placeholder implementation - will be fully implemented in task 6
export const KeyTipsOverlay: React.FC<KeyTipsOverlayProps> = ({
  isActive,
  currentSequence,
  availableKeys,
  onCancel
}) => {
  // Return null for now - will be implemented in task 6
  if (!isActive) {
    return null;
  }

  return (
    <div style={{ 
      position: 'fixed', 
      top: 10, 
      left: 10, 
      background: 'white', 
      border: '1px solid #ccc',
      padding: '10px',
      zIndex: 9999
    }}>
      <div>KeyTips Active - Placeholder</div>
      <div>Sequence: {currentSequence.join(' → ')}</div>
      <div>Available: {availableKeys.join(', ')}</div>
    </div>
  );
};