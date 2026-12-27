# Develop GLaDiOS and diagnose performance

Use this guide when the user wants to change GLaDiOS, understand its source, or investigate performance. Reply in the user's language. For installation, renewal, memory permission or JIT connection problems, use the [installation guide](https://www.gladios.org/AGENTS.md) instead.

## Work on the app

1. The application repository is [GeekerwanLab/GLaDiOS](https://github.com/GeekerwanLab/GLaDiOS). Reuse an existing checkout where possible. If none exists, clone into a new directory. Read the checkout's [AGENTS.md](https://github.com/GeekerwanLab/GLaDiOS/blob/main/AGENTS.md) and [rename guide](https://github.com/GeekerwanLab/GLaDiOS/blob/main/Docs/改名与兼容.md). GLaDiOS was called iDeck. Preserve historical identifiers, data and running tests.
2. Check the branch, worktree, remotes and upstream. Keep unrelated edits intact. Identify the version affected by the user's request. For setup only, report the environment and what is available before making feature changes.
3. Start with the smallest relevant checkout. SwiftUI and iOS integration live under `App/`, independent logic under `Core/`, and deployment tooling under `Tools/Deploy/`. Inspect `python3 -B scripts/sync.py --list`. UI and deployment work can use `--profile app`. For runtime work choose the needed `graphics`, `windows-rt` or `mac-rt` profile. Check the lock files and [build guide](https://github.com/GeekerwanLab/GLaDiOS/blob/main/Docs/Mac构建.md) before changing inputs. A vendor checkout alone does not change the shipped engine.
4. Reproduce the issue where possible, add a focused regression check and implement the requested change. Follow the checked-out repository's verification instructions. Typical checks are:

```sh
swift test -c release
python3 -B -m unittest discover -s Tests/Deployment -p 'test_*.py'
python3 -B scripts/sync.py --verify
```

Use full Xcode on macOS where needed. Separate build results, simulator evidence and on-device results. Report which checks ran and what remains unverified. A source change alone does not authorize installing an app, interrupting a running game, publishing changes, or sharing private data.

## Investigate stutter, low FPS or crashes

- Establish the goal, affected build, device model, OS, game version and a reproducible scene. Use the current working installation. Ask before reading device diagnostics, launching a game or changing settings. Keep personal logs, device identifiers, pairing material and credentials local.
- If `emulator-perf-triage` is available, read its `SKILL.md`. Otherwise fetch the [official archive](https://www.gladios.org/downloads/emulator-perf-triage.zip) into a new temporary directory. It is a collection of Markdown guides. Verify the SHA-256 below before extraction. Stop on mismatch. Reject absolute paths, traversal and escaping links. Extract in isolation. For a requested skill installation, use the selected agent's skills directory and preserve existing files.
- Start with the same scene, settings, warm-up and device conditions. Distinguish first-run shader compilation from steady-state stalls. Check CPU translation, graphics work, synchronization, I/O, memory pressure and thermal changes using the relevant reference files. Vary one factor at a time.
- Compare runs using frame times and observable symptoms. Report evidence, uncertainty, trade-offs and rollback steps. Without measurements, describe the next test and avoid claiming a speedup.

```text
838902edb95c96436c515640ca9fe5080550954db73bed6dbfada2d3d3a9e14e  emulator-perf-triage.zip
```

## Work on the website

The website lives in [GeekerwanLab/GeekerwanLab.github.io](https://github.com/GeekerwanLab/GeekerwanLab.github.io). Follow its README. The deployment guide served at the public URL comes from `public/AGENTS.md`. The project uses Vue, TypeScript and Vite. Preview changes in both languages and themes at phone and desktop sizes. The main branch deploys to the public site.
