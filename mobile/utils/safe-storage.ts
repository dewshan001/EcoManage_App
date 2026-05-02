import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

/**
 * A robust storage wrapper that handles:
 * 1. Web environments (using localStorage)
 * 2. Native environments where AsyncStorage might be missing (using in-memory fallback)
 * 3. Graceful error handling to prevent app crashes
 */

const isWeb = Platform.OS === 'web';

// In-memory fallback for current session if all else fails
const memoryStorage = new Map<string, string>();

export async function safeGetItem(key: string): Promise<string | null> {
  try {
    if (isWeb) {
      return typeof window !== 'undefined' ? localStorage.getItem(key) : null;
    }
    
    // Check if AsyncStorage is available
    if (!AsyncStorage || typeof AsyncStorage.getItem !== 'function') {
      throw new Error('AsyncStorage native module is null');
    }
    
    return await AsyncStorage.getItem(key);
  } catch (err: any) {
    const isNativeNull = err?.message?.includes('Native module is null');
    
    // If it's a known native module issue, fallback silently to memory
    if (isNativeNull) {
      return memoryStorage.get(key) || null;
    }
    
    // Otherwise log a warning and fallback
    console.warn(`[Storage] safeGetItem error for "${key}":`, err.message || err);
    return memoryStorage.get(key) || null;
  }
}

export async function safeSetItem(key: string, value: string): Promise<boolean> {
  try {
    if (isWeb) {
      if (typeof window !== 'undefined') {
        localStorage.setItem(key, value);
        return true;
      }
      memoryStorage.set(key, value);
      return true;
    }

    if (!AsyncStorage || typeof AsyncStorage.setItem !== 'function') {
      throw new Error('AsyncStorage native module is null');
    }

    await AsyncStorage.setItem(key, value);
    return true;
  } catch (err: any) {
    memoryStorage.set(key, value);
    const isNativeNull = err?.message?.includes('Native module is null');
    
    if (!isNativeNull) {
      console.warn(`[Storage] safeSetItem error for "${key}":`, err.message || err);
    }
    
    return true; // Return true as we successfully saved to memory fallback
  }
}

export async function safeRemoveItem(key: string): Promise<boolean> {
  try {
    if (isWeb) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(key);
        return true;
      }
      memoryStorage.delete(key);
      return true;
    }

    if (!AsyncStorage || typeof AsyncStorage.removeItem !== 'function') {
      throw new Error('AsyncStorage native module is null');
    }

    await AsyncStorage.removeItem(key);
    return true;
  } catch (err: any) {
    memoryStorage.delete(key);
    const isNativeNull = err?.message?.includes('Native module is null');
    
    if (!isNativeNull) {
      console.warn(`[Storage] safeRemoveItem error for "${key}":`, err.message || err);
    }
    
    return true;
  }
}

export default { safeGetItem, safeSetItem, safeRemoveItem };

