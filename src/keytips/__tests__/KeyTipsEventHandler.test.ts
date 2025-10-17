/**
 * KeyTipsEventHandler Tests
 * 
 * Unit tests for the KeyTipsEventHandler class covering:
 * - Event listener attachment/detachment
 * - Activation key detection
 * - Sequential key processing
 * - Click-outside detection
 * - Event cleanup
 */

import { KeyTipsEventHandler } from '../core/KeyTipsEventHandler';
import { IKeyTipsManager } from '../types';
import { ACTIVATION_KEYS } from '../constants';

// Mock KeyTipsManager
class MockKeyTipsManager implements IKeyTipsManager {
  private _isActive = false;
  private _currentSequence: string[] = [];
  private _availableKeys: string[] = [];

  get isActive(): boolean {
    return this._isActive;
  }

  get currentSequence(): string[] {
    return [...this._currentSequence];
  }

  get availableKeys(): string[] {
    return [...this._availableKeys];
  }

  activate = jest.fn(() => {
    this._isActive = true;
    this._currentSequence = [];
  });

  deactivate = jest.fn(() => {
    this._isActive = false;
    this._currentSequence = [];
  });

  handleKeyPress = jest.fn((key: string) => {
    this._currentSequence.push(key.toUpperCase());
  });

  executeCommand = jest.fn();

  // Helper methods for testing
  setActive(active: boolean): void {
    this._isActive = active;
  }

  setAvailableKeys(keys: string[]): void {
    this._availableKeys = keys;
  }
}

