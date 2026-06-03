export const avatars = [
  '\uD83E\uDD8A',
  '\uD83D\uDC3C',
  '\uD83D\uDC38',
  '\uD83D\uDC39',
  '\uD83D\uDC37',
  '\uD83D\uDC28',
  '\uD83E\uDD81',
  '\uD83D\uDC35',
  '\uD83D\uDC19',
  '\uD83E\uDD84',
  '\uD83E\uDD96',
  '\uD83D\uDC31'
];
export const categories = ['Fruits', 'Countries', 'Foods', 'Animals'];
export const randomNames = [
  'CyberPanda',
  'NeonFox',
  'SpaceCorgi',
  'VoidGoat',
  'PixelCat',
  'GigaSloth',
  'RetroOcto',
  'GlitchFerret',
  'QuantumKoala',
  'SpookyBat',
  'AstroAxolotl',
  'BinaryBeaver',
  'CosmicDino',
  'RadRaccoon',
  'LaserLlama',
  'SonicHedgehog'
];
export const playerColors = ['#ec4899', '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4', '#14b8a6', '#a855f7', '#f43f5e'];

export function getRandomName() {
  return randomNames[Math.floor(Math.random() * randomNames.length)];
}
