# GLaDiOS Official Website (`GeekerwanLab.github.io`)

Official static website for **GLaDiOS** (*Games Launcher and Desktop games on iOS*), built with **Vue 3 + TypeScript + Vite** and a custom **WebGL2 GLSL dynamic geometry engine**, auto-deployed to **GitHub Pages** (`https://www.gladios.org`).

## Features

- **Bilingual (EN / 简体中文)** with instant client-side switching (English default)
- **Dark & Light Themes** with zero-flash persistence and real-time WebGL2 shader uniform morphing
- **Interactive WebGL2 Dynamic Geometry** (minimalist abstract geometric vector field, anti-aliased diamond nodes, theme-morphing line shaders, and click shockwaves)
- **Agent-First Installation Guide** (account-picker prompts pointing to `https://www.gladios.org/AGENTS.md`, covering macOS Xcode, Windows Personal Apple ID, Windows Developer Certificate, memory repair, and Local JIT/VPN)
- **Agent Debug Skill Distribution**: serves `/downloads/emulator-perf-triage.zip` with verified SHA-256 checksum (`838902edb95c96436c515640ca9fe5080550954db73bed6dbfada2d3d3a9e14e`)

## Local Development & Static Build

```sh
npm install
npm run dev      # local dev server
npm run build    # type-check + build static output into dist/
npm run preview  # preview dist/ locally
```

## Deploying `dist/` to a Public Server (Nginx Example)

Upload the compiled `dist/` directory to your server (e.g. `/var/www/gladios/`) and configure Nginx:

```nginx
server {
    listen 80;
    server_name gladios.example.com;
    root /var/www/gladios;
    index index.html;

    location /downloads/ {
        add_header Cache-Control "public, max-age=3600";
        add_header X-Content-Type-Options "nosniff";
    }

    location /assets/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```
