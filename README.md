# DEVANG.C Portfolio

The personal portfolio of Devang C, a product designer and developer focused on
thoughtful digital experiences, experiments, and interfaces.

Built with React and Vite, the site uses a dark, editorial visual system with
responsive layouts, animated navigation, smooth scrolling, and interactive
project showcases.

## Current Features

- Full-screen atmospheric background with persistent Moody and Autumn themes
- Animated responsive navigation with keyboard, scroll, and surface-tone handling
- Smooth scrolling powered by Lenis
- Kinetic project reel built with Three.js
- Selected-work section with horizontal and vertical responsive presentations
- Dedicated `/works` project showcase
- Experience, profile statistics, contact, and social sections
- Gyroscope-aware cursor behavior and a mobile landscape notice
- Optional synthesized interface and menu sound effects
- Reduced-motion support and accessible navigation controls
- Open Graph metadata, favicons, a downloadable CV, and custom web fonts

## Tech Stack

- React 19
- Vite 8
- Tailwind CSS 4
- GSAP
- Framer Motion
- Lenis
- Three.js
- Oxlint

## Getting Started

Node.js and npm are required.

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

Run the linter:

```bash
npm run lint
```

## Project Structure

```text
Portfolio/
├── public/
│   ├── cv/                     # Downloadable resume
│   ├── fonts/                  # Locally hosted font assets
│   ├── images/                 # Portfolio and project imagery
│   └── sound/                  # Interface audio assets
├── src/
│   ├── components/             # Sections, navigation, reel, and UI
│   ├── context/                # Sound, menu, and surface-tone providers
│   ├── data/                   # Portfolio project metadata
│   ├── styles/                 # Section, typography, navigation, and work styles
│   ├── App.jsx                 # Application layout and shared interactions
│   ├── index.css               # Tailwind CSS entry point
│   └── main.jsx                # React application entry point
├── index.html                  # Document metadata and font loading
├── vite.config.js              # Vite configuration
├── jsconfig.json               # JavaScript project configuration
└── package.json                # Scripts and dependencies
```

## License

The project source code is available under the MIT License. Personal and project
content, including branding, text, portfolio copy, photographs, artwork,
résumés, and project imagery, is not covered unless separately noted.
