# doingthings

The site for doingthings, a software product studio. The gods are at work: marble statues,
Michelangelo's hands and everything the studio has made, up in the clouds.

## Run

```sh
npm ci
npm run dev
npm run build
npm run lint
node --test tests/score.test.mjs
```

`dist/` is the static production output.

## Where things are

- `src/App.tsx`: the page. Scene order and length, words, header, project card, contact.
- `src/heaven/Heaven.ts`: renderer, light, camera and the flight through cloud between scenes.
- `src/heaven/scenes.ts`: the six scenes: `neptune`, `touch`, `craft`, `queen`, `relics`, `reach`.
- `src/heaven/air.ts`: sky, clouds, gold dust, lightning.
- `src/heaven/kit.ts`: marble, statue loading, phones and frames, gold rays.
- `src/heaven/View.tsx`: puts it on the page; mouse, touch, resolution, and Adam's hand.
- `src/site/projects.ts`: the work. Each entry becomes a frame in the sky. Images go in
  `public/work/` as `<id>.webp` and `<id>-icon.webp`.
- `src/site/score.ts`: the soundtrack and sounds, all synthesised.
- `src/site/ProjectBrief.tsx`: the form. It prepares an email to `smith@doingthings.xyz`
  for the visitor to send; nothing is submitted to a server.
- `public/heaven/`: statues (`.bin`), fresco cutouts and clouds.

## Behaviour worth knowing

- A statue file is a 16-byte header (vertex count, index count, two byte lengths), then
  meshopt-compressed vertices (12 bytes: position, normal, baked shadow) and indices.
- Resolution drops when frames run slow. Only the current scene is drawn.
- Reduced motion, or "less motion", removes camera shake, flight and most of the flash.
- Without WebGL the page shows the fresco with the same words and links.

## Credits

- Neptune, restored by Iustinian Funie, Musée de la Romanité
- Lucius Quinctius Cincinnatus, J. C. W. Beyer, Schönbrunn, Vienna
- Zenobia, Harriet Hosmer, and Striding Eagle, Saint Louis Art Museum
- Scans by Oliver Laric, [Three D Scans](https://threedscans.com)
- The Creation of Adam, Michelangelo, photograph from Wikimedia Commons (public domain)

Fonts load from Google Fonts with local fallbacks. No analytics provider is installed.
