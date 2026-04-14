import docx
from docx.shared import Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH

doc = docx.Document()
style = doc.styles['Normal']
style.font.name = 'Times New Roman'
style.font.size = Pt(12)

# Title
title = doc.add_heading('Project Report: Blockchain-Based Secure Data Storage System', 0)
title.alignment = WD_ALIGN_PARAGRAPH.CENTER

# Details
student_info = doc.add_paragraph()
student_info.alignment = WD_ALIGN_PARAGRAPH.CENTER
student_info.add_run('Name: Vibhav Sharma\n').bold = True
student_info.add_run('Registration Number: 23BPS1158\n').bold = True
student_info.add_run('Project Name: Crypto Vault\n').bold = True

doc.add_heading('1. Abstract', level=1)
doc.add_paragraph('In an era of increasing data breaches and privacy concerns, traditional centralized data storage solutions are proving inadequate. This project introduces "Crypto Vault," a decentralized and highly secure web application designed to store sensitive user credentials. By replacing standard algorithms such as AES and RSA with a proprietary custom-built cryptographic system and replacing centralized servers with local IndexedDB coupled with an Ethereum blockchain ledger, this application ensures zero-knowledge data retention and tamper-proof auditing.')

doc.add_heading('2. Objectives', level=1)
doc.add_paragraph('The primary objectives of this project are:\n1. To build a robust credential manager prioritizing client-side data ownership.\n2. To implement a customized cryptographic pipeline (including 3-layer dynamic character shifting, XOR encryption, and position shuffling) instead of relying on legacy cryptographic standards.\n3. To integrate an Ethereum-based blockchain ledger via MetaMask to store immutable cryptographic hashes, allowing for real-time verification of data integrity.\n4. To provide a modern, responsive user interface utilizing dark-mode glassmorphism aesthetics.')

doc.add_heading('3. Technology Stack', level=1)
tech_stack = doc.add_paragraph()
tech_stack.add_run('Frontend: ').bold = True
tech_stack.add_run('React.js, Vite, Vanilla CSS (Glassmorphism UI)\n')
tech_stack.add_run('Local Storage: ').bold = True
tech_stack.add_run('IndexedDB for encrypted user vaults\n')
tech_stack.add_run('Cryptography: ').bold = True
tech_stack.add_run('Proprietary 3-Layer Encryption, Polynomial Rolling Hash\n')
tech_stack.add_run('Blockchain & Smart Contracts: ').bold = True
tech_stack.add_run('Solidity, Hardhat, Ethers.js\n')
tech_stack.add_run('Wallet Integration: ').bold = True
tech_stack.add_run('MetaMask\n')

doc.add_heading('4. System Architecture', level=1)
doc.add_paragraph('The architecture emphasizes a zero-trust model. The user enters a master password which is passed through 1000 iterations of a custom rolling hash to derive a 256-byte key. This key is used in a 3-layer encryption system on the client side.')
doc.add_paragraph('Once the data (such as a password or secret note) is fully encrypted, it is safely stored in the browser\'s IndexedDB. Simultaneously, a unique hash fingerprint of that encrypted block is submitted to an Ethereum smart contract using MetaMask. This enables the system to detect any subsequent tampering of the local IndexedDB; any unauthorized alteration will cause a hash mismatch with the blockchain record.')

doc.add_heading('5. Features Implemented', level=1)
ul1 = doc.add_paragraph('Custom Cryptographic System: 3-layer encryption (Dynamic Shifting, XOR, Position Shuffling).', style='List Bullet')
ul2 = doc.add_paragraph('MetaMask Integration: Connection flows, account/network change detection, and transaction signing.', style='List Bullet')
ul3 = doc.add_paragraph('Smart Contracts: Solidity contract for storing user password hashes for data integrity.', style='List Bullet')
ul4 = doc.add_paragraph('Premium User Interface: Interactive React components with toast notification system for blockchain transactions.', style='List Bullet')
ul5 = doc.add_paragraph('Decentralization: Fallback capability to work without internet by relying on local IndexedDB storage, with optional blockchain integrity auditing.', style='List Bullet')

doc.add_heading('6. Conclusion', level=1)
doc.add_paragraph('The "Crypto Vault" successfully demonstrates the viability of utilizing local storage combined with blockchain data-integrity verification. By abstracting the heavy cryptographic workload to the client and providing transparent, immutable proofs to a decentralized ledger, the system drastically reduces attack surfaces associated with central credential databases.')

doc.save('Project_Report_23BPS1158_Vibhav_Sharma.docx')
print('Word document saved successfully.')