describe('KeyTipsEventHandler', () => {
  let eventHandler: KeyTipsEventHandler;
  let mockManager: MockKeyTipsManager;
  let addEventListenerSpy: jest.SpyInstance;
  let removeEventListenerSpy: jest.SpyInstance;

  beforeEach(() => {
    mockManager = new MockKeyTipsManager();
    eventHandler = new KeyTipsEventHandler(mockManager);

    // Spy on document event listeners
    addEventListenerSpy = jest.spyOn(document, 'addEventListener');
    removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');
  });

  afterEach(() => {
    eventHandler.detachListeners();
    jest.clearAllMocks();
  });

  describe('Event Listener Management', () => {
    it('should attach event listeners when attachListeners is called', () => {
      eventHandler.attachListeners();

      expect(addEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function), true);
      expect(addEventListenerSpy).toHaveBeenCalledWith('keyup', expect.any(Function), true);
      expect(addEventListenerSpy).toHaveBeenCalledWith('mousedown', expect.any(Function), true);
      expect(addEventListenerSpy).toHaveBeenCalledTimes(3);
    });

    it('should not attach listeners multiple times', () => {
      eventHandler.attachListeners();
      eventHandler.attachListeners();

      expect(addEventListenerSpy).toHaveBeenCalledTimes(3);
    });

    it('should detach event listeners when detachListeners is called', () => {
      eventHandler.attachListeners();
      eventHandler.detachListeners();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function), true);
      expect(removeEventListenerSpy).toHaveBeenCalledWith('keyup', expect.any(Function), true);
      expect(removeEventListenerSpy).toHaveBeenCalledWith('mousedown', expect.any(Function), true);
      expect(removeEventListenerSpy).toHaveBeenCalledTimes(3);
    });

    it('should not detach listeners if not listening', () => {
      eventHandler.detachListeners();

      expect(removeEventListenerSpy).not.toHaveBeenCalled();
    });

    it('should report listening status correctly', () => {
      expect(eventHandler.isListeningForEvents).toBe(false);

      eventHandler.attachListeners();
      expect(eventHandler.isListeningForEvents).toBe(true);

      eventHandler.detachListeners();
      expect(eventHandler.isListeningForEvents).toBe(false);
    });
  });

  describe('Activation Key Detection', () => {
    beforeEach(() => {
      eventHandler.attachListeners();
    });

    it('should activate KeyTips when activation key is pressed and released alone', () => {
      const keydownEvent = new KeyboardEvent('keydown', { key: 'Alt' });
      const keyupEvent = new KeyboardEvent('keyup', { key: 'Alt' });

      eventHandler.handleKeyDown(keydownEvent);
      eventHandler.handleKeyUp(keyupEvent);

      expect(mockManager.activate).toHaveBeenCalledTimes(1);
    });

    it('should handle Meta key on Mac platforms', () => {
      eventHandler.updateActivationKey('Meta');

      const keydownEvent = new KeyboardEvent('keydown', { key: 'Meta' });
      const keyupEvent = new KeyboardEvent('keyup', { key: 'Meta' });

      eventHandler.handleKeyDown(keydownEvent);
      eventHandler.handleKeyUp(keyupEvent);

      expect(mockManager.activate).toHaveBeenCalledTimes(1);
    });

    it('should activate and process key when activation key + another key is pressed', () => {
      const altKeyEvent = new KeyboardEvent('keydown', { key: 'Alt' });
      const hKeyEvent = new KeyboardEvent('keydown', { key: 'h' });

      eventHandler.handleKeyDown(altKeyEvent);
      eventHandler.handleKeyDown(hKeyEvent);

      expect(mockManager.activate).toHaveBeenCalledTimes(1);
      expect(mockManager.handleKeyPress).toHaveBeenCalledWith('h');
    });

    it('should not activate if activation key is pressed while KeyTips is already active', () => {
      mockManager.setActive(true);

      const keydownEvent = new KeyboardEvent('keydown', { key: 'Alt' });
      eventHandler.handleKeyDown(keydownEvent);

      expect(mockManager.activate).toHaveBeenCalledTimes(1); // Should reset, not double activate
    });
  });

  describe('Sequential Key Processing', () => {
    beforeEach(() => {
      eventHandler.attachListeners();
      mockManager.setActive(true);
    });

    it('should process valid sequence keys when KeyTips is active', () => {
      const hKeyEvent = new KeyboardEvent('keydown', { key: 'h' });
      const vKeyEvent = new KeyboardEvent('keydown', { key: 'v' });

      eventHandler.handleKeyDown(hKeyEvent);
      eventHandler.handleKeyDown(vKeyEvent);

      expect(mockManager.handleKeyPress).toHaveBeenCalledWith('h');
      expect(mockManager.handleKeyPress).toHaveBeenCalledWith('v');
      expect(mockManager.handleKeyPress).toHaveBeenCalledTimes(2);
    });

    it('should handle uppercase and lowercase keys equally', () => {
      const hKeyEvent = new KeyboardEvent('keydown', { key: 'H' });
      const vKeyEvent = new KeyboardEvent('keydown', { key: 'v' });

      eventHandler.handleKeyDown(hKeyEvent);
      eventHandler.handleKeyDown(vKeyEvent);

      expect(mockManager.handleKeyPress).toHaveBeenCalledWith('H');
      expect(mockManager.handleKeyPress).toHaveBeenCalledWith('v');
    });

    it('should handle numeric keys in sequences', () => {
      const numberKeyEvent = new KeyboardEvent('keydown', { key: '1' });

      eventHandler.handleKeyDown(numberKeyEvent);

      expect(mockManager.handleKeyPress).toHaveBeenCalledWith('1');
    });

    it('should ignore invalid sequence keys', () => {
      const spaceKeyEvent = new KeyboardEvent('keydown', { key: ' ' });
      const enterKeyEvent = new KeyboardEvent('keydown', { key: 'Enter' });

      eventHandler.handleKeyDown(spaceKeyEvent);
      eventHandler.handleKeyDown(enterKeyEvent);

      expect(mockManager.handleKeyPress).not.toHaveBeenCalled();
    });

    it('should deactivate KeyTips when Escape is pressed', () => {
      const escapeKeyEvent = new KeyboardEvent('keydown', { key: 'Escape' });

      eventHandler.handleKeyDown(escapeKeyEvent);

      expect(mockManager.deactivate).toHaveBeenCalledTimes(1);
    });

    it('should reset KeyTips when activation key is pressed while active', () => {
      const altKeyEvent = new KeyboardEvent('keydown', { key: 'Alt' });

      eventHandler.handleKeyDown(altKeyEvent);

      expect(mockManager.activate).toHaveBeenCalledTimes(1); // Should reset
    });
  });

  describe('Click Outside Detection', () => {
    beforeEach(() => {
      eventHandler.attachListeners();
      mockManager.setActive(true);
    });

    it('should deactivate KeyTips when clicking outside KeyTips elements', () => {
      const outsideElement = document.createElement('div');
      const clickEvent = new MouseEvent('mousedown', { bubbles: true });
      Object.defineProperty(clickEvent, 'target', { value: outsideElement });

      eventHandler.handleClickOutside(clickEvent);

      expect(mockManager.deactivate).toHaveBeenCalledTimes(1);
    });

    it('should not deactivate when clicking on KeyTips overlay elements', () => {
      const keytipsElement = document.createElement('div');
      keytipsElement.classList.add('keytips-overlay');
      const clickEvent = new MouseEvent('mousedown', { bubbles: true });
      Object.defineProperty(clickEvent, 'target', { value: keytipsElement });

      eventHandler.handleClickOutside(clickEvent);

      expect(mockManager.deactivate).not.toHaveBeenCalled();
    });

    it('should not deactivate when clicking on KeyTips sequence display elements', () => {
      const sequenceElement = document.createElement('div');
      sequenceElement.classList.add('keytips-sequence-display');
      const clickEvent = new MouseEvent('mousedown', { bubbles: true });
      Object.defineProperty(clickEvent, 'target', { value: sequenceElement });

      eventHandler.handleClickOutside(clickEvent);

      expect(mockManager.deactivate).not.toHaveBeenCalled();
    });

    it('should not deactivate when clicking on child elements of KeyTips UI', () => {
      const parentElement = document.createElement('div');
      parentElement.classList.add('keytips-ui');
      const childElement = document.createElement('span');
      parentElement.appendChild(childElement);

      const clickEvent = new MouseEvent('mousedown', { bubbles: true });
      Object.defineProperty(clickEvent, 'target', { value: childElement });

      eventHandler.handleClickOutside(clickEvent);

      expect(mockManager.deactivate).not.toHaveBeenCalled();
    });

    it('should not handle click outside when KeyTips is not active', () => {
      mockManager.setActive(false);

      const outsideElement = document.createElement('div');
      const clickEvent = new MouseEvent('mousedown', { bubbles: true });
      Object.defineProperty(clickEvent, 'target', { value: outsideElement });

      eventHandler.handleClickOutside(clickEvent);

      expect(mockManager.deactivate).not.toHaveBeenCalled();
    });
  });

  describe('Event Prevention and Propagation', () => {
    beforeEach(() => {
      eventHandler.attachListeners();
    });

    it('should prevent default behavior for activation key when not active', () => {
      const keydownEvent = new KeyboardEvent('keydown', { key: 'Alt' });
      const preventDefaultSpy = jest.spyOn(keydownEvent, 'preventDefault');

      eventHandler.handleKeyDown(keydownEvent);

      expect(preventDefaultSpy).toHaveBeenCalled();
    });

    it('should prevent default and stop propagation for all keys when KeyTips is active', () => {
      mockManager.setActive(true);

      const keydownEvent = new KeyboardEvent('keydown', { key: 'h' });
      const preventDefaultSpy = jest.spyOn(keydownEvent, 'preventDefault');
      const stopPropagationSpy = jest.spyOn(keydownEvent, 'stopPropagation');

      eventHandler.handleKeyDown(keydownEvent);

      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(stopPropagationSpy).toHaveBeenCalled();
    });

    it('should prevent default for click outside events when KeyTips is active', () => {
      mockManager.setActive(true);

      const outsideElement = document.createElement('div');
      const clickEvent = new MouseEvent('mousedown', { bubbles: true });
      Object.defineProperty(clickEvent, 'target', { value: outsideElement });
      const preventDefaultSpy = jest.spyOn(clickEvent, 'preventDefault');

      eventHandler.handleClickOutside(clickEvent);

      expect(preventDefaultSpy).toHaveBeenCalled();
    });
  });

  describe('Utility Methods', () => {
    it('should return the current activation key', () => {
      const activationKey = eventHandler.getActivationKey();
      expect(typeof activationKey).toBe('string');
      expect(['Alt', 'Meta']).toContain(activationKey);
    });

    it('should allow updating the activation key', () => {
      eventHandler.updateActivationKey('Meta');
      expect(eventHandler.getActivationKey()).toBe('Meta');

      eventHandler.updateActivationKey('Alt');
      expect(eventHandler.getActivationKey()).toBe('Alt');
    });
  });

  describe('Edge Cases and Error Handling', () => {
    beforeEach(() => {
      eventHandler.attachListeners();
    });

    it('should handle rapid key presses without breaking', () => {
      mockManager.setActive(true);

      const keys = ['h', 'v', 'v', 'b', 'b'];
      keys.forEach(key => {
        const keyEvent = new KeyboardEvent('keydown', { key });
        eventHandler.handleKeyDown(keyEvent);
      });

      expect(mockManager.handleKeyPress).toHaveBeenCalledTimes(5);
    });

    it('should handle null or undefined event targets gracefully', () => {
      mockManager.setActive(true);

      const clickEvent = new MouseEvent('mousedown', { bubbles: true });
      Object.defineProperty(clickEvent, 'target', { value: null });

      expect(() => {
        eventHandler.handleClickOutside(clickEvent);
      }).not.toThrow();
    });

    it('should handle elements without classList gracefully', () => {
      mockManager.setActive(true);

      const elementWithoutClassList = document.createTextNode('text');
      const clickEvent = new MouseEvent('mousedown', { bubbles: true });
      Object.defineProperty(clickEvent, 'target', { value: elementWithoutClassList });

      expect(() => {
        eventHandler.handleClickOutside(clickEvent);
      }).not.toThrow();
    });

    it('should clean up activation state when detaching listeners', () => {
      const altKeyEvent = new KeyboardEvent('keydown', { key: 'Alt' });
      eventHandler.handleKeyDown(altKeyEvent);

      eventHandler.detachListeners();

      const hKeyEvent = new KeyboardEvent('keydown', { key: 'h' });
      eventHandler.handleKeyDown(hKeyEvent);

      // Should not activate since listeners are detached
      expect(mockManager.activate).not.toHaveBeenCalled();
    });
  });
});