# Rain Simulation

An interactive physics simulation of rain hitting a liquid surface, featuring both **2D** and **3D** visualizations with real-time adjustable parameters.

## ✨ Features

- **Dual Visualization Modes** — Switch between a 2D canvas simulation and a fully interactive 3D scene powered by Three.js
- **Real-Time Controls** — Adjust drop size, speed, wind angle, rain density, liquid viscosity, and surface tension on the fly
- **Playback Controls** — Play, pause, reset, and adjust simulation speed (0.25× to 4×)
- **Immersive Audio** — Subtle procedural rain ambience and impact sounds generated via Web Audio API
- **Keyboard Shortcuts** — Spacebar (play/pause), R (reset), M (mute), [ ] (speed), 1/2 (switch mode)
- **Responsive Design** — Fully functional on desktop and mobile devices
- **Glassmorphism UI** — Sleek, modern control panel with backdrop blur effects

## 🛠 Tech Stack

| Technology | Purpose |
|---|---|
| [Next.js 15](https://nextjs.org/) | React framework & SSR |
| [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) | Declarative 3D rendering |
| [Three.js](https://threejs.org/) | WebGL 3D engine |
| [Tailwind CSS v4](https://tailwindcss.com/) | Utility-first styling |
| [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) | Procedural audio |
| [TypeScript](https://www.typescriptlang.org/) | Type safety |

## 🎮 Controls

| Input | Action |
|---|---|
| `Space` | Play / Pause |
| `R` | Reset simulation |
| `M` | Toggle sound |
| `[` / `]` | Decrease / Increase speed |
| `1` / `2` | Switch to 2D / 3D mode |

## 🚀 Deployment

This project is optimized for deployment on [Vercel](https://vercel.com). Simply connect the repository and deploy — no additional configuration needed.

## 👤 Credits

Developed by **Henry Tolenaar**

## 📄 License

MIT
