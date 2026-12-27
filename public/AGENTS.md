# Deploy GLaDiOS & Troubleshoot Local JIT with a Coding Agent

Official deployment entrypoint for **GLaDiOS** (*Games Launcher and Desktop games on iOS*, by [GeekerwanLab](https://github.com/GeekerwanLab/GLaDiOS)).
Live site: `https://www.gladios.org/` · Releases: `https://github.com/GeekerwanLab/GLaDiOS/releases`

## Choose the right guide

- Use the sections below to **install, update, renew, repair memory permissions or troubleshoot JIT**. If the user only shared the website address without a goal, clarify the task first.
- Follow [DEVELOPMENT.md](https://www.gladios.org/DEVELOPMENT.md) to **develop a feature, work on the website, diagnose game performance or install the performance skill**. These tasks do not require signing or reinstalling the app.

> When installing, do **not** ask the user to choose macOS vs Windows, download archives manually, log into GitHub, or paste SHA-256 checksums. Detect the host OS automatically, fetch and cryptographically verify the matching release asset, unpack the bundled same-version `gladios-deploy` skill, and follow it end to end.

---

## 1. Identify Intent & Existing Installations First

1. Classify the user's request before downloading anything:
   - **Fresh install / upgrade** -> follow Sections 2 through 6. For a fresh install, honor the account in the prompt. If unspecified and ambiguous, ask which account to use. For an existing installation, keep its original identity.
   - **Renewal only** -> identify the installed build and original signer first. Reuse the verified matching package or locate that build's published tag. Preserve the current version. If the user has not decided between renewal and upgrade, confirm which they want before selecting a release.
   - **Memory Limit Repair Only** -> follow Section 7.
   - **Local JIT / VPN Troubleshooting Only** -> skip downloads and signing completely; jump to Section 8.
2. **Preserve existing installations.** Use the deployment tool’s read-only `probe` to check both current and historical display names. For older URLs, archives or tools, consult the [compatibility guide](https://github.com/GeekerwanLab/GLaDiOS/blob/main/Docs/改名与兼容.md). Verify the original signing identity and bundle identifier. Never uninstall or create a second installation because the display name changed. Always preserve existing games, saves, settings, pairing files, team, bundle identifier, and entitlements.
3. **Requirements check:** Installing or signing requires a local Coding Agent running on the macOS or Windows computer physically connected to the iPhone/iPad via USB, with internet access and terminal execution. If you only have web chat access without local shell/USB access, tell the user clearly instead of guessing.

---

## 2. Automatic OS Detection & Verified Release Download

Fetch public releases from `GeekerwanLab/GLaDiOS` (public repository; no GitHub login or repo clone required):

1. **Detect host OS locally** (`Darwin` -> macOS, `Windows` -> Windows). Never ask the user which OS they are on.
2. **Fetch release metadata:**
   - Default (latest stable release): query `https://api.github.com/repos/GeekerwanLab/GLaDiOS/releases/latest`.
   - If the user explicitly requested a specific tag `<tag>`, query `https://api.github.com/repos/GeekerwanLab/GLaDiOS/releases/tags/<tag>` (verify non-draft status; never silently substitute another version if not found).
   - If `releases/latest` is unavailable, query `https://api.github.com/repos/GeekerwanLab/GLaDiOS/releases` and select the newest stable, non-draft release containing `*.ipa`, `*.Windows.zip`, and `SHA256SUMS`.
3. **Select only the asset for the host OS** (plus `SHA256SUMS`):
   - **macOS:** the single `*.ipa` asset + `SHA256SUMS`.
   - **Windows:** the single `*.Windows.zip` asset + `SHA256SUMS`.
   - Do not download source tarballs or the other platform's package.
4. **Download & verify SHA-256 strictly:**
   - Save into a fresh private working directory (never share personal paths in output).
   - Verify byte size and SHA-256 (`shasum -a 256` on macOS, `Get-FileHash -Algorithm SHA256` on Windows) against **both** `SHA256SUMS` and the GitHub Release asset `digest` (`sha256:...` when present).
   - If any checksum or byte size fails to match, **abort immediately** and report which step failed. Never unpack or execute unverified files.
5. **Extract safely** (reject absolute paths, `..` traversal, or symlinks escaping the destination directory):
   - **macOS:** keep the original universal `*.ipa` intact; extract only `GLaDiOSKit/gladios-deploy/` into a clean directory. Read its `SKILL.md` and run all commands from that skill directory.
   - **Windows:** extract the entire `*.Windows.zip` to a clean directory (preserving `.agents/`). Verify that the inner `GLaDiOS.ipa` matches the `*.ipa` SHA-256 recorded in `SHA256SUMS`. Read the extracted root `AGENTS.md`, `.agents/skills/gladios-deploy/SKILL.md`, and `.agents/skills/gladios-deploy/references/windows.md`.

---

## 3. Account Type: Personal Apple ID vs Apple Developer Program

Run the bundled skill's `scripts/deploy.py --help`, `auto --help`, and `probe` first (using `python3 -B` on macOS or the Python interpreter specified in `references/windows.md` on Windows) so you distinguish **fresh install** from **upgrade/renewal**:

- **Fresh Install:** strictly honor the account type stated in the user's prompt:
  - **Personal Apple ID (`Personal Team`, free, 7-day renewal):**
    - When `auto` supports `--personal-only`, pass `--personal-only` on every `auto` invocation.
    - Never silently switch to a paid team (or vice versa). If the expected team is missing or ambiguous, stop and ask the user to confirm in Xcode / their signer.
  - **Apple Developer Program (paid team, 1-year cert, optional built-in JIT VPN):**
    - Locate the verified paid developer team and pass `--team <id>` (never pass `--personal-only`).
    - If only a Personal Team is found or team type is unclear, stop and confirm; do not downgrade to a Personal Apple ID silently.
- **Upgrade or Renewal:** always preserve the existing installation's team, bundle ID, signing tool, and granted entitlements. Do not switch teams or pass `--personal-only` against an existing paid-team installation. If the user's prompt conflicts with the existing installation, stop and explain before making changes.

---

## 4. Request & Retain Increased Memory Limit on First Signing

**Both Personal Apple IDs and Apple Developer teams must request and retain *Increased Memory Limit* (`com.apple.developer.kernel.increased-memory-limit`) on the main GLaDiOS app on first signing**, while keeping both helper extensions (**JIT Helper** and **Memory Helper**, `extensions=2`). Extended Virtual Addressing, debug memory, Memory Helper, or JIT do **not** replace `increased-memory-limit`.

1. **Preflight first:** run read-only `scripts/deploy.py auto --source <universal-ipa> --sha256 <ipa-sha256>` (adding `--personal-only` for Personal Apple ID fresh installs, and `--wait-device 180` if supported while waiting for USB connection). Verify there is a single target device (ask the user if multiple devices are attached).
2. **macOS (`Xcode`):**
   - Prefer reusing an already-authorized matching local provisioning profile.
   - If `next` requires `provision-personal`, `refresh-memory-profile`, or missing profiles, inspect Xcode & teams. Before registering a device, creating App IDs (3 IDs for main app + 2 helpers; 4 if adding built-in VPN), or updating profiles for the first time, explain the impact clearly once and ask for user approval.
   - Once approved, remove read-only `--wait-device` and run `auto` with `--stage <new-private-dir> --provision`.
3. **Windows:**
   - Reuse verified matching local certificate and profiles from the Current User store when available.
   - If local signing materials are missing (`use-personal-signer`, `prepare`, `refresh-memory-profile`), prepare the signing package and guide the user through a trusted signer that requests and retains Increased Memory Limit and both extensions (e.g., AltStore Classic 2.2+ or the bundled offline `1-Start-Here.Windows.html` fallback).
   - Never treat a prepared/unsigned package's `memoryLimitRequested=true` as granted.
4. **Pre-install gate:**
   - Before installing, verify the final signed report confirms `memoryLimit=true` and `extensions=2`.
   - **Never** pass `--allow-reduced`, switch teams, drop helper extensions, or uninstall without explicit user approval. If Apple refuses, quota is hit, or a signer strips entitlements, explain the exact cause and recovery options first; only proceed with reduced memory if the user explicitly agrees.
   - Before upgrading an existing install, confirm running games/downloads are closed and saves are backed up.

---

## 5. Install & Post-Install Verification

1. Execute installation using the verified signed artifact (`--install` via `auto` when the team and pre-install checks are satisfied, or explicit `install` with `signedSHA256`). Pass `--wait-trust 300` if supported.
2. If iOS reports an untrusted developer certificate, instruct the user to go online and trust their own developer profile on-device at **Settings > General > VPN & Device Management**, then unlock the device while keeping USB connected.
3. Verify the installation using `scripts/deploy.py verify` (or the fresh receipt from `auto --install`):
   - Confirm **both helper extensions** are present (`extensions=2`).
   - Confirm startup receipt reports **`runtime.memoryLimit=true`**.
   - If automatic launch/receipt readback is unavailable, guide the user to open **Settings > About GLaDiOS > Installation Check** on the device and confirm Increased Memory Limit and both helpers.
   - Report build version, target device, signing result, installation check, JIT status, and any unverified items separately. Never equate command exit code 0 or a MiB estimate with `memoryLimit=true`.

---

## 6. Privacy & Local-Only Security Boundaries

- **Never ask for or transmit** Apple ID passwords, 2FA codes, certificate private keys, device pairing files, VPN configs, QR codes, or raw personal logs.
- Apple sign-in, macOS Keychain `codesign` approval, iOS Trust dialogs, USB pairing, and VPN consent are always performed directly by the user on their own computer/device.
- Never share or upload personal re-signed IPAs. Deploying GLaDiOS does not require Steam login.

---

## 7. Already Installed: Repair Increased Memory Limit Only

When the user asks only to inspect or repair `Increased Memory Limit` on an existing installation:

1. Run read-only `probe` using the matching bundled tool (or have the user check **Settings > About GLaDiOS > Installation Check**).
2. If `memoryLimit=true` is already granted, verify and report success only — **do not re-sign, update, or reinstall**.
3. If `memoryLimit=false`, keep the exact same build version (download the matching tag if needed; do not silently jump versions), team, bundle ID, signing tool, saves, pairing, and both helpers.
4. Check `auto --help` for `--repair-memory`. Run read-only preflight with `--repair-memory` first. Only after confirming games are closed, saves are backed up, and the user approves overwriting, proceed with `--upgrade` and a fresh `--stage` directory (plus `--provision` on Mac if approved).
5. If `runtime.profileMemoryLimit=true` while `runtime.memoryLimit=false`, suspect the signing tool stripped entitlements; if `profileMemoryLimit=false`, refresh the main app provisioning profile. Re-verify `runtime.memoryLimit=true` and both helpers after completion.

---

## 8. Already Installed: Local JIT & VPN Troubleshooting Only

When the user asks only about **JIT, device pairing, RSD tunnel, AmneziaWG, WireGuard loopback, LocalDevVPN, or StikDebug**:

1. **Skip IPA download, signing, and re-installation completely.**
2. Fetch and follow the official JIT guide directly:
   - `https://raw.githubusercontent.com/GeekerwanLab/GLaDiOS/main/Tools/Deploy/gladios-deploy/references/jit.md` (or the local bundled `references/jit.md` if already extracted).
3. Preserve the existing installation, pairing file, and any working VPN tunnel.
4. Check **Settings > About GLaDiOS > Installation Check** to confirm both JIT Helper and Memory Helper are present.
   - With Network Extension entitlement (paid Developer team): prefer the built-in JIT tunnel (connects automatically and releases once JIT is active).
   - Without built-in VPN: use the **Built-in** JIT helper with **AmneziaWG** (available on CN App Store) or **WireGuard** via GLaDiOS **WireGuard Loopback**, or keep an existing working LocalDevVPN setup.
   - Verify **Test** and **Enable JIT** separately in GLaDiOS.
5. Ask user permission before running read-only local diagnostics (`scripts/jit_check.py`). Report redacted status only; never request pairing files, VPN configs, QR codes, keys, or raw logs.
