# PRD — Arpan Chatterjee · "The Long Way Around"

## Original problem statement
Create a distinctive, responsive portfolio website for a product designer, inspired by the immersive spatial storytelling and interactive world-navigation feel of the supplied Vértigo Marketing reference, but with an original visual identity and content relevant to the portfolio. Build a cinematic realistic 3D hybrid environment that blends Himalayan mountains, a modern city, and digital architecture into one continuous explorable world, with atmospheric lighting, depth, restrained motion, and premium editorial typography. Start with a full-screen opening scene featuring a focused camera-lens or light reveal, the portfolio identity, and clear Enter Experience and Skip Intro actions; then transition into the world with minimal navigation, interactive destination hotspots, and a direct route to selected work. Create destinations for photography and cinematography, creative beginnings, professional career, product design case studies, travel stories, and contact, using clearly marked editable placeholder content wherever final project assets or verified details are not available. Include responsive desktop and mobile experiences, keyboard-accessible controls, reduced-motion support, no autoplay audio, optimized 3D assets and progressive loading, plus a graceful non-WebGL fallback. Prioritize a polished working opening scene and explorable first environment before expanding secondary content; do not copy Vértigo's city, branding, text, or proprietary assets.

Follow-up: user shared Instagram (arpanchatterjeedesign), Facebook (arp.fig) and LinkedIn (arpan-chatterjee-designer) for photos, work experience and courses.

Redesign brief (2027-01): lens-led six-chapter journey (First Frame, Bengaluru, Workshop, Road, Beyond the Frame, Next Frame) with the Workshop as the emotional centre; real projects from the user's own index.html as the source of truth, nothing invented; owner photo uploads; email alert per contact message; Moto Yatra videos.

## Architecture
- React (CRA) + Three.js procedural world (`src/world/world.js`), Framer Motion, Lenis.
- `components/Experience.js` orchestrates Aperture intro, Viewfinder HUD, `Chapters.js` (chapter content, video lightbox portalled to body), `CaseStudy.js` dialog, `ContactForm.js`, `Studio.js` (owner room at /studio).
- Static copy in `src/content.js`; projects/photos served from `GET /api/site`; case visuals in `public/cases/`.
- FastAPI (`server.py`, `clerk_auth.py`, `emailer.py`, `email_guard.py`, `storage.py`): `/api/contact` (public POST, admin GET), `/api/upload` + `/api/photos` + `/api/projects` (admin), `/api/media/{id}` (public), `/api/site`, `/api/videos` (Moto Yatra YouTube feed), `/api/me`, `/api/users` (admin).
- Sign-in: Emergent-managed Clerk, roles admin/member. Email: Emergent-managed. Files: Emergent Object Storage.

## Implemented (2027-01-01)
- Six-chapter lens-led journey, desk/monitor workshop scene, stations, case-study dialog with six narrative stages
- Real projects from the user's portfolio source (MyTurf, Property Store, IQNEXT, CRIF Connect)
- Five latest Moto Yatra videos with lightbox
- Contact form saved to MongoDB with an email alert to the owner
- Owner Studio: upload/delete photos, add/edit/delete projects; members are blocked
- Test pass iteration_1 (frontend ~92%); fixed afterwards: video lightbox close blocked by HUD, unclear toast for invalid contact details, test ids on Studio delete buttons. Self-checked, not re-run through the testing agent.

## Realism pass (2027-01-01, in progress: built, NOT yet verified by the testing agent)
- 3D layer split into `src/world/`: `kit.js` (helpers), `figure.js` (one IK-rigged character: walk cycle with planted feet, seated, riding), `bike.js` (Himalayan 450 + rider), `city.js`, `workshop.js`, `road.js`, `world.js` (renderer, looks, camera, adaptive quality).
- Shadow maps that follow the subject, image-based reflections, bloom on light sources, adaptive quality step-down on slow devices.
- City: detailed range, car shapes with lights, plaza, studio entrance with sliding doors, Arpan walks to the door.
- Workshop: illustrated station boards, benches with props, track lights, pendants, window wall, desk zone, seated figure typing, dog, gear wall.
- Road: textured asphalt, parapets, km stones, village, conifers/broadleaf, boulders, river valley at the end, viewpoint, prayer flags, rider stays visible in rider's view, walks to the edge and raises the camera at the end.
- Archive empty state is an undeveloped film roll; ride cards use the real portrait frame of each video.
- "Stack trace" text in page source is the preview's dormant developer error tool, not an app error; no runtime errors found in a full walkthrough.
- Source ZIP served at `/arpan-portfolio-source.zip` (frontend/public). Remove before publishing.

## Backlog
- P0: owner uploads real photos and film frames in Studio (gallery still shows labelled placeholders; Instagram/Facebook media can't be pulled automatically)
- P1: custom confirm dialog for Studio deletes (currently browser confirm; photo delete has none)
- P2: SEO/OG tags; hard scroll lock before entering
