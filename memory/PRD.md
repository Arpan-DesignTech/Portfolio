# PRD — Arpan Chatterjee · "The Long Way Around"

## Original problem statement
Create a distinctive, responsive portfolio website for a product designer, inspired by the immersive spatial storytelling and interactive world-navigation feel of the supplied Vértigo Marketing reference, but with an original visual identity and content relevant to the portfolio. Build a cinematic realistic 3D hybrid environment that blends Himalayan mountains, a modern city, and digital architecture into one continuous explorable world, with atmospheric lighting, depth, restrained motion, and premium editorial typography. Start with a full-screen opening scene featuring a focused camera-lens or light reveal, the portfolio identity, and clear Enter Experience and Skip Intro actions; then transition into the world with minimal navigation, interactive destination hotspots, and a direct route to selected work. Create destinations for photography and cinematography, creative beginnings, professional career, product design case studies, travel stories, and contact, using clearly marked editable placeholder content wherever final project assets or verified details are not available. Include responsive desktop and mobile experiences, keyboard-accessible controls, reduced-motion support, no autoplay audio, optimized 3D assets and progressive loading, plus a graceful non-WebGL fallback. Prioritize a polished working opening scene and explorable first environment before expanding secondary content; do not copy Vértigo's city, branding, text, or proprietary assets.

Follow-up: user shared Instagram (arpanchatterjeedesign), Facebook (arp.fig) and LinkedIn (arpan-chatterjee-designer) for photos, work experience and courses.

## Architecture
- React (CRA) + Three.js procedural world (`src/world/world.js`): sky shader, stars, 4 ridge terrains, instanced city with window textures, wireframe monoliths, signal tower, snow. No downloaded 3D assets.
- DOM overlays: IntroOverlay (iris reveal), Hud (nav, telemetry, motion toggle, editorial view), HotspotLayer (projected every frame), DestinationPanel, Fallback (editorial / non-WebGL).
- All copy in `src/content.js`. Images self-hosted in `public/images/`.
- FastAPI: `POST /api/contact`, `GET /api/contact` → Mongo `contact_messages`.

## Implemented (2027-01-01)
- Intro with lens/iris reveal, Enter Experience + Skip Intro, camera fly-in
- 6 destinations with hotspots, desktop top nav, mobile bottom chip nav, keyboard (← → 1–6 Esc), drag-to-look
- Reduced motion (system + toggle), no audio, WebGL detection + editorial fallback, error boundary
- Career: 6 real roles + education + tools from LinkedIn; social links (Instagram, Facebook, LinkedIn, YouTube Moto Yatra); location Bangalore
- Contact form saved to MongoDB

## Backlog
- P0: real case studies (titles, screens, metrics); real photos/film frames (Instagram can't be pulled automatically)
- P1: contact email notifications to Arpan; availability text
- P2: admin view of messages (GET /api/contact is currently unauthenticated), SEO/OG tags
