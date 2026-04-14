// ledger.js — Fake Blockchain Ledger
// Append-only chain of blocks storing integrity hashes.
// Persisted in localStorage.

const LEDGER_KEY = 'crypto_vault_ledger';

/**
 * Block structure:
 * {
 *   index: number,
 *   hash: string,        // data hash (from crypto.js customHash)
 *   prevHash: string,     // hash of previous block
 *   timestamp: number,    // Date.now()
 *   dataLabel: string     // human-readable label
 * }
 */

/**
 * Load the chain from localStorage.
 * Creates genesis block if chain doesn't exist.
 * @returns {Array} The blockchain array
 */
function loadChain() {
  try {
    const stored = localStorage.getItem(LEDGER_KEY);
    if (stored) {
      const chain = JSON.parse(stored);
      if (Array.isArray(chain) && chain.length > 0) {
        return chain;
      }
    }
  } catch (e) {
    console.error('[Ledger] Error loading chain:', e);
  }

  // Create genesis block
  const genesis = {
    index: 0,
    hash: '0000000000000000',
    prevHash: '0000000000000000',
    timestamp: Date.now(),
    dataLabel: 'Genesis Block'
  };

  saveChain([genesis]);
  return [genesis];
}

/**
 * Save the chain to localStorage.
 * @param {Array} chain - The blockchain array
 */
function saveChain(chain) {
  try {
    localStorage.setItem(LEDGER_KEY, JSON.stringify(chain));
  } catch (e) {
    console.error('[Ledger] Error saving chain:', e);
  }
}

/**
 * Compute a simple block hash from block data (for chain linkage).
 * Uses the same polynomial rolling approach as crypto.js.
 * @param {object} block - Block data (without its own hash for linking)
 * @returns {string} 16-char hex hash
 */
function computeBlockHash(block) {
  const data = `${block.index}|${block.hash}|${block.prevHash}|${block.timestamp}|${block.dataLabel}`;
  let h1 = 0;
  let h2 = 0;
  for (let i = 0; i < data.length; i++) {
    h1 = (h1 * 31 + data.charCodeAt(i) * (i + 1)) % 1000000007;
    h2 = (h2 * 37 + data.charCodeAt(i) * (i + 3)) % 1000000009;
  }
  const hex1 = ((h1 >>> 0) & 0xFFFFFFFF).toString(16).padStart(8, '0');
  const hex2 = ((h2 >>> 0) & 0xFFFFFFFF).toString(16).padStart(8, '0');
  return hex1 + hex2;
}

/**
 * Add a new record (block) to the ledger.
 * @param {string} hash - The data hash (from customHash)
 * @param {string} label - Human-readable label for this entry
 * @returns {object} The newly created block
 */
export function addRecord(hash, label = 'Unknown') {
  const chain = loadChain();
  const prevBlock = chain[chain.length - 1];
  const prevBlockHash = computeBlockHash(prevBlock);

  const newBlock = {
    index: chain.length,
    hash: hash,
    prevHash: prevBlockHash,
    timestamp: Date.now(),
    dataLabel: label
  };

  chain.push(newBlock);
  saveChain(chain);

  console.log(`[Ledger] Block #${newBlock.index} added: ${label}`);
  return newBlock;
}

/**
 * Get the full blockchain.
 * @returns {Array} All blocks in the chain
 */
export function getChain() {
  return loadChain();
}

/**
 * Verify the integrity of the entire chain.
 * Checks that each block's prevHash matches the computed hash of the previous block.
 * @returns {{ valid: boolean, brokenAt: number|null }}
 */
export function verifyIntegrity() {
  const chain = loadChain();

  if (chain.length <= 1) {
    return { valid: true, brokenAt: null };
  }

  for (let i = 1; i < chain.length; i++) {
    const prevBlock = chain[i - 1];
    const expectedPrevHash = computeBlockHash(prevBlock);

    if (chain[i].prevHash !== expectedPrevHash) {
      console.error(`[Ledger] Chain broken at block #${i}. Expected prevHash: ${expectedPrevHash}, got: ${chain[i].prevHash}`);
      return { valid: false, brokenAt: i };
    }
  }

  return { valid: true, brokenAt: null };
}

/**
 * Find a record in the chain by its data hash.
 * @param {string} hash - The data hash to search for
 * @returns {object|null} The matching block, or null
 */
export function findRecord(hash) {
  const chain = loadChain();
  for (let i = chain.length - 1; i >= 0; i--) {
    if (chain[i].hash === hash) {
      return chain[i];
    }
  }
  return null;
}

/**
 * Get chain statistics.
 * @returns {{ totalBlocks: number, isValid: boolean }}
 */
export function getChainStats() {
  const chain = loadChain();
  const { valid } = verifyIntegrity();
  return {
    totalBlocks: chain.length,
    isValid: valid
  };
}
