# Troubleshooting Guide

Common issues and solutions for the MetaMask-integrated password manager.

---

## 🔴 Connection Issues

### MetaMask Not Detected
**Symptom:** UI shows "MetaMask not installed" error

**Root Causes:**
- MetaMask extension not installed
- Another app blocking window.ethereum
- MetaMask is disabled
- Using private/incognito mode without permission

**Solutions:**
1. Install MetaMask from https://metamask.io
2. Enable MetaMask extension in browser settings
3. Disable other wallet extensions (might conflict)
4. Reload the page (F5 or Cmd+R)
5. Check if window.ethereum is available: Open DevTools console and run `window.ethereum`

---

### Cannot Connect Wallet
**Symptom:** Clicking "Connect MetaMask" shows error in toast

**Root Causes:**
- MetaMask not fully loaded
- Extension permissions not granted
- Account locked in MetaMask
- Previous connection rejected

**Solutions:**
1. **Unlock MetaMask:** Open extension popup and enter password
2. **Grant permissions:** If prompted, click "Next" then "Connect" in MetaMask popup
3. **Clear extension cache:** 
   - Chrome: Settings → Extensions → MetaMask → Remove → Reinstall
   - Firefox: Add-ons → MetaMask → Remove → Reinstall
4. **Reload page:** Close all password manager tabs and reload
5. **Check console:** Open DevTools (F12) → Console → Look for red errors

**MetaMask Popup Troubleshooting:**
- If popup doesn't appear: Check browser notifications settings
- If popup appears but won't connect: Try different account in MetaMask
- If still stuck: Try logging out of MetaMask and back in

---

### "Connection request rejected"
**Symptom:** User clicks "Cancel" in MetaMask popup

**Root Cause:** User chose not to authorize connection

**Solution:**
- Try connecting again
- User must approve the authorization in the MetaMask popup

---

### Account Keeps Changing
**Symptom:** Wallet address changes unpredictably or shows multiple accounts

**Root Cause:** User has multiple accounts in MetaMask

**Solution:**
1. Open MetaMask dropdown (shows account icons)
2. Select the account you want to use
3. Reload password manager page
4. Or implement account selection UI to let users choose

---

## 🔴 Network Issues

### Wrong Network Connected
**Symptom:** Toast shows "Please switch to... network" or functions fail

**Root Cause:** MetaMask is on different network than contract deployment

**Solutions:**
1. **For Hardhat (localhost):**
   ```
   - Open MetaMask
   - Click network dropdown (e.g., "Ethereum Mainnet")
   - Scroll down and click "Add network"
   - Network name: Hardhat Localhost
   - RPC URL: http://127.0.0.1:8545
   - Chain ID: 31337
   - Currency: ETH
   ```

2. **For Ethereum Sepolia testnet:**
   ```
   - Open MetaMask
   - Click network dropdown
   - Select "Sepolia test network"
   - Get test ETH from https://faucet.sepolia.dev
   ```

3. **Verify correct network selected:** Check MetaMask dropdown, should show network name in UI

---

### Network Dropdown Missing
**Symptom:** Can't see network selection in MetaMask for Hardhat

**Solution:**
1. MetaMask → Settings → Networks
2. Click "Add network"
3. Fill in details (see above)
4. Or restart hardhat node: `npx hardhat node`

---

### RPC Connection Failed
**Symptom:** "Failed to connect to network" error in DevTools console

**Root Causes:**
- Hardhat node not running
- Wrong RPC URL in MetaMask
- Hardhat node crashed

**Solutions:**
1. **Check if hardhat node is running:**
   - Look for terminal where you ran `npx hardhat node`
   - Should show: "Started HTTP and WebSocket JSON-RPC server"
2. **Restart hardhat node:**
   ```bash
   # In terminal at project root
   npx hardhat node
   ```
3. **Verify RPC URL:** MetaMask Settings → Networks → Hardhat Localhost
   - Should be: `http://127.0.0.1:8545`
4. **Check logs:** Look at hardhat node terminal for connection logs

---

## 🔴 Transaction Issues

