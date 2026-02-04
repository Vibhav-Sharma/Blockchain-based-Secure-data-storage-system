import React, { useState, useEffect } from 'react';
import { deriveKey, encryptPassword, decryptPassword, generateHash, generateSalt } from './crypto.js';
import { initDB, storePassword, getAllPasswords, deletePassword } from './db.js';
import { connectMetaMask, addRecordToChain } from './blockchain.js';
import './App.css';
import './App.css';

function App() {
  const [masterPassword, setMasterPassword] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [encryptionKey, setEncryptionKey] = useState(null);
  const [salt, setSalt] = useState(null);
  const [passwords, setPasswords] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [metaMaskConnected, setMetaMaskConnected] = useState(false);
  const [account, setAccount] = useState('');

  // Form states
  const [site, setSite] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    initDB();
  }, []);

  const handleCreateMasterPassword = async () => {
    if (!masterPassword) return;
    const newSalt = generateSalt();
    const key = await deriveKey(masterPassword, newSalt);
    setEncryptionKey(key);
    setSalt(newSalt);
    setIsUnlocked(true);
    localStorage.setItem('salt', JSON.stringify(Array.from(newSalt)));
  };

  const handleUnlock = async () => {
    if (!masterPassword) return;
    const storedSalt = JSON.parse(localStorage.getItem('salt'));
    if (!storedSalt) {
      alert('No master password set. Create one first.');
      return;
    }
    const key = await deriveKey(masterPassword, new Uint8Array(storedSalt));
    setEncryptionKey(key);
    setSalt(new Uint8Array(storedSalt));
    setIsUnlocked(true);
    loadPasswords();
  };

  const loadPasswords = async () => {
    const allPasswords = await getAllPasswords();
    setPasswords(allPasswords);
  };

  const handleAddPassword = async () => {
    if (!site || !username || !password) return;

    const encrypted = await encryptPassword(password, encryptionKey);
    const dataString = JSON.stringify({ site, username, password, notes });
    const hash = await generateHash(dataString);

    const id = await storePassword(site, username, encrypted, notes, hash);
    setPasswords([...passwords, { id, site, username, encryptedPassword: encrypted, notes, hash }]);

    // Store hash on blockchain if connected
    if (metaMaskConnected) {
      try {
        await addRecordToChain('0x' + hash.map(b => b.toString(16).padStart(2, '0')).join(''));
        alert('Password added and hash stored on blockchain!');
      } catch (error) {
        alert('Password added locally, but failed to store on blockchain: ' + error.message);
      }
    } else {
      alert('Password added locally!');
    }

    // Reset form
    setSite('');
    setUsername('');
    setPassword('');
    setNotes('');
    setShowAddForm(false);
  };

  const handleDecrypt = async (encryptedData) => {
    try {
      return await decryptPassword(encryptedData, encryptionKey);
    } catch (error) {
      alert('Failed to decrypt: ' + error.message);
      return '';
    }
  };

  const handleConnectMetaMask = async () => {
    try {
      const addr = await connectMetaMask();
      setAccount(addr);
      setMetaMaskConnected(true);
    } catch (error) {
      alert(error.message);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  if (!isUnlocked) {
    return (
      <div className="app">
        <h1>Password Manager</h1>
        <div className="auth">
          <input
            type="password"
            placeholder="Master Password"
            value={masterPassword}
            onChange={(e) => setMasterPassword(e.target.value)}
          />
          <button onClick={handleCreateMasterPassword}>Create Master Password</button>
          <button onClick={handleUnlock}>Unlock</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <h1>Password Manager</h1>
      <div className="header">
        <button onClick={() => setShowAddForm(true)}>Add Password</button>
        {!metaMaskConnected ? (
          <button onClick={handleConnectMetaMask}>Connect MetaMask</button>
        ) : (
          <span>Connected: {account.slice(0, 6)}...{account.slice(-4)}</span>
        )}
      </div>

      {showAddForm && (
        <div className="modal">
          <div className="modal-content">
            <h2>Add Password</h2>
            <input
              type="text"
              placeholder="Site"
              value={site}
              onChange={(e) => setSite(e.target.value)}
            />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <textarea
              placeholder="Notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <button onClick={handleAddPassword}>Save</button>
            <button onClick={() => setShowAddForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="password-list">
        {passwords.map((pwd) => (
          <div key={pwd.id} className="password-item">
            <h3>{pwd.site}</h3>
            <p>Username: {pwd.username}</p>
            <p>Password: <button onClick={() => handleDecrypt(pwd.encryptedPassword).then(decrypted => copyToClipboard(decrypted))}>Copy</button></p>
            <p>Notes: {pwd.notes}</p>
            <button onClick={() => deletePassword(pwd.id).then(() => loadPasswords())}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;