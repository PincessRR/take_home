/**
 * KeyTips System Constants
 * 
 * This file contains all the constants used throughout the KeyTips system.
 */

// Key codes and identifiers
export const ACTIVATION_KEYS = {
    ALT: 'Alt',
    META: 'Meta',
    ESCAPE: 'Escape'
} as const;

// Command paths for the 5 core commands
export const COMMAND_PATHS = {
    PASTE_VALUES: ['H', 'V', 'V'],
    BORDER_BOTTOM: ['H', 'B', 'B'],
    BORDER_TOP: ['H', 'B', 'T'],
    AUTOFIT_COLUMN: ['H', 'O', 'I'],
    SORT_DESCENDING: ['A', 'S']
};

// Command IDs
export const COMMAND_IDS = {
    PASTE_VALUES: 'paste-values',
    BORDER_BOTTOM: 'border-bottom',
    BORDER_TOP: 'border-top',
    AUTOFIT_COLUMN: 'autofit-column',
    SORT_DESCENDING: 'sort-descending'
} as const;

// UI Constants
export const UI_CONSTANTS = {
    OVERLAY_Z_INDEX: 9999,
    ANIMATION_DURATION: 200,
    KEY_DISPLAY_TIMEOUT: 3000
} as const;

// Error Messages
export const ERROR_MESSAGES = {
    INVALID_SEQUENCE: 'Invalid key sequence. Press Escape to cancel.',
    NO_SELECTION: 'Please select cells to perform this action.',
    COMMAND_FAILED: 'Command execution failed. Please try again.',
    NO_CLIPBOARD_DATA: 'No clipboard data available for paste operation.'
} as const;

// Platform detection
export const PLATFORMS = {
    MAC: 'mac',
    WINDOWS: 'windows',
    LINUX: 'linux'
} as const;