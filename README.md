# Vault — Password Manager PWA

A client-side encrypted password manager that runs entirely in the browser. Every credential is encrypted with XSalsa20-Poly1305 before it ever touches storage — your master password and plaintext data never leave your device.

---

## Screenshots

![Vault — credential grid view]![alt text](<Screenshot 2026-04-06 at 1.48.10 PM.png>)

![Add credential modal]![alt text](<Screenshot 2026-04-06 at 1.48.32 PM.png>)

![Password generator]![alt text](<Screenshot 2026-04-06 at 1.48.57 PM.png>)

---

## Features

- **Zero-knowledge encryption** — credentials are encrypted client-side before storage; anyone who accesses your browser storage sees only ciphertext
- **Master password setup & unlock** — first visit creates the vault; subsequent visits require the master password to derive the key and decrypt
- **Full credential CRUD** — add, view, edit, and delete entries, each storing title, username, password, URL, notes, and tags
- **Favorites** — star any credential to pin it under a dedicated sidebar filter
- **Tag system** — assign comma-separated tags to credentials; filter by a single tag from the sidebar or combine multiple tags via the tag-filter dropdown
- **Live search** — debounced (300 ms) full-text search across title, username, URL, notes, and tags
- **Sort control** — sort the grid by last updated (default), alphabetical, or oldest first
- **Password generator** — configurable length (8–64), uppercase, lowercase, numbers, and symbols; powered by `crypto.getRandomValues`
- **Password strength meter** — real-time 4-segment visual bar (0–100 score) with improvement tips, shown in both the form and the credential detail view
- **Copy to clipboard** — one-click copy for username, password, and URL with toast confirmation
- **Show/hide password** — eye-icon toggle on the password field in both the add/edit form and the detail modal
- **Dark / light mode** — defaults to dark; toggle persisted to `localStorage` under the key `vault-theme`
- **Auto-lock** — vault locks automatically after 15 minutes of inactivity (mouse, keyboard, click, touch); a warning toast fires at the 14-minute mark
- **Keyboard shortcuts** — power-user navigation without touching the mouse (see table below)
- **Responsive layout** — sidebar collapses to a hamburger drawer on mobile; credential grid switches between 1, 2, and 3 columns depending on viewport width
- **Skeleton loading** — shimmer card placeholders shown while credentials are being decrypted on vault unlock
- **Toast notifications** — stacked, auto-dismissing (3 s) feedback toasts for every action; announced to screen readers via `aria-live`
- **Confirmation dialogs** — destructive deletes require explicit confirmation with focus defaulting to the cancel button

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `⌘ K` / `Ctrl K` | Focus the search bar |
| `⌘ N` / `Ctrl N` | Open "Add credential" modal |
| `⌘ L` / `Ctrl L` | Lock the vault immediately |
| `Escape` | Close the open modal or dialog |

---

## Tech Stack

### Runtime dependencies

| Package | Version | Purpose |
|---|---|---|
| `react` | ^19.2.4 | UI framework |
| `react-dom` | ^19.2.4 | DOM renderer |
| `hash-wasm` | ^4.12.0 | Argon2id key derivation (WebAssembly) |
| `tweetnacl` | ^1.0.3 | XSalsa20-Poly1305 authenticated encryption |
| `tweetnacl-util` | ^0.15.1 | Base64 / UTF-8 encoding helpers for TweetNaCl |
| `lucide-react` | ^1.7.0 | Icon set |
| `uuid` | ^13.0.0 | UUID v4 generation for credential IDs |

### Dev / build dependencies

| Package | Version | Purpose |
|---|---|---|
| `vite` | ^8.0.4 | Build tool and dev server |
| `@vitejs/plugin-react` | ^6.0.1 | React fast-refresh integration |
| `typescript` | ~6.0.2 | Static typing |
| `tailwindcss` | ^4.2.2 | Utility-first CSS |
| `@tailwindcss/vite` | ^4.2.2 | Tailwind v4 Vite plugin |
| `eslint` | ^9.39.4 | Linting |

