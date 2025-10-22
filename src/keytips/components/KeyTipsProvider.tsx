/**
 * KeyTipsProvider Component
 * 
 * React Context Provider for KeyTips system state management.
 * Provides centralized state management and integrates all KeyTips components.
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { KeyTipsProviderProps, KeyTipsContextType, KeyTipsState, KeyTipsError } from '../types';
import { KeyTipsManager } from '../core/KeyTipsManager';
import { KeyTipsEventHandler } from '../core/KeyTipsEventHandler';
import { CommandRegistry } from '../core/CommandRegistry';
import { KeyTipsOverlay } from './KeyTipsOverlay';
import { createDefaultCommands } from '../commands/defaultCommands';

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

export const KeyTipsProvider: React.FC<KeyTipsProviderProps> = ({ children, spreadInstance }) => {
  const [state, setState] = useState<KeyTipsState>(defaultState);
  const [error, setError] = useState<KeyTipsError | null>(null);

  // Initialize KeyTips system components
  const { manager, eventHandler } = useMemo(() => {
    // Create command registry and register default commands
    const commandRegistry = new CommandRegistry();
    const defaultCommands = createDefaultCommands();
    defaultCommands.forEach(command => {
      commandRegistry.registerCommand(command);
    });

    // Error callback to handle KeyTips errors
    const errorCallback = (error: KeyTipsError) => {
      setError(error);
      // Clear error after 3 seconds
      setTimeout(() => setError(null), 3000);
    };

    // State change callback to update React state
    const stateChangeCallback = (newState: KeyTipsState) => {
      setState(newState);
    };

    // Create manager with callbacks
    const keyTipsManager = new KeyTipsManager(
      commandRegistry,
      spreadInstance,
      errorCallback,
      stateChangeCallback
    );

    // Create event handler
    const keyTipsEventHandler = new KeyTipsEventHandler(keyTipsManager);

    return {
      manager: keyTipsManager,
      eventHandler: keyTipsEventHandler
    };
  }, [spreadInstance]);

  // Update spread instance when it changes
  useEffect(() => {
    if (spreadInstance) {
      manager.updateSpreadInstance(spreadInstance);
    }
  }, [spreadInstance, manager]);

  // Attach/detach event listeners
  useEffect(() => {
    eventHandler.attachListeners();
    
    return () => {
      eventHandler.detachListeners();
    };
  }, [eventHandler]);

  // Context methods
  const activate = useCallback(() => {
    manager.activate();
  }, [manager]);

  const deactivate = useCallback(() => {
    manager.deactivate();
  }, [manager]);

  const handleKeyPress = useCallback((key: string) => {
    manager.handleKeyPress(key);
  }, [manager]);

  const handleCancel = useCallback(() => {
    manager.deactivate();
  }, [manager]);

  // Context value
  const contextValue: KeyTipsContextType = useMemo(() => ({
    state,
    manager,
    activate,
    deactivate,
    handleKeyPress
  }), [state, manager, activate, deactivate, handleKeyPress]);

  return (
    <KeyTipsContext.Provider value={contextValue}>
      {children}
      <KeyTipsOverlay
        isActive={state.isActive}
        currentSequence={state.currentSequence}
        availableKeys={manager.availableKeys}
        availableKeysWithDescriptions={manager.availableKeysWithDescriptions}
        onCancel={handleCancel}
      />
      {error && (
        <div
          style={{
            position: 'fixed',
            top: '80px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            padding: '12px 16px',
            color: '#dc2626',
            fontSize: '14px',
            zIndex: 10001,
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            animation: 'keytips-error-fade-in 0.2s ease-out'
          }}
          role="alert"
          aria-live="polite"
        >
          <style>
            {`
              @keyframes keytips-error-fade-in {
                from {
                  opacity: 0;
                  transform: translateX(-50%) translateY(-10px);
                }
                to {
                  opacity: 1;
                  transform: translateX(-50%) translateY(0);
                }
              }
            `}
          </style>
          {error.message}
        </div>
      )}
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