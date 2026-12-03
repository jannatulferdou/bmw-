/** Shared chapter timing keeps the camera, copy and navigation in sync. */
export const chapters = [
  {
    label: 'Origin',
    title: 'BORN TO',
    emphasis: 'OUTPERFORM.',
    subtitle: 'THE BMW M4 COMPETITION',
    description: 'Not just built to move you. Engineered to make you feel everything.',
    fact: '530 hp · M TwinPower Turbo',
    rotation: -0.3,
    camera: [6.6, 2.5, 7.4],
    target: [0, 0.35, 0],
    fov: 30,
  },
  {
    label: 'Signature',
    title: 'A FACE.',
    emphasis: 'A STATEMENT.',
    subtitle: 'UNMISTAKABLY M',
    description:
      'The vertical kidney grille. The sculpted bonnet. A front end that makes its intentions clear.',
    fact: 'Precision in every detail',
    rotation: 0.5,
    camera: [3.5, 1.5, 6.7],
    target: [0, 0.35, 0.4],
    fov: 32,
  },
  {
    label: 'Balance',
    title: 'EVERY CURVE.',
    emphasis: 'CONQUERED.',
    subtitle: 'POWER MEETS POISE',
    description:
      'A low centre of gravity. A planted stance. M xDrive brings extraordinary power into perfect balance.',
    fact: 'M xDrive · Active M Differential',
    rotation: 2.65,
    camera: [8.4, 1.8, 4.5],
    target: [0, 0.25, 0],
    fov: 34,
  },
  {
    label: 'Aero',
    title: 'SHAPED BY',
    emphasis: 'PERFORMANCE.',
    subtitle: 'PURPOSE IN EVERY LINE',
    description:
      'Follow the air. Sculpted surfaces and an assertive rear profile give performance its unmistakable shape.',
    fact: 'Sculpted for the road ahead',
    rotation: 3.65,
    camera: [6.5, 2.3, 6.2],
    target: [0, 0.35, 0],
    fov: 32,
  },
  {
    label: 'Perspective',
    title: 'DESIGNED',
    emphasis: 'TO DEFY.',
    subtitle: 'A DIFFERENT PERSPECTIVE',
    description:
      'See the complete picture. A carbon-fibre roof and a muscular silhouette, designed around the joy of driving.',
    fact: 'Carbon-fibre roof · Lower centre of gravity',
    rotation: 4.4,
    camera: [3.8, 9.5, 4.8],
    target: [0, 0.1, 0],
    fov: 32,
  },
  {
    label: 'Finale',
    title: 'ALL ROADS.',
    emphasis: 'ALL YOURS.',
    subtitle: 'THE ULTIMATE DRIVING MACHINE',
    description:
      'Every angle explored. Every detail considered. Now choose the expression that is entirely yours.',
    fact: 'Your M4. Your rules.',
    rotation: Math.PI * 2 - 0.3,
    camera: [6.6, 2.5, 7.4],
    target: [0, 0.35, 0],
    fov: 30,
  },
] as const

export function chapterAt(progress: number) {
  return Math.min(chapters.length - 1, Math.floor(Math.max(0, progress) * chapters.length))
}

export function cameraSegment(progress: number) {
  const index = chapterAt(progress)
  const next = Math.min(index + 1, chapters.length - 1)
  // Hold the composition long enough to read, then travel to the next shot.
  const local = Math.min(1, Math.max(0, (progress * chapters.length - index - 0.36) / 0.64))
  const blend = local * local * (3 - 2 * local)
  return { from: chapters[index], to: chapters[next], blend }
}
