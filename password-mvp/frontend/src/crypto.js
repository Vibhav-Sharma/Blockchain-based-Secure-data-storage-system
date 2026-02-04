// crypto.js - Encryption utilities using Web Crypto API

// Derive key from master password using PBKDF2
export async function deriveKey(masterPassword, salt) {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(masterPassword),
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

// Encrypt password
export async function encryptPassword(password, key) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const iv = crypto.getRandomValues(new Uint8Array(12)); // 96-bit IV

  const encrypted = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv
    },
    key,
    data
  );

  // Return IV + encrypted data
  return { iv: Array.from(iv), encrypted: Array.from(new Uint8Array(encrypted)) };
}

// Decrypt password
export async function decryptPassword(encryptedData, key) {
  const { iv, encrypted } = encryptedData;
  const decrypted = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: new Uint8Array(iv)
    },
    key,
    new Uint8Array(encrypted)
  );

  const decoder = new TextDecoder();
  return decoder.decode(decrypted);
}

// Generate SHA-256 hash for integrity
export async function generateHash(data) {
  const encoder = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(data));
  return Array.from(new Uint8Array(hashBuffer));
}

// Generate salt
export function generateSalt() {
  return crypto.getRandomValues(new Uint8Array(16));
}