---

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm 9 or later

### Installation

```bash
git clone https://github.com/m0vais11/password-manager.git
cd password-manager
npm install
```

### Run locally

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

On first visit you will be prompted to **create a master password** (minimum 8 characters). This triggers Argon2id key derivation and stores only the Argon2 salt and a SHA-256 hash of the derived key in IndexedDB — the plaintext password is never written anywhere. On every subsequent visit, enter the same master password to unlock.

### Build for production

```bash
npm run build       # outputs to dist/
npm run preview     # serve the dist/ build locally
```

---

## Project Structure

```
src/
├── App.tsx                            # Root component — single useSession() instance
├── index.css                          # Tailwind v4 import + dark-mode variant
├── main.tsx                           # React 19 createRoot entry point
│
├── types/
│   └── index.ts                       # CredentialData, EncryptedCredential,
│                                      # DecryptedCredential, MasterPasswordRecord
│
├── lib/
│   ├── crypto.ts                      # deriveKey, encryptCredential,
│   │                                  # decryptCredential, verifyMasterPassword
│   └── storage.ts                     # IndexedDB layer — credentials +
│                                      # master_password object stores
│
├── hooks/
│   ├── useSession.ts                  # Master password auth state (login / logout)
│   ├── useVault.ts                    # Credential CRUD — encrypts on write,
│   │                                  # decrypts on load, keeps React state in sync
│   ├── useTheme.ts                    # Dark / light mode, persisted to localStorage
│   ├── useAutoLock.ts                 # 15-min inactivity timer, 14-min warning
│   └── useKeyboardShortcuts.ts        # ⌘K / ⌘N / ⌘L / Escape global handlers
│
├── context/
│   └── ToastContext.tsx               # Toast state, ToastProvider, useToastContext
│
└── components/
    ├── layout/
    │   ├── AppShell.tsx               # Outer shell — sidebar + header + scrollable main
    │   ├── Header.tsx                 # Sticky top bar — search, theme toggle, lock
    │   └── Sidebar.tsx                # Nav — All / Favorites / By Tag / Lock
    │
    ├── credentials/
    │   ├── CredentialCard.tsx         # Grid card — avatar, hover actions, tag badges
    │   ├── CredentialList.tsx         # Filtered + sorted grid with empty states
    │   ├── CredentialModal.tsx        # View / edit detail modal
    │   └── CredentialForm.tsx         # Add / edit form with validation
    │
    ├── search/
    │   ├── SearchBar.tsx              # Debounced search input with ⌘K shortcut
    │   └── TagFilter.tsx              # Multi-select tag dropdown (AND filter)
    │
    ├── password/
    │   ├── PasswordStrengthMeter.tsx  # 4-segment bar + score + improvement tips
    │   ├── PasswordGenerator.tsx      # Modal — length slider, charset checkboxes
    │   └── PasswordVisibilityToggle.tsx  # Eye / eye-off toggle button
    │
    └── common/
        ├── Toast.tsx                  # ToastContainer — stacked toast rendering
        ├── CopyButton.tsx             # Clipboard copy with check-icon feedback
        ├── ConfirmDialog.tsx          # Focus-trapped confirmation modal
        ├── LoadingSpinner.tsx         # Animated SVG spinner
        └── Skeleton.tsx               # Shimmer card placeholder
```

---

## Usage

### First-time setup

1. Open the app — you are shown a "Create Vault" screen.
2. Enter a strong master password (8 characters minimum).
3. Click **Create Vault**. Argon2id runs for roughly 1–2 seconds; the vault then opens.

### Adding a credential

1. Click the **+** floating button (bottom-right corner) or press `⌘ N`.
2. Fill in **Title**, **Username/Email**, and **Password** (required). URL, Notes, and Tags are optional.
3. Click the **wand icon** next to the password field to open the password generator.
4. Click **Add Credential**. The entry is encrypted with a fresh random nonce and saved to IndexedDB.

