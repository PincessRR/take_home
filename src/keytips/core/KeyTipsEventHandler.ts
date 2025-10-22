/**
 * KeyTipsEventHandler
 * 
 * Handles global keyboard events and click-outside detection for the KeyTips system.
 * Manages activation key detection (Alt/Cmd) and sequential key processing.
 */

import { IKeyTipsEventHandler, IKeyTipsManager } from '../types';
import { getActivationKey } from '../utils/platform';
import { ACTIVATION_KEYS } from '../constants';

export class KeyTipsEventHandler implements IKeyTipsEventHandler {
  private manager: IKeyTipsManager;
  private isListening: boolean = false;
  private activationKeyPressed: boolean = false;
  private activationKey: string;

  // Bound methods to maintain context
  private boundHandleKeyDown: (event: KeyboardEvent) => void;
  private boundHandleKeyUp: (event: KeyboardEvent) => void;
  private boundHandleClickOutside: (event: MouseEvent) => void;

  constructor(manager: IKeyTipsManager) {
    this.manager = manager;
    this.activationKey = getActivationKey();

    // Bind methods to maintain proper context
    this.boundHandleKeyDown = this.handleKeyDown.bind(this);
    this.boundHandleKeyUp = this.handleKeyUp.bind(this);
    this.boundHandleClickOutside = this.handleClickOutside.bind(this);
  }

  /**
   * Attach global event listeners
   */
  attachListeners(): void {
    if (this.isListening) {
      return;
    }

    document.addEventListener('keydown', this.boundHandleKeyDown, true);
    document.addEventListener('keyup', this.boundHandleKeyUp, true);
    document.addEventListener('mousedown', this.boundHandleClickOutside, true);
    
    this.isListening = true;
  }

  /**
   * Detach global event listeners
   */
  detachListeners(): void {
    if (!this.isListening) {
      return;
    }

    document.removeEventListener('keydown', this.boundHandleKeyDown, true);
    document.removeEventListener('keyup', this.boundHandleKeyUp, true);
    document.removeEventListener('mousedown', this.boundHandleClickOutside, true);
    
    this.isListening = false;
    this.activationKeyPressed = false;
  }

  /**
   * Handle keydown events
   * @param event The keyboard event
   */
  handleKeyDown(event: KeyboardEvent): void {
    // Check for activation key press
    if (event.key === this.activationKey && !this.manager.isActive) {
      this.activationKeyPressed = true;
      event.preventDefault();
      return;
    }

    // If KeyTips is active, handle sequential key processing
    if (this.manager.isActive) {
      this.handleActiveKeyPress(event);
      this.manager.printValue();
      return;
    }

    // Handle other keys when activation key is pressed
    if (this.activationKeyPressed && event.key !== this.activationKey) {
      this.activateAndProcessKey(event);
      return;
    }
  }

  /**
   * Handle keyup events
   * @param event The keyboard event
   */
  handleKeyUp(event: KeyboardEvent): void {

    event.preventDefault();
    event.stopPropagation();

    // Handle activation key release
    if (event.key === this.activationKey) {
      if (this.activationKeyPressed && !this.manager.isActive) {
        // Activation key was pressed and released without other keys
        this.manager.activate();
      }
      this.activationKeyPressed = false;
    }
  }

  /**
   * Handle click outside events to cancel KeyTips
   * @param event The mouse event
   */
  handleClickOutside(event: MouseEvent): void {
    if (!this.manager.isActive) {
      return;
    }

    // Check if the click is outside the KeyTips overlay
    const target = event.target as Element;
    if (target && !this.isKeyTipsElement(target)) {
      this.manager.deactivate();
      event.preventDefault();
    }
  }

  /**
   * Handle key presses when KeyTips is active
   * @param event The keyboard event
   */
  private handleActiveKeyPress(event: KeyboardEvent): void {

    event.preventDefault();
    event.stopPropagation();

    // Handle escape key
    if (event.key === ACTIVATION_KEYS.ESCAPE) {
      this.manager.deactivate();
      return;
    }

    // Handle activation key press while active (should reset)
    if (event.key === this.activationKey) {
      this.manager.activate(); // This will reset to initial state
      return;
    }

    // Process regular keys for command sequences
    if (this.isValidSequenceKey(event.key)) {
      // Only prevent default for valid sequence keys to avoid interfering with spreadsheet
      this.manager.handleKeyPress(event.key);
    }
    // For invalid keys, let the spreadsheet handle them normally
  }

  /**
   * Activate KeyTips and process the first key
   * @param event The keyboard event
   */
  private activateAndProcessKey(event: KeyboardEvent): void {
    event.preventDefault();
    event.stopPropagation();

    this.manager.activate();
    
    // Process the key that was pressed with the activation key
    if (this.isValidSequenceKey(event.key)) {
      this.manager.handleKeyPress(event.key);
    }

    this.activationKeyPressed = false;
  }

  /**
   * Check if a key is valid for command sequences
   * @param key The key to check
   */
  private isValidSequenceKey(key: string): boolean {
    // Allow letters and numbers for command sequences
    return /^[a-zA-Z0-9]$/.test(key);
  }

  /**
   * Check if an element is part of the KeyTips UI
   * @param element The element to check
   */
  private isKeyTipsElement(element: Element): boolean {
    // Check if the element or any of its parents has KeyTips-related classes
    let current: Element | null = element;
    while (current) {
      if (current.classList && (
        current.classList.contains('keytips-overlay') ||
        current.classList.contains('keytips-sequence-display') ||
        current.classList.contains('keytips-ui')
      )) {
        return true;
      }
      current = current.parentElement;
    }
    return false;
  }

  /**
   * Get the current activation key
   */
  getActivationKey(): string {
    return this.activationKey;
  }

  /**
   * Check if event listeners are currently attached
   */
  get isListeningForEvents(): boolean {
    return this.isListening;
  }

  /**
   * Update the activation key (useful for testing or dynamic platform changes)
   * @param key The new activation key
   */
  updateActivationKey(key: string): void {
    this.activationKey = key;
  }
}