### No Contract Address Set
**Symptom:** "Contract not initialized" error when adding password

**Root Cause:** Never called `setContractAddress()` or invalid address

**Solutions:**
1. **Verify contract was deployed:**
   ```bash
   cd password-mvp
   npx hardhat run scripts/deploy.js --network localhost
   ```
   - You should see: `PasswordVault deployed to: 0x...`

2. **Add contract address to .env:**
   ```bash
   # In password-mvp/ directory
   echo "VITE_CONTRACT_ADDRESS=0x<ADDRESS_FROM_DEPLOY>" > .env
   ```

3. **Restart dev server:**
   ```bash
   npm run dev
   # Then reload browser (F5)
   ```

4. **Verify it loaded:**
   - Open DevTools Console
   - Run: `localStorage.getItem('contractAddress')`
   - Should show: `0x...`

---

### Insufficient Gas / Funds
**Symptom:** "Insufficient funds for gas" error when adding password

**Root Causes:**
- Test account doesn't have enough ETH
- Gas price too high
- Balance depleted from previous transactions

**Solutions:**
1. **For Hardhat localhost (free ETH):**
   - Add test account with 10,000 ETH:
   ```bash
   # In hardhat node terminal, look for:
   # Account #0: 0x1234... (10000 ETH)
   ```
   - Import that account into MetaMask using private key

2. **For Sepolia testnet:**
   - Get free test ETH: https://faucet.sepolia.dev
   - Wait 1 minute for it to arrive
   - Reload password manager

3. **Clear transactions:**
   - MetaMask → Account details → Activity
   - If stuck transaction, click it and "Replace with faster transaction"

---

### Transaction Rejected by User
**Symptom:** "User denied transaction" toast message

**Root Cause:** User clicked "Cancel" in MetaMask transaction popup

**Solution:**
- Password is NOT saved to blockchain, but IS saved to local DB
- Try adding password again and approve in MetaMask

---

### Transaction Takes Too Long
**Symptom:** Spinning loading indicator for >1 minute

**Root Causes:**
- Network congestion
- Gas price too low
- Browser has slow connection

**Solutions:**
1. **Increase gas price:**
   - This is automatic in hardhat (should be instant)
   - For testnets: Wait or try again at different time

2. **Check transaction status:**
   - Copy transaction hash from Dev Console
   - Visit: https://sepolia.etherscan.io (if on Sepolia)
   - Paste hash → See status

3. **For Hardhat (should be instant):**
   - Ensure hardhat node still running
   - Look for errors in hardhat terminal
   - Try refreshing page and retrying

---

### Transaction Shows in MetaMask but Not in App
**Symptom:** MetaMask shows "Confirmed" but app still loading

**Root Cause:** Race condition or app not catching transaction receipt

**Solution:**
1. Check DevTools → Console for errors
2. Reload page (F5)
3. Check blockchain directly:
   ```bash
   # In hardhat console/scripts
   const contract = await hre.ethers.getContractAt("PasswordVault", "<ADDRESS>");
   const records = await contract.getRecordsByUser("<YOUR_ADDRESS>");
   console.log(records);
   ```

---

## 🔴 UI/UX Issues

### Toast Notifications Disappearing Too Fast
**Symptom:** Toast message invisible before reading

**Root Cause:** Auto-dismiss set to 3 seconds

**Solution:**
Edit `App.jsx`, find `showToast()` call:
```javascript
// From:
showToast(message, 'success'); // defaults to 3s

// To:
showToast(message, 'success', 5000); // 5 seconds
```

---

### Toast Notifications Stacking
**Symptom:** Multiple toasts piling on top of each other

**Root Cause:** User rapidly triggering multiple actions

**Solution:**
Add debouncing to button clicks:
```javascript
const [isProcessing, setIsProcessing] = useState(false);

const handleAddPassword = async () => {
  if (isProcessing) return; // Ignore rapid clicks
  setIsProcessing(true);
  
  try {
    // your code
  } finally {
    setIsProcessing(false);
  }
};

// Disable button while processing
<button disabled={isProcessing}>Add Password</button>
```

