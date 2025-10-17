/**
 * KeySequenceDisplay Component
 * 
 * UI component that displays the current key sequence and available next keys.
 * Provides clear visual feedback with keyboard-style key representations.
 */

import React from 'react';
import { KeySequenceDisplayProps } from '../types';

export const KeySequenceDisplay: React.FC<KeySequenceDisplayProps> = ({
  sequence,
  availableKeys,
  availableKeysWithDescriptions
}) => {
  const containerStyles: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  };

  const sectionStyles: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap'
  };

  const labelStyles: React.CSSProperties = {
    fontWeight: '600',
    color: '#374151',
    minWidth: '80px',
    fontSize: '13px'
  };

  const keyStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '24px',
    height: '24px',
    padding: '2px 6px',
    backgroundColor: '#f9fafb',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: '600',
    fontFamily: 'monospace',
    color: '#374151',
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
  };

  const currentKeyStyles: React.CSSProperties = {
    ...keyStyles,
    backgroundColor: '#3b82f6',
    borderColor: '#2563eb',
    color: '#ffffff',
    boxShadow: '0 1px 3px rgba(59, 130, 246, 0.3)'
  };

  const availableKeyStyles: React.CSSProperties = {
    ...keyStyles,
    backgroundColor: '#ecfdf5',
    borderColor: '#a7f3d0',
    color: '#065f46'
  };

  const arrowStyles: React.CSSProperties = {
    color: '#6b7280',
    fontSize: '12px',
    margin: '0 4px'
  };

  const emptyStateStyles: React.CSSProperties = {
    color: '#9ca3af',
    fontStyle: 'italic',
    fontSize: '12px'
  };

  const renderKeySequence = () => {
    if (sequence.length === 0) {
      return <span style={emptyStateStyles}>Press Alt (Windows/Linux) or Cmd (Mac) to start</span>;
    }

    return (
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
        {sequence.map((key, index) => (
          <React.Fragment key={index}>
            <span style={currentKeyStyles}>{key}</span>
            {index < sequence.length - 1 && <span style={arrowStyles}>→</span>}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const renderAvailableKeys = () => {
    if (availableKeysWithDescriptions.length === 0) {
      return <span style={emptyStateStyles}>No available keys</span>;
    }

    const keyItemStyles: React.CSSProperties = {
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      padding: '4px 8px',
      backgroundColor: '#f8fafc',
      border: '1px solid #e2e8f0',
      borderRadius: '6px',
      fontSize: '12px'
    };

    const keyBadgeStyles: React.CSSProperties = {
      ...availableKeyStyles,
      minWidth: '20px',
      height: '20px',
      fontSize: '11px',
      fontWeight: '700'
    };

    const descriptionStyles: React.CSSProperties = {
      color: '#475569',
      fontSize: '12px',
      fontWeight: '500'
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {availableKeysWithDescriptions.map((item, index) => (
          <div key={index} style={keyItemStyles}>
            <span style={keyBadgeStyles}>{item.key}</span>
            <span style={descriptionStyles}>{item.description}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div style={containerStyles}>
      <div style={sectionStyles}>
        <span style={labelStyles}>Current:</span>
        {renderKeySequence()}
      </div>

      <div style={sectionStyles}>
        <span style={labelStyles}>Available:</span>
        {renderAvailableKeys()}
      </div>
    </div>
  );
};