/**
 * KeyTipsProvider Component
 * 
 * React Context Provider for KeyTips system state management.
 * This is a placeholder implementation that will be fully developed in task 7.
 */

import React, { createContext, useContext } from 'react';
import { KeyTipsProviderProps, KeyTipsContextType, KeyTipsState } from '../types';

// Create the context with default values
const KeyTipsContext = createContext<KeyTipsContextType | null>(null);

// Default state
const defaultState: KeyTipsState = {
  isActive: false,
  currentSequence: [],
  availableCommands: [],
  spreadInstance: null,
  lastError: undefined
};

// Placeholder implementation - will be fully implemented in task 7
export const KeyTipsProvider: React.FC<KeyTipsProviderProps> = ({ children, spreadInstance }) => {
  // Placeholder context value
  const contextValue: KeyTipsContextType = {
    state: defaultState,
    manager: {
      isActive: false,
      currentSequence: [],
      availableKeys: [],
      activate: () => {},
      deactivate: () => {},
      handleKeyPress: () => {},
      executeCommand: () => {}
    },
    activate: () => {},
    deactivate: () => {},
    handleKeyPress: () => {}
  };

  return (
    <KeyTipsContext.Provider value={contextValue}>
      {children}
    </KeyTipsContext.Provider>
  );
};

// Hook to use KeyTips context
export const useKeyTips = (): KeyTipsContextType => {
  const context = useContext(KeyTipsContext);
  if (!context) {
    throw new Error('useKeyTips must be used within a KeyTipsProvider');
  }
  return context;
};