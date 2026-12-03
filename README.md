# BMW M Experience

A responsive BMW M4 concept website built with React, TypeScript, Vite, Three.js, and React Three Fiber.

## Run locally

Requires Node.js 22.12+.

```sh
npm install
npm run dev
```

On Windows, if PowerShell blocks npm scripts, use `npm.cmd install` and `npm.cmd run dev`.

```sh
npm run build
npm run preview
```

Run the desktop and mobile interaction checks with `npm run test:e2e` (Google Chrome must be installed). Tests cover 3D loading, rendered paint changes, scroll chapters, the mobile menu, expandable details, and drag-to-orbit controls.

## Features

- A full-screen sticky 3D BMW M4 story with six camera chapters: Origin, Signature, Balance, Aero, Perspective, and Finale.
- Scroll-scrubbed camera orbit, height, focus and zoom, with reversible transitions and direct chapter navigation.
- Four synchronized exterior paint options, two wheel finishes, and three concept cabin finishes.
- An interactive configurator with drag-to-orbit, eight camera presets including headlight detail and driver view, zoom, optional rotation, reset, and fullscreen (where supported).
- An original illustrative cabin studio with seats, steering wheel, console, displays and selectable finishes. This is a design study, not a scan of a BMW interior.
- A user-initiated synthesized engine sound study with RPM and volume controls. Audio stops offscreen or when the tab is hidden.
- A validated test-drive enquiry form with review, edit and text download, including the selected build. Enquiries are not transmitted or stored.
- Validated, versioned local configuration storage, shareable build URLs, clipboard fallback, and downloadable build summaries.
- A keyboard-accessible specification dialog with native focus trapping and Escape handling.
- Expandable engineering details, section navigation, and a mobile menu.
- Responsive layouts, keyboard focus indicators, and reduced-motion support (a stationary camera with navigable chapter text).
- Locally hosted, Meshopt-compressed 3D model (approximately 3.9 MB).
- Recoverable model-load and WebGL context errors, with a retry action and no external fallback assets.
- Lazy-loaded 3D code and rendering paused while offscreen or in a hidden tab.

The official BMW link provides availability and dealer options. The enquiry flow prepares a downloadable request for the visitor to send to a dealer; it does not book appointments. Contact details exist only in component memory and the visitor's downloaded file. The audio is synthesized and explicitly labelled as a demo, not a BMW recording. A factory-accurate interior or genuine engine recording would require suitable licensed assets.

## Project files

- [App.tsx](src/App.tsx): page composition and shared configuration state.
- [components/](src/components/): page sections, accessible controls, dialog, and viewer UI.
- [hooks/](src/hooks/): scroll lifecycle, media preferences, page observers, and persistence.
- [data/vehicle.ts](src/data/vehicle.ts): typed paint, wheel, view, and specification data.
- [lib/configuration.ts](src/lib/configuration.ts): validated serialization, share links, and build summaries.
- [lib/enquiry.ts](src/lib/enquiry.ts): enquiry validation, local date handling, and download text.
- [lib/engineAudio.ts](src/lib/engineAudio.ts): disposable Web Audio synthesis, controlled by [useEngineAudio](src/hooks/useEngineAudio.ts).
- [InteriorModel.tsx](src/components/InteriorModel.tsx): the original, lightweight concept cabin geometry.
- [CarScene.tsx](src/CarScene.tsx): model loading, materials, lighting, and interaction.
- [experience.ts](src/experience.ts): shared chapter copy, camera keyframes, and timing.
- [cinematic.css](src/cinematic.css): full-screen scroll story and mobile composition.
- [styles.css](src/styles.css): visual design and responsive layouts.
- [MODEL-LICENSE.md](public/MODEL-LICENSE.md): model source and attribution.

## Credits

Design inspiration: [Pagani showcase](https://pagani-car-website.vercel.app/) and the user's requested [Lamborghini reference](https://lamborghini-website.wasmer.app/). The reference uses pre-rendered image sequences; this implementation uses the local BMW model with a real-time Three.js camera sequence. The existing BMW identity and configurator are retained.

BMW M4 Competition M Package model by **SRT Performance**, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The optimized web derivative is from [lukaizj/car-mod-saas](https://github.com/lukaizj/car-mod-saas). This website adjusts paint and materials at runtime. See the model license for the original Sketchfab source.

The display fonts, 3D model and studio lighting are hosted locally. Font licenses are included in the public directory. The core experience makes no third-party asset requests.

## Development checks

```sh
npm run typecheck
npm run test:unit
npm run test:e2e
npm run format:check
npm run build
```

Use `npm run format` to apply the shared Prettier style. Unit tests cover configuration validation and serialization. Browser tests cover desktop/mobile interactions, scroll rendering, reduced motion, saved/shared builds, downloads, dialog focus, and model-load recovery.

Shared URL choices take precedence over stored choices. Storage failures leave the configurator usable; share/download remain available. No credentials or personal data are stored. Wheel finishes are visual concepts, not claims of factory availability.

Independent portfolio concept, not affiliated with or endorsed by BMW AG. BMW names and marks belong to their respective owners. Specifications describe the 530 hp M4 Competition Coupé with M xDrive and vary by market.
