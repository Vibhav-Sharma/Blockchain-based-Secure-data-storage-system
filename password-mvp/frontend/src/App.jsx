import React, { useState, useEffect, useRef } from 'react';
import { deriveKey, encrypt, decrypt, customHash } from './crypto.js';
import { initDB, storeEntry, getAllEntries, deleteEntry } from './storage.js';
import { addRecord, getChain, verifyIntegrity, findRecord, getChainStats } from './ledger.js';
import Background from './ui/Background';
import Card from './ui/Card';
import Input from './ui/Input';
import Textarea from './ui/Textarea';
import Button from './ui/Button';
import Toast from './ui/Toast';
import './App.css';

function App() {
  // ── Auth State ──
  const [masterPassword, setMasterPassword] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [encryptionKey, setEncryptionKey] = useState(null);

  // ── Vault State ──
  const [entries, setEntries] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState('password');
  const [showLedger, setShowLedger] = useState(false);
  const [chainData, setChainData] = useState([]);
  const [chainStats, setChainStats] = useState({ totalBlocks: 0, isValid: true });

  // ── View Detail State ──
  const [viewingEntry, setViewingEntry] = useState(null);
  const [decryptedContent, setDecryptedContent] = useState('');
  const [verificationStatus, setVerificationStatus] = useState(null); // 'verified' | 'tampered' | null

  // ── Password Form ──
  const [pwdLabel, setPwdLabel] = useState('');
  const [pwdUsername, setPwdUsername] = useState('');
  const [pwdPassword, setPwdPassword] = useState('');

  // ── Note Form ──
  const [noteLabel, setNoteLabel] = useState('');
  const [noteContent, setNoteContent] = useState('');

  // ── Image Form ──
  const [imgLabel, setImgLabel] = useState('');
  const [imgData, setImgData] = useState('');
  const [imgFileName, setImgFileName] = useState('');
  const fileInputRef = useRef(null);

  // ── Toast State ──
  const [toasts, setToasts] = useState([]);

  // ── Init ──
  useEffect(() => {
    initDB().catch(err => console.error('[App] DB init error:', err));
  }, []);

  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // ═══════════════════════════════════════════════════
  // AUTH HANDLERS
  // ═══════════════════════════════════════════════════

  const handleCreateMaster = () => {
    if (!masterPassword) { showToast('Enter a master password', 'warning'); return; }
    if (masterPassword.length < 8) { showToast('Must be at least 8 characters', 'warning'); return; }

    const key = deriveKey(masterPassword);
    setEncryptionKey(key);
    setIsUnlocked(true);

    // Store a verification token so we can validate on unlock
    const token = encrypt('VAULT_VERIFY', key);
    localStorage.setItem('vault_token', token);
    localStorage.setItem('vault_created', 'true');

    showToast('✓ Master password created!', 'success');
    loadEntries();
    refreshLedger();
  };

  const handleUnlock = () => {
    if (!masterPassword) { showToast('Enter your master password', 'warning'); return; }

    const hasVault = localStorage.getItem('vault_created');
    if (!hasVault) { showToast('No vault found. Create one first.', 'warning'); return; }

    const key = deriveKey(masterPassword);
    const token = localStorage.getItem('vault_token');

    try {
      const decrypted = decrypt(token, key);
      if (decrypted !== 'VAULT_VERIFY') {
        showToast('Incorrect master password', 'error');
        return;
      }
    } catch {
      showToast('Incorrect master password', 'error');
      return;
    }

    setEncryptionKey(key);
    setIsUnlocked(true);
    showToast('✓ Vault unlocked!', 'success');
    loadEntries();
    refreshLedger();
  };

  const handleLock = () => {
    setIsUnlocked(false);
    setEncryptionKey(null);
    setMasterPassword('');
    setEntries([]);
    setViewingEntry(null);
    setDecryptedContent('');
    setVerificationStatus(null);
    showToast('Vault locked', 'info');
  };

  // ═══════════════════════════════════════════════════
  // DATA HANDLERS
  // ═══════════════════════════════════════════════════

  const loadEntries = async () => {
    try {
      const all = await getAllEntries();
      setEntries(all.sort((a, b) => b.timestamp - a.timestamp));
    } catch (err) {
      console.error('[App] Load entries error:', err);
    }
  };

  const refreshLedger = () => {
    setChainData(getChain());
    setChainStats(getChainStats());
  };

  // ── Add Password ──
  const handleAddPassword = async () => {
    if (!pwdLabel || !pwdPassword) {
      showToast('Label and password are required', 'warning');
      return;
    }

    const plaintext = JSON.stringify({ username: pwdUsername, password: pwdPassword });
    const encrypted = encrypt(plaintext, encryptionKey);
    const hash = customHash(plaintext);

    await storeEntry('password', pwdLabel, encrypted, hash, { username: pwdUsername });
    addRecord(hash, `🔑 ${pwdLabel}`);

    setPwdLabel(''); setPwdUsername(''); setPwdPassword('');
    setShowAddModal(false);
    showToast('✓ Password stored & logged to ledger', 'success');
    await loadEntries();
    refreshLedger();
  };

  // ── Add Note ──
  const handleAddNote = async () => {
    if (!noteLabel || !noteContent) {
      showToast('Label and content are required', 'warning');
      return;
    }

    const encrypted = encrypt(noteContent, encryptionKey);
    const hash = customHash(noteContent);

    await storeEntry('note', noteLabel, encrypted, hash);
    addRecord(hash, `📝 ${noteLabel}`);

    setNoteLabel(''); setNoteContent('');
    setShowAddModal(false);
    showToast('✓ Note stored & logged to ledger', 'success');
    await loadEntries();
    refreshLedger();
  };

  // ── Add Image ──
  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be under 5MB', 'warning');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImgData(reader.result);
      setImgFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleAddImage = async () => {
    if (!imgLabel || !imgData) {
      showToast('Label and image are required', 'warning');
      return;
    }

    const encrypted = encrypt(imgData, encryptionKey);
    const hash = customHash(imgData);

    await storeEntry('image', imgLabel, encrypted, hash, { fileName: imgFileName });
    addRecord(hash, `🖼️ ${imgLabel}`);

    setImgLabel(''); setImgData(''); setImgFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    setShowAddModal(false);
    showToast('✓ Image stored & logged to ledger', 'success');
    await loadEntries();
    refreshLedger();
  };

  // ── Delete Entry ──
  const handleDelete = async (id) => {
    await deleteEntry(id);
    showToast('Entry deleted', 'info');
    setViewingEntry(null);
    setDecryptedContent('');
    setVerificationStatus(null);
    await loadEntries();
  };

  // ── View & Verify Entry ──
  const handleViewEntry = (entry) => {
    try {
      const raw = decrypt(entry.encrypted, encryptionKey);
      setDecryptedContent(raw);

      // Tamper detection: re-hash and compare with ledger
      const reHash = customHash(raw);
      const ledgerRecord = findRecord(entry.hash);

      if (ledgerRecord && reHash === entry.hash) {
        setVerificationStatus('verified');
      } else {
        setVerificationStatus('tampered');
      }
    } catch {
      setDecryptedContent('');
      setVerificationStatus('tampered');
    }

    setViewingEntry(entry);
  };

  const closeDetailView = () => {
    setViewingEntry(null);
    setDecryptedContent('');
    setVerificationStatus(null);
  };

  // ── Copy to clipboard ──
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      showToast('✓ Copied!', 'success');
    }).catch(() => {
      showToast('Failed to copy', 'error');
    });
  };

  // ── Render password content ──
  const renderPasswordContent = (raw) => {
    try {
      const data = JSON.parse(raw);
      return (
        <div className="decrypted-password-view">
          <div className="detail-field">
            <span className="field-label">Username</span>
            <div className="field-value-row">
              <span className="field-value">{data.username || '—'}</span>
              {data.username && (
                <button className="copy-mini-btn" onClick={() => copyToClipboard(data.username)}>Copy</button>
              )}
            </div>
          </div>
          <div className="detail-field">
            <span className="field-label">Password</span>
            <div className="field-value-row">
              <span className="field-value mono">{'•'.repeat(data.password?.length || 8)}</span>
              <button className="copy-mini-btn" onClick={() => copyToClipboard(data.password)}>Copy</button>
            </div>
          </div>
        </div>
      );
    } catch {
      return <pre className="decrypted-text">{raw}</pre>;
    }
  };

  // ═══════════════════════════════════════════════════
  // RENDER: LOCK SCREEN
  // ═══════════════════════════════════════════════════

  if (!isUnlocked) {
    const hasVault = localStorage.getItem('vault_created');

    return (
      <Background>
        <div className="app-container">
          <Card className="primary">
            <div className="auth-section">
              <div className="lock-icon">🔐</div>
              <h1 className="app-title">CRYPTO VAULT</h1>
              <p className="app-subtitle">Custom Encrypted Storage</p>

              <div className="divider"></div>

              <Input
                type="password"
                placeholder="Enter Master Password"
                value={masterPassword}
                onChange={(e) => setMasterPassword(e.target.value)}
              />

              <div className="button-group">
                {!hasVault ? (
                  <Button variant="primary" onClick={handleCreateMaster} className="full-width">
                    Create Vault
                  </Button>
                ) : (
                  <Button variant="primary" onClick={handleUnlock} className="full-width">
                    Unlock Vault
                  </Button>
                )}
              </div>

              <div className="crypto-badges">
                <span className="crypto-badge">3-Layer Encryption</span>
                <span className="crypto-badge">Custom Hash</span>
                <span className="crypto-badge">Blockchain Ledger</span>
              </div>
            </div>
          </Card>
        </div>

        <div className="toasts-container">
          {toasts.map((t) => (
            <Toast key={t.id} message={t.message} type={t.type} duration={4000} onClose={() => removeToast(t.id)} />
          ))}
        </div>
      </Background>
    );
  }

  // ═══════════════════════════════════════════════════
  // RENDER: DASHBOARD
  // ═══════════════════════════════════════════════════

  const passwordCount = entries.filter(e => e.type === 'password').length;
  const noteCount = entries.filter(e => e.type === 'note').length;
  const imageCount = entries.filter(e => e.type === 'image').length;

  return (
    <Background>
      <div className="app-container dashboard-layout">
        <Card className="dashboard-card">
          {/* ── Header ── */}
          <div className="dashboard-header">
            <div className="header-left">
              <h1 className="app-title">CRYPTO VAULT</h1>
              <div className="chain-status">
                {chainStats.isValid ? (
                  <span className="status-badge valid">✓ Chain Intact</span>
                ) : (
                  <span className="status-badge invalid">⚠ Chain Broken</span>
                )}
                <span className="block-count">{chainStats.totalBlocks} blocks</span>
              </div>
            </div>
            <div className="header-right">
              <Button variant="primary" onClick={() => setShowAddModal(true)}>+ Add Entry</Button>
              <Button variant="secondary" onClick={() => { setShowLedger(!showLedger); refreshLedger(); }}>
                {showLedger ? 'Hide Ledger' : '⛓ Ledger'}
              </Button>
              <Button variant="secondary" onClick={handleLock} className="lock-btn">🔒 Lock</Button>
            </div>
          </div>

          <div className="divider"></div>

          {/* ── Stats Bar ── */}
          <div className="stats-bar">
            <div className="stat-item">
              <span className="stat-icon">🔑</span>
              <span className="stat-value">{passwordCount}</span>
              <span className="stat-label">Passwords</span>
            </div>
            <div className="stat-item">
              <span className="stat-icon">📝</span>
              <span className="stat-value">{noteCount}</span>
              <span className="stat-label">Notes</span>
            </div>
            <div className="stat-item">
              <span className="stat-icon">🖼️</span>
              <span className="stat-value">{imageCount}</span>
              <span className="stat-label">Images</span>
            </div>
            <div className="stat-item">
              <span className="stat-icon">⛓</span>
              <span className="stat-value">{chainStats.totalBlocks}</span>
              <span className="stat-label">Blocks</span>
            </div>
          </div>

          <div className="divider"></div>

          {/* ── Ledger View ── */}
          {showLedger && (
            <div className="ledger-section">
              <h2>⛓ Blockchain Ledger</h2>
              <div className="ledger-chain">
                {chainData.map((block, idx) => (
                  <div key={idx} className="ledger-block">
                    <div className="block-header">
                      <span className="block-index">#{block.index}</span>
                      <span className="block-time">{new Date(block.timestamp).toLocaleString()}</span>
                    </div>
                    <div className="block-label">{block.dataLabel}</div>
                    <div className="block-hashes">
                      <div className="hash-row">
                        <span className="hash-label">Hash</span>
                        <span className="hash-value">{block.hash}</span>
                      </div>
                      <div className="hash-row">
                        <span className="hash-label">Prev</span>
                        <span className="hash-value">{block.prevHash.slice(0, 12)}...</span>
                      </div>
                    </div>
                    {idx < chainData.length - 1 && <div className="chain-connector">│</div>}
                  </div>
                ))}
              </div>
              <div className="divider"></div>
            </div>
          )}

          {/* ── Entry List ── */}
          <div className="entries-section">
            {entries.length === 0 ? (
              <p className="empty-state">No entries yet. Add a password, note, or image to get started.</p>
            ) : (
              <div className="entry-list">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className={`entry-card ${viewingEntry?.id === entry.id ? 'active' : ''}`}
                    onClick={() => handleViewEntry(entry)}
                  >
                    <div className="entry-card-left">
                      <span className="entry-type-icon">
                        {entry.type === 'password' && '🔑'}
                        {entry.type === 'note' && '📝'}
                        {entry.type === 'image' && '🖼️'}
                      </span>
                      <div className="entry-info">
                        <span className="entry-label">{entry.label}</span>
                        <span className="entry-meta">
                          {entry.type.toUpperCase()} • {new Date(entry.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="entry-card-right">
                      <span className={`type-badge ${entry.type}`}>{entry.type}</span>
                      <button
                        className="delete-entry-btn"
                        onClick={(e) => { e.stopPropagation(); handleDelete(entry.id); }}
                        title="Delete"
                      >✕</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Detail View ── */}
          {viewingEntry && (
            <div className="detail-overlay" onClick={closeDetailView}>
              <div className="detail-panel" onClick={(e) => e.stopPropagation()}>
                <div className="detail-header">
                  <div className="detail-title-row">
                    <span className="detail-type-icon">
                      {viewingEntry.type === 'password' && '🔑'}
                      {viewingEntry.type === 'note' && '📝'}
                      {viewingEntry.type === 'image' && '🖼️'}
                    </span>
                    <h2 className="detail-title">{viewingEntry.label}</h2>
                  </div>
                  <button className="close-btn" onClick={closeDetailView}>✕</button>
                </div>

                {/* Verification Badge */}
                <div className="verification-row">
                  {verificationStatus === 'verified' ? (
                    <span className="verify-badge verified">✓ Verified — Hash matches ledger</span>
                  ) : verificationStatus === 'tampered' ? (
                    <span className="verify-badge tampered">⚠ Tampered — Hash mismatch detected</span>
                  ) : null}
                </div>

                <div className="divider"></div>

                {/* Decrypted Content */}
                <div className="decrypted-section">
                  {viewingEntry.type === 'password' && renderPasswordContent(decryptedContent)}

                  {viewingEntry.type === 'note' && (
                    <div className="note-view">
                      <pre className="decrypted-text">{decryptedContent}</pre>
                      <button className="copy-mini-btn" onClick={() => copyToClipboard(decryptedContent)}>Copy Text</button>
                    </div>
                  )}

                  {viewingEntry.type === 'image' && (
                    <div className="image-view">
                      {decryptedContent ? (
                        <img src={decryptedContent} alt={viewingEntry.label} className="decrypted-image" />
                      ) : (
                        <p className="error-text">Failed to decrypt image</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="divider"></div>

                {/* Hash Info */}
                <div className="hash-info">
                  <div className="hash-row">
                    <span className="hash-label">Stored Hash</span>
                    <span className="hash-value mono">{viewingEntry.hash}</span>
                  </div>
                  <div className="hash-row">
                    <span className="hash-label">Recalculated</span>
                    <span className="hash-value mono">{decryptedContent ? customHash(decryptedContent) : '—'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* ═══════════════════════════════════════════════════ */}
      {/* ADD ENTRY MODAL                                    */}
      {/* ═══════════════════════════════════════════════════ */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <Card className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Entry</h2>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>✕</button>
            </div>

            {/* Tab Navigation */}
            <div className="tab-nav">
              <button
                className={`tab-btn ${activeTab === 'password' ? 'active' : ''}`}
                onClick={() => setActiveTab('password')}
              >🔑 Password</button>
              <button
                className={`tab-btn ${activeTab === 'note' ? 'active' : ''}`}
                onClick={() => setActiveTab('note')}
              >📝 Note</button>
              <button
                className={`tab-btn ${activeTab === 'image' ? 'active' : ''}`}
                onClick={() => setActiveTab('image')}
              >🖼️ Image</button>
            </div>

            <div className="divider"></div>

            {/* Password Tab */}
            {activeTab === 'password' && (
              <form className="tab-content" onSubmit={(e) => { e.preventDefault(); handleAddPassword(); }}>
                <Input placeholder="Label (e.g. Gmail)" value={pwdLabel} onChange={e => setPwdLabel(e.target.value)} />
                <Input placeholder="Username / Email" value={pwdUsername} onChange={e => setPwdUsername(e.target.value)} />
                <Input type="password" placeholder="Password" value={pwdPassword} onChange={e => setPwdPassword(e.target.value)} />
                <div className="button-group modal-buttons">
                  <Button type="submit" variant="primary">Save Password</Button>
                  <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
                </div>
              </form>
            )}

            {/* Note Tab */}
            {activeTab === 'note' && (
              <form className="tab-content" onSubmit={(e) => { e.preventDefault(); handleAddNote(); }}>
                <Input placeholder="Label (e.g. API Key)" value={noteLabel} onChange={e => setNoteLabel(e.target.value)} />
                <Textarea placeholder="Note content..." value={noteContent} onChange={e => setNoteContent(e.target.value)} rows={5} />
                <div className="button-group modal-buttons">
                  <Button type="submit" variant="primary">Save Note</Button>
                  <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
                </div>
              </form>
            )}

            {/* Image Tab */}
            {activeTab === 'image' && (
              <form className="tab-content" onSubmit={(e) => { e.preventDefault(); handleAddImage(); }}>
                <Input placeholder="Label (e.g. ID Card)" value={imgLabel} onChange={e => setImgLabel(e.target.value)} />
                <div className="file-upload-zone" onClick={() => fileInputRef.current?.click()}>
                  {imgData ? (
                    <div className="upload-preview">
                      <img src={imgData} alt="Preview" className="upload-thumb" />
                      <span className="upload-filename">{imgFileName}</span>
                    </div>
                  ) : (
                    <div className="upload-placeholder">
                      <span className="upload-icon">📤</span>
                      <span>Click to select image (max 5MB)</span>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    style={{ display: 'none' }}
                  />
                </div>
                <div className="button-group modal-buttons">
                  <Button type="submit" variant="primary">Save Image</Button>
                  <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
                </div>
              </form>
            )}
          </Card>
        </div>
      )}

      {/* Toasts */}
      <div className="toasts-container">
        {toasts.map((t) => (
          <Toast key={t.id} message={t.message} type={t.type} duration={4000} onClose={() => removeToast(t.id)} />
        ))}
      </div>
    </Background>
  );
}

export default App;