---

### Wallet Address Not Showing
**Symptom:** "Connect MetaMask" button visible but account not displayed after connection

**Root Causes:**
- State not updating
- Event listener not triggered
- Component not re-rendering

**Solutions:**
1. **Force refresh browser:** Ctrl+Shift+R or Cmd+Shift+R
2. **Check React DevTools:**
   - Install React Developer Tools extension
   - Inspect `<App>` component
   - Check if `account` state is populated
3. **Check console errors:** DevTools → Console → Look for red errors
4. **Verify event listener:**
   ```javascript
   // In DevTools Console
   window.addEventListener('accountChanged', (e) => {
     console.log('Account changed:', e.detail.address);
   });
   // Then switch account in MetaMask
   ```

---

### Cannot See Blockchain Transactions
**Symptom:** Added password but don't see transaction hash anywhere

**Root Cause:**
- Not on same network as contract
- Transaction hash not being logged
- Looking in wrong place

**Solutions:**
1. **Check transaction receipt in console:**
   - Open DevTools → Console
   - Add debug log to `handleAddPassword()`:
   ```javascript
   const receipt = await addHashToChain(hashHex);
   console.log('Receipt:', receipt);
   console.log('Tx Hash:', receipt.transactionHash);
   ```

2. **View in Hardhat:**
   - Look at terminal where hardhat node runs
   - Should show transaction details

3. **View in Block Explorer (if on testnet):**
   - Sepolia: https://sepolia.etherscan.io
   - Goerli: https://goerli.etherscan.io
   - Paste transaction hash

---

## 🔴 Performance Issues

### App Loads Slowly
**Symptom:** Spinner for >5 seconds on first load

**Root Causes:**
- Heavy component rendering
- Slow network connection
- Contract calls during init

**Solutions:**
1. **Check network tab:**
   - DevTools → Network tab
   - Look for slow requests (>1s)
   - Disable browser extensions

2. **Check React performance:**
   - DevTools → React Profiler
   - Record interaction
   - Look for slow component renders

3. **Optimize contract calls:**
   - Only call `getUserRecords()` when needed
   - Don't call in rendering, use useEffect

---

### Multiple Toast Notifications Lag
**Symptom:** App feels slow when multiple toasts show

**Root Cause:** CSS animations on many elements at once

**Solution:**
Reduce animation complexity or use GPU acceleration:
```css
.toast {
  will-change: transform, opacity;
  transform: translate3d(0, 0, 0);
}
```

---

## 🔴 Data Issues

### Passwords Not Saving to Blockchain
**Symptom:** Password saves locally but not showing in `getUserRecords()`

**Root Causes:**
- Different account used for adding vs querying
- Contract address not set properly
- Transaction never actually confirmed

**Solutions:**
1. **Check account consistency:**
   ```javascript
   // In DevTools Console
   import { getCurrentAddress } from './blockchain.js';
   console.log(getCurrentAddress());
   // Should match account that added the password
   ```

2. **Verify contract address:**
   ```javascript
   import { getContract } from './blockchain.js';
   const contract = getContract();
   console.log(contract.address); // Should be 0x...
   ```

3. **Check transaction confirmation:**
   - Look at browser console for error messages
   - Check hardhat node terminal for transaction logs

---

### Getting Old Data After Update
**Symptom:** Still showing old password after update, even after reload

**Root Causes:**
- Browser cache issue
- IndexedDB not cleared
- State not updating

**Solutions:**
1. **Clear browser cache:**
   - Ctrl+Shift+Delete or Cmd+Shift+Delete
   - Select "Cookies and other site data"
   - Click "Clear"

2. **Clear IndexedDB:**
   - DevTools → Application → IndexedDB
   - Right-click `password-mvp` database → Delete
   - Reload page

3. **Clear localStorage:**
   ```javascript
   // In DevTools Console
   localStorage.clear();
   location.reload();
   ```

4. **Force hard refresh:**
   - Chrome: Ctrl+Shift+R
   - Firefox: Ctrl+Shift+R
   - Safari: Cmd+Shift+R

