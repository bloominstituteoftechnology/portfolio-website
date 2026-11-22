export type Place = {
  name: string; lat: number; lon: number;
  labelDir: [1 | -1, 1 | -1];
  years: string; detail: string; now?: boolean;
};

export const PLACES: Place[] = [
  { name: 'Poznań', lat: 52.4064, lon: 16.9252, labelDir: [1, 1], years: '2002–18', detail: 'Poland · where it all started' },
  { name: 'Pottstown', lat: 40.2454, lon: -75.6496, labelDir: [-1, 1], years: '2018–21', detail: 'Pennsylvania · The Hill School · International Prefect · Squash' },
  { name: 'Geneva', lat: 42.8689, lon: -76.9777, labelDir: [-1, -1], years: '2021–25',
    detail: 'New York · Hobart and William Smith · BA Computer Science, minor in Art History · President, Phi Sigma Kappa · D-III squash' },
  { name: 'Nice', lat: 43.7102, lon: 7.262, labelDir: [-1, 1], years: '2025–26', detail: 'France · Polytech Nice-Sophia · M.Sc. Robotics, EIT Digital year 1' },
  { name: 'Stockholm', lat: 59.3293, lon: 18.0686, labelDir: [1, -1], years: '2026–', detail: 'Sweden · KTH · M.Sc. Autonomous Systems · co-founding', now: true },
];
