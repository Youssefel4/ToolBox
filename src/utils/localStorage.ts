// LocalStorage utilities for persisting user preferences

export const STORAGE_KEYS = {
  RECENT_TOOLS: 'recentTools',
  THEME: 'theme',
  LAST_RESIZE_SIZE: 'lastResizeSize',
  LAST_COMPRESS_SETTINGS: 'lastCompressSettings',
  SAVED_PALETTES: 'savedPalettes',
  WATERMARK_SETTINGS: 'watermarkSettings',
} as const;

export const saveToStorage = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

export const getFromStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return defaultValue;
  }
};

export const removeFromStorage = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Error removing from localStorage:', error);
  }
};

export const addRecentTool = (toolPath: string): void => {
  const recentTools = getFromStorage<string[]>(STORAGE_KEYS.RECENT_TOOLS, []);
  const filtered = recentTools.filter(t => t !== toolPath);
  const updated = [toolPath, ...filtered].slice(0, 5);
  saveToStorage(STORAGE_KEYS.RECENT_TOOLS, updated);
};

export const getRecentTools = (): string[] => {
  return getFromStorage<string[]>(STORAGE_KEYS.RECENT_TOOLS, []);
};
