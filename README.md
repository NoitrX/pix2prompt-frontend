# Pix2Prompt Frontend (Vue 3 + TypeScript + TresJS + GSAP)

Interactive 3D UI inspiration observatory and copy-ready prompt vault connected to `pix2prompt-backend`.

## Stack
- Vue 3 (Composition API) + TypeScript + Vite
- Vue Router + Pinia + TanStack Vue Query + Axios + VueUse
- Tailwind CSS + `shadcn-vue` (`radix-vue` + `class-variance-authority`)
- Three.js + `@tresjs/core` + GSAP

## Run Development Server
Ensure `pix2prompt-backend` is running on `http://127.0.0.1:8080`, then start Vite:

```powershell
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` and `/uploads` directly to `http://127.0.0.1:8080`.

## Production Build
```powershell
npm run build
npm run preview
```
