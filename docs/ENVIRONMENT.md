# Development environment

Inspected on 2026-11-29 in `C:\Users\ahmad\Desktop\AI-Directory`.

| Tool | Result |
| --- | --- |
| Node.js | Installed: v24.22.3 |
| npm | Installed: 11.19.1 |
| Git | Installed: 2.56.0.windows.4 |
| Chrome and Edge | Installed; Chrome used for isolated headless browser tests |
| Python on PATH | Windows Store alias, not an installed interpreter |
| Bundled Python | Available through Codex workspace dependencies; used without a system installation |
| PDF libraries | Bundled `pdfplumber`, `pypdf`, Pillow available |
| Poppler | Bundled `pdftoppm` available; used to review source pages |
| GitHub CLI / Yarn | Not installed; unnecessary for this project |

The owner explicitly approved local project dependency installation. No global software, Python packages, or browser binaries were installed. `npm install` installed project packages under `node_modules`. The install audit reported zero known vulnerabilities at installation time. Direct dependencies are pinned to resolved versions, and `package-lock.json` locks the full dependency tree.

| Dependency | Installed version |
| --- | --- |
| React / React DOM | 19.3.1 |
| TypeScript | 7.0.2 |
| Vite | 8.4.0 |
| Tailwind CSS / Vite integration | 4.3.5 |
| IBM Plex Sans Arabic | 5.3.0 |
| Lucide React | 1.84.0 |
| Playwright Test | 1.65.1 |
| Vite React plugin | 6.3.0 |

Original PDF was preserved. Intermediate page renders and text extraction live in ignored `artifacts/`. Production assets are generated into ignored `dist/`. No remote repository was created and no deployment was performed.