### Viewing and copying

- Click any card to open the detail modal.
- Use the **Copy** buttons next to username, password, and URL. A toast confirms each copy.
- Toggle the eye icon to reveal the password alongside its strength score.

### Editing and deleting

- In the detail modal, click the **pencil icon** to switch to edit mode, or the **trash icon** to delete.
- Deletion from either the card hover bar or the modal requires confirmation in a dialog.

### Searching and filtering

- Type in the search bar (or press `⌘ K`) to filter across title, username, URL, notes, and tags in real time.
- Use the **Tags** dropdown (top-right of the main area) to select one or more tags simultaneously (AND filter).
- Use the sidebar to jump to **All Items**, **Favorites**, or any individual tag.

### Locking the vault

- Click the padlock icon in the header, press `⌘ L`, or click **Lock Vault** in the sidebar.
- The vault also auto-locks after **15 minutes of inactivity**. A warning toast appears at the 14-minute mark.
- On lock the derived key is cleared from memory. Re-entering the master password re-derives it from the stored salt.

---

## Security

### Threat model

This application protects credentials against an attacker who gains read access to the browser's IndexedDB storage (e.g. by accessing the device's file system or exporting the database). It does **not** protect against an attacker with live JavaScript execution access to the same browser origin.

### Key derivation — Argon2id

```
Master password  +  128-bit random salt (crypto.getRandomValues)
         ↓
    Argon2id  (hash-wasm / WebAssembly)
    • Memory cost : 64 MiB
    • Iterations  : 3
    • Parallelism : 1
    • Output      : 256-bit (32-byte) key
```

- The salt is generated once at vault creation and stored in IndexedDB in plain text — this is the standard Argon2 usage pattern; the salt's purpose is to prevent pre-computation attacks, not to be secret.
- The master password is **never stored**. Only the SHA-256 hash of the derived key is persisted, used solely to verify that the correct password was entered on subsequent unlocks.
- After verification the key is re-derived from the password (same parameters, same stored salt) and held exclusively in React state for the duration of the session. It is discarded on lock or page reload.

### Encryption — XSalsa20-Poly1305

```
Plaintext JSON  { title, username, password, url, notes }
         ↓
    nacl.secretbox  (TweetNaCl)
    • Cipher : XSalsa20-Poly1305
    • Key    : 256-bit derived key
    • Nonce  : 192-bit, generated fresh per credential with crypto.getRandomValues
         ↓
    Base64-encoded ciphertext  →  stored in IndexedDB
```

- Authenticated encryption — any modification to the ciphertext or nonce causes decryption to fail explicitly.
- Each credential uses an independent random nonce, so encrypting identical data twice produces different ciphertext.

### What is stored in IndexedDB

| Field | Encrypted? | Notes |
|---|---|---|
| `ciphertext` | ✅ Yes | XSalsa20-Poly1305 box containing all credential fields |
| `nonce` | — | 192-bit random value; not secret, required for decryption |
| `salt` | — | 128-bit Argon2 salt; not secret, required to re-derive the key |
| `key_hash` | — | SHA-256 of the derived key; used only for password verification |
| `tags` | ❌ No | Stored in plain text outside the encrypted envelope |
| `isFavorite` | ❌ No | Stored in plain text outside the encrypted envelope |
| `created_at`, `updated_at` | ❌ No | Unix millisecond timestamps |

The credential's **title, username, password, URL, and notes** are all inside the encrypted ciphertext and are never written to storage in plain text.

### What is never stored

- The master password in any form
- The derived encryption key
- Plaintext credential fields (title, username, password, URL, notes)

---

## Author

**Muhammad Ovais**
GitHub: [@m0vais11](https://github.com/m0vais11)

---

## License

MIT
