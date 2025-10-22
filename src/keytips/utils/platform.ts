/**
 * Platform Detection Utilities
 * 
 * Utilities for detecting the user's platform and determining the correct activation key.
 */

import { PlatformType, ActivationKey } from '../types';
import { ACTIVATION_KEYS, PLATFORMS } from '../constants';

/**
 * Detects the user's platform based on navigator.platform
 */
export const getPlatform = (): PlatformType => {
  const platform = navigator.platform.toUpperCase();
  
  if (platform.indexOf('MAC') >= 0) {
    return PLATFORMS.MAC as PlatformType;
  } else if (platform.indexOf('WIN') >= 0) {
    return PLATFORMS.WINDOWS as PlatformType;
  } else {
    return PLATFORMS.LINUX as PlatformType;
  }
};

/**
 * Gets the correct activation key based on the user's platform
 * Mac uses Cmd (Meta), Windows/Linux use Alt
 */
export const getActivationKey = (): ActivationKey => {
  const platform = getPlatform();
  return platform === PLATFORMS.MAC ? ACTIVATION_KEYS.META : ACTIVATION_KEYS.ALT;
};