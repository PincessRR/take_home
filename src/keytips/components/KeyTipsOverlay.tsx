/**
 * KeyTipsOverlay Component
 * 
 * UI component that displays the KeyTips overlay with current sequence and available keys.
 * Provides visual feedback during KeyTips navigation with proper positioning and styling.
 */

import React, { useEffect, useRef } from 'react';
import { KeyTipsOverlayProps } from '../types';
import { KeySequenceDisplay } from './KeySequenceDisplay';

export const KeyTipsOverlay: React.FC<KeyTipsOverlayProps> = ({
  isActive,
  currentSequence,
  availableKeys,
  availableKeysWithDescriptions,
  onCancel
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);

  // Handle click outside to cancel KeyTips
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (overlayRef.current && !overlayRef.current.contains(event.target as Node)) {
        onCancel();
      }
    };

    if (isActive) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isActive, onCancel]);

  // Handle escape key to cancel KeyTips
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      } 
    };

    if (isActive) {
      document.addEventListener('keydown', handleEscapeKey);
      return () => {
        document.removeEventListener('keydown', handleEscapeKey);
      };
    }
  }, [isActive, onCancel]);

  if (!isActive) {
    return null;
  }

  const overlayStyles: React.CSSProperties = {
    position: 'fixed',
    top: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#ffffff',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    padding: '16px',
    zIndex: 10000,
    minWidth: '300px',
    maxWidth: '600px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    fontSize: '14px',
    lineHeight: '1.5',
    animation: 'keytips-fade-in 0.15s ease-out'
  };

  const headerStyles: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
    paddingBottom: '8px',
    borderBottom: '1px solid #e5e7eb'
  };

  const titleStyles: React.CSSProperties = {
    margin: 0,
    fontSize: '16px',
    fontWeight: '600',
    color: '#374151'
  };

  const closeButtonStyles: React.CSSProperties = {
    background: 'none',
    border: 'none',
    fontSize: '18px',
    cursor: 'pointer',
    color: '#6b7280',
    padding: '4px',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px'
  };

  const instructionStyles: React.CSSProperties = {
    color: '#6b7280',
    fontSize: '12px',
    marginTop: '8px',
    fontStyle: 'italic'
  };

  return (
    <>
      {/* Add CSS animation styles */}
      <style>
        {`
          @keyframes keytips-fade-in {
            from {
              opacity: 0;
              transform: translateX(-50%) translateY(-10px);
            }
            to {
              opacity: 1;
              transform: translateX(-50%) translateY(0);
            }
          }
          
          .keytips-overlay-close:hover {
            background-color: #f3f4f6 !important;
          }
        `}
      </style>
      
      <div 
        ref={overlayRef}
        style={overlayStyles}
        role="dialog"
        aria-label="KeyTips Navigation"
        aria-modal="true"
      >
        <div style={headerStyles}>
          <h3 style={titleStyles}>KeyTips Navigation</h3>
          <button
            style={closeButtonStyles}
            className="keytips-overlay-close"
            onClick={onCancel}
            aria-label="Close KeyTips"
            title="Press Escape or click outside to close"
          >
            ×
          </button>
        </div>
        
        <KeySequenceDisplay 
          sequence={currentSequence}
          availableKeys={availableKeys}
          availableKeysWithDescriptions={availableKeysWithDescriptions}
        />
        
        <div style={instructionStyles}>
          Press Escape or click outside to cancel
        </div>
      </div>
    </>
  );
};