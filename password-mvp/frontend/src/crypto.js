// crypto.js — Fully Custom Cryptographic System
// NO AES, RSA, SHA, PBKDF2, or Web Crypto API used.
// 3-layer encryption + polynomial rolling hash + custom key derivation.

// ═══════════════════════════════════════════════════════════════
// CUSTOM HASH FUNCTION — Polynomial Rolling Hash
// ═══════════════════════════════════════════════════════════════

const HASH_PRIME = 1000000007;  // Large prime for modular arithmetic
const HASH_BASE = 31;          // Polynomial base

/**
 * Custom polynomial rolling hash with index-based variation.
 * Produces a 16-char hex string.
 * @param {string} data - Input string to hash
 * @returns {string} Hex hash string
 */
export function customHash(data) {
  if (!data || data.length === 0) return '0000000000000000';

  let hash1 = 0;
  let hash2 = 0;
  const BASE2 = 37;
  const PRIME2 = 1000000009;

  for (let i = 0; i < data.length; i++) {
    const code = data.charCodeAt(i);
    // First hash: polynomial with index variation
    hash1 = (hash1 * HASH_BASE + code * (i + 1)) % HASH_PRIME;
    // Second hash: different base/prime for collision resistance
    hash2 = (hash2 * BASE2 + code * (i + 3)) % PRIME2;
  }

  // Combine both hashes into a single 16-char hex string
  const hex1 = ((hash1 >>> 0) & 0xFFFFFFFF).toString(16).padStart(8, '0');
  const hex2 = ((hash2 >>> 0) & 0xFFFFFFFF).toString(16).padStart(8, '0');
  return hex1 + hex2;
}

/**
 * Extended hash for key derivation — produces array of 256 bytes.
 * Repeatedly hashes the input with index salt to fill 256 positions.
 * @param {string} data - Input string
 * @returns {number[]} Array of 256 values (0–255)
 */
function extendedHash(data) {
  const result = new Array(256);
  for (let block = 0; block < 256; block++) {
    const salted = data + '|' + block.toString(36) + '|' + (block * 7 + 13);
    let h = 0;
    for (let i = 0; i < salted.length; i++) {
      h = (h * HASH_BASE + salted.charCodeAt(i) * (i + 1)) % HASH_PRIME;
    }
    result[block] = ((h >>> 0) ^ (block * 173)) & 0xFF;
  }
  return result;
}


// ═══════════════════════════════════════════════════════════════
// CUSTOM KEY DERIVATION — 1000 Iterations of Rolling Hash
// ═══════════════════════════════════════════════════════════════

/**
 * Derive a 256-byte key from a master password.
 * Runs 1000 iterations of hashing for computational cost.
 * NO PBKDF2 or Web Crypto API.
 * @param {string} masterPassword - User's master password
 * @returns {number[]} 256-byte derived key
 */
export function deriveKey(masterPassword) {
  // Initial seed from password
  let current = masterPassword;

  // 1000 iterations of hashing for key stretching
  for (let round = 0; round < 1000; round++) {
    let h = 0;
    for (let i = 0; i < current.length; i++) {
      h = (h * HASH_BASE + current.charCodeAt(i) * (i + 1 + round)) % HASH_PRIME;
    }
    // Fold the hash back into the string with round salt
    current = h.toString(16) + '|r' + round + '|' + current.slice(0, 32);
  }

  // Expand final hashed string into 256-byte key
  return extendedHash(current);
}


// ═══════════════════════════════════════════════════════════════
// 3-LAYER ENCRYPTION
// Layer 1: Dynamic Character Shifting (key + index based)
// Layer 2: XOR with key
// Layer 3: Position Shuffling (Fisher-Yates with key seed)
// ═══════════════════════════════════════════════════════════════

/**
 * Generate a permutation array using a key-seeded Fisher-Yates shuffle.
 * @param {number} length - Array length
 * @param {number[]} key - Encryption key
 * @returns {number[]} Permutation indices
 */
function generatePermutation(length, key) {
  // Create identity permutation
  const perm = Array.from({ length }, (_, i) => i);

  // Seed a simple PRNG from the key
  let seed = 0;
  for (let i = 0; i < key.length; i++) {
    seed = (seed * 31 + key[i]) % 2147483647;
  }

  // Fisher-Yates shuffle using key-derived pseudo-random
  for (let i = length - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) % 2147483647;
    const j = seed % (i + 1);
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }

  return perm;
}

/**
 * Generate the inverse of a permutation (for decryption).
 * @param {number[]} perm - Original permutation
 * @returns {number[]} Inverse permutation
 */
function inversePermutation(perm) {
  const inv = new Array(perm.length);
  for (let i = 0; i < perm.length; i++) {
    inv[perm[i]] = i;
  }
  return inv;
}

/**
 * Encrypt plaintext using 3-layer custom encryption.
 * Works for any string including base64 image data.
 * @param {string} plaintext - Data to encrypt
 * @param {number[]} key - 256-byte derived key
 * @returns {string} Hex-encoded ciphertext
 */
export function encrypt(plaintext, key) {
  const keyLen = key.length;
  let bytes = [];

  // Convert string to byte array (handle Unicode)
  const encoded = new TextEncoder().encode(plaintext);
  for (let i = 0; i < encoded.length; i++) {
    bytes.push(encoded[i]);
  }

  // ── Layer 1: Dynamic Character Shifting ──
  // Each byte shifted by (key[i % keyLen] + i) mod 256
  for (let i = 0; i < bytes.length; i++) {
    const shift = (key[i % keyLen] + i) % 256;
    bytes[i] = (bytes[i] + shift) % 256;
  }

  // ── Layer 2: XOR with Key ──
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = bytes[i] ^ key[i % keyLen];
  }

  // ── Layer 3: Position Shuffling (Permutation) ──
  const perm = generatePermutation(bytes.length, key);
  const shuffled = new Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    shuffled[perm[i]] = bytes[i];
  }

  // Encode as hex string for safe storage
  return shuffled.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Decrypt hex-encoded ciphertext using 3-layer custom decryption.
 * Reverses all 3 layers in reverse order.
 * @param {string} cipherHex - Hex-encoded ciphertext
 * @param {number[]} key - 256-byte derived key
 * @returns {string} Decrypted plaintext
 */
export function decrypt(cipherHex, key) {
  const keyLen = key.length;

  // Decode hex string to byte array
  const bytes = [];
  for (let i = 0; i < cipherHex.length; i += 2) {
    bytes.push(parseInt(cipherHex.substr(i, 2), 16));
  }

  // ── Reverse Layer 3: Undo Position Shuffling ──
  const perm = generatePermutation(bytes.length, key);
  const inv = inversePermutation(perm);
  const unshuffled = new Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    unshuffled[inv[i]] = bytes[i];
  }

  // ── Reverse Layer 2: XOR with Key ──
  for (let i = 0; i < unshuffled.length; i++) {
    unshuffled[i] = unshuffled[i] ^ key[i % keyLen];
  }

  // ── Reverse Layer 1: Undo Dynamic Shift ──
  for (let i = 0; i < unshuffled.length; i++) {
    const shift = (key[i % keyLen] + i) % 256;
    unshuffled[i] = (unshuffled[i] - shift + 256) % 256;
  }

  // Convert byte array back to string
  return new TextDecoder().decode(new Uint8Array(unshuffled));
}