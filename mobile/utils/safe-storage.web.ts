export async function safeGetItem(key: string) {
  try {
    return localStorage.getItem(key);
  } catch (err) {
    console.error('safeGetItem (web) error:', err);
    return null;
  }
}

export async function safeSetItem(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err) {
    console.error('safeSetItem (web) error:', err);
    return false;
  }
}

export async function safeRemoveItem(key: string) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (err) {
    console.error('safeRemoveItem (web) error:', err);
    return false;
  }
}

export default { safeGetItem, safeSetItem, safeRemoveItem };