---

## 🔴 Deployment Issues

### Contract Won't Deploy
**Symptom:** Error when running `npx hardhat run scripts/deploy.js --network localhost`

**Root Causes:**
- Hardhat node not running
- Syntax error in PasswordVault.sol
- Gas estimation failed

**Solutions:**
1. **Ensure hardhat node started:**
   ```bash
   # Terminal 1 (keep running)
   npx hardhat node
   
   # Terminal 2 (deploy)
   npx hardhat run scripts/deploy.js --network localhost
   ```

2. **Check Solidity syntax:**
   ```bash
   # Compile contracts
   npx hardhat compile
   # Should show: "Successfully compiled 1 Solidity file"
   ```

3. **Check gas limits:**
   - If "out of gas" error, increase gasLimit in deploy script:
   ```javascript
   const tx = await factory.deploy({ gasLimit: 5000000 });
   ```

---

### Contract Address Not in .env
**Symptom:** VITE_CONTRACT_ADDRESS not loading, app can't find contract

**Solutions:**
1. **Create .env file:**
   ```bash
   # In password-mvp/ directory
   cat > .env << EOF
   VITE_CONTRACT_ADDRESS=0x5FbDB2315678afccb333f8a9c604662F7dEd23d2
   EOF
   ```

2. **Verify file exists:**
   ```bash
   ls password-mvp/.env
   cat password-mvp/.env
   ```

3. **Restart dev server:**
   ```bash
   npm run dev
   # Press R to reload, or close and reopen
   ```

4. **Check it loaded:**
   - Open DevTools Console
   - Run: `import.meta.env.VITE_CONTRACT_ADDRESS`
   - Should show: `0x...`

---

## 🟠 Browser Compatibility

### Issue on Firefox
**Symptom:** Works on Chrome but not Firefox

**Root Causes:**
- MetaMask Firefox addon different
- Storage API differences

**Solutions:**
1. Ensure MetaMask Firefox addon installed from addons.mozilla.org
2. Use Chrome/Edge for development (more reliable)

---

### Issue on Safari
**Symptom:** MetaMask integration doesn't work

**Root Cause:** Safari doesn't widely support MetaMask like Chrome does

**Solution:**
- Use Chrome, Edge, or Firefox
- Safari support varies by version

---

## 🔧 Debug Mode

### Enable Detailed Logging
Add to `App.jsx`:
```javascript
const DEBUG = true;

const log = (msg, data) => {
  if (DEBUG) {
    console.log(`[PASSWORD_MANAGER] ${msg}`, data);
  }
};

// Then use:
log('Wallet connected', { address, network });
log('Adding to blockchain', { hash });
log('Transaction result', receipt);
```

### Check All State
In DevTools Console:
```javascript
// MetaMask
window.ethereum.isConnected()
window.ethereum.selectedAddress

// React (if React DevTools installed)
// Inspect <App> component, look at props and state

// Storage
localStorage.getItem('contractAddress')
// Or check in Application tab
```

---

## 📞 Still Having Issues?

1. **Check console errors:** DevTools → Console (Ctrl+Shift+K)
2. **Check network tab:** DevTools → Network → Look for failed requests
3. **Check hardhat node:** Terminal should show transaction logs
4. **Search issues:** https://github.com/MetaMask/metamask-extension/issues
5. **Check ethers.js docs:** https://docs.ethers.org/v6/

---

## ✅ Debugging Checklist

Before reporting issue:
- [ ] Hardhat node is running: `npx hardhat node`
- [ ] Contract is deployed: See address in terminal
- [ ] .env file has correct address
- [ ] Dev server restarted after .env change
- [ ] MetaMask unlocked and account selected
- [ ] MetaMask on correct network (Hardhat Localhost)
- [ ] Browser console shows no red errors
- [ ] Browser cache cleared (Ctrl+Shift+Delete)
- [ ] Page refreshed (F5)
- [ ] Tried different MetaMask account
- [ ] Hardhat node shows transaction in logs
