export const paints = [
  { id: 'portimao-blue', name: 'Portimao Blue', color: '#1768b9', label: 'Metallic' },
  { id: 'alpine-white', name: 'Alpine White', color: '#eceeea', label: 'Solid' },
  { id: 'isle-of-man-green', name: 'Isle of Man Green', color: '#176954', label: 'Metallic' },
  { id: 'black-sapphire', name: 'Black Sapphire', color: '#22252a', label: 'Metallic' },
] as const

export const wheelFinishes = [
  { id: 'silver', name: 'Silver', color: '#8c9198' },
  { id: 'graphite', name: 'Graphite', color: '#30343b' },
] as const

export type WheelFinish = (typeof wheelFinishes)[number]['id']
export const cabinFinishes = [
  { id: 'anthracite', name: 'Anthracite', color: '#343942' },
  { id: 'cognac', name: 'Cognac', color: '#9c5831' },
  { id: 'ivory', name: 'Ivory', color: '#d5d0c2' },
] as const
export type CabinFinish = (typeof cabinFinishes)[number]['id']
export type VehicleView =
  'perspective' | 'front' | 'rear' | 'roof' | 'wheel' | 'headlight' | 'cabin' | 'cockpit'

export const vehicleViews: { id: VehicleView; label: string }[] = [
  { id: 'perspective', label: 'Overview' },
  { id: 'front', label: 'Front' },
  { id: 'rear', label: 'Rear' },
  { id: 'roof', label: 'Roof' },
  { id: 'wheel', label: 'Wheel detail' },
  { id: 'headlight', label: 'Headlight' },
  { id: 'cabin', label: 'Cabin studio' },
  { id: 'cockpit', label: 'Driver view' },
]

export const viewDetails: Record<VehicleView, { title: string; description: string }> = {
  headlight: {
    title: 'A closer look at the light.',
    description: 'Explore the headlight housing and front surface detailing of the exterior model.',
  },
  cabin: {
    title: 'Your personal space.',
    description:
      'Explore an illustrative two-seat cabin and compare accent finishes. This simplified design study is not a factory-accurate BMW interior.',
  },
  cockpit: {
    title: 'Take the driver’s perspective.',
    description:
      'Step into the concept cabin to inspect the steering wheel, displays and centre console. Choose Cabin studio to return to the outside view.',
  },
  perspective: {
    title: 'The complete picture.',
    description:
      'Explore the silhouette, compare finishes, and find your favourite angle. Your paint and wheel choices stay in sync throughout the experience.',
  },
  front: {
    title: 'An unmistakable signature.',
    description:
      'Take a closer look at the vertical kidney grille, sculpted bonnet and front air intakes.',
  },
  rear: {
    title: 'A purposeful finish.',
    description:
      'Explore the rear profile, spoiler, diffuser and exhaust detailing from a new perspective.',
  },
  roof: {
    title: 'Design from above.',
    description:
      'Follow the roofline and see how the bonnet, cabin and rear deck form one continuous silhouette.',
  },
  wheel: {
    title: 'Details make the difference.',
    description: 'Inspect the wheel design and compare the Silver and Graphite finish previews.',
  },
}

export const modelName = 'BMW M4 Competition'
export const officialModelUrl =
  'https://www.bmw.com/en/all-models/m-series/bmw-4-series-m-models/bmw-m4-coupe.html'
export const specifications = [
  ['Engine', '3.0-litre M TwinPower Turbo inline-six'],
  ['Maximum output', '530 hp / 390 kW'],
  ['Maximum torque', '650 Nm'],
  ['Acceleration, 0–100 km/h', '3.5 seconds'],
  ['Top speed', '250 km/h (electronically limited)'],
  ['Drive', 'M xDrive all-wheel drive'],
  ['Transmission', '8-speed M Steptronic'],
] as const
