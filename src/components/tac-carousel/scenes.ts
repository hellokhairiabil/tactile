// Six drawings for the demos: one sidewalk from sunrise to a rainy night. It lies at the same height everywhere,
// so it runs on from one picture to the next, and the sun and the shadows tell the time.

const svg = (...shapes: string[]) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" fill="none" stroke-linecap="round" stroke-linejoin="round">${shapes.join('')}</svg>`;
const fill = (color: string, d: string) => `<path fill="${color}" d="${d}"/>`;
const line = (color: string, width: number, d: string) => `<path stroke="${color}" stroke-width="${width}" d="${d}"/>`;
const dashes = (color: string, width: number, pattern: string, d: string) =>
  `<path stroke="${color}" stroke-width="${width}" stroke-linecap="butt" stroke-dasharray="${pattern}" d="${d}"/>`;
const disc = (color: string, x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const shade = (color: string, d: string) => `<path fill="${color}" opacity=".3" d="${d}"/>`;

interface Ground {
  paving: string;
  strip: string;
  bar: string;
  dark: string;
  light: string;
  road: string;
}

/** Paving with a strip of guiding blocks, a painted curb and the road. */
const sidewalk = ({ paving, strip, bar, dark, light, road }: Ground) =>
  fill(paving, 'M0 160h320v36H0z') +
  fill(strip, 'M0 171h320v13H0z') +
  dashes(bar, 2, '15 5', 'M2 174h318M2 177.5h318M2 181h318') +
  fill(light, 'M0 196h320v10H0z') +
  dashes(dark, 10, '40', 'M0 201h320') +
  fill(road, 'M0 206h320v34H0z');

/** Guiding blocks with dots instead of bars: watch out here. */
const dots = ({ strip, bar }: Ground, x: number) =>
  fill(strip, `M${x} 171h40v13h-40z`) + `<path stroke="${bar}" stroke-width="3" stroke-dasharray="0 5" d="M${x + 3} 174h36M${x + 3} 177.5h36M${x + 3} 181h36"/>`;

const head = (x: number, y: number, hair: string, facing = 1) => disc(hair, x - facing, y - 1, 7) + disc('#a9654c', x + 1.5 * facing, y + 0.5, 5);

const standing = (x: number, y: number, top: string, legs: string, hair: string, facing = 1) =>
  line(legs, 6, `M${x - 3} ${y - 3}l-1-22M${x + 5} ${y - 3}l-3-22`) + fill(top, `M${x - 8} ${y - 22}v-17q0-9 8-9t8 9v17z`) + head(x, y - 54, hair, facing);

const cat = (x: number, y: number, pose: string) => `<g transform="translate(${x} ${y})" fill="#e9793a" stroke="#e9793a">${pose}</g>`;
const SITTING =
  '<path stroke-width="3" fill="none" d="M-6-1.500q-9 0-7-9"/><path stroke="none" d="M8 0q1-7-1-14H1q-9 1-8 14zM-1.5-17a5.5 5.2 0 0 0 11 0l-.5-7-3.5 2.500h-3L-1-24z"/>';
const WALKING =
  '<path stroke-width="3" fill="none" d="M-11-11q-7-2-5-11M-8-2v-7M-3-2v-7M5-2v-7M9-2v-7"/><path stroke="none" d="M12-6v-4q0-4-3-4H-8q-4 0-4 4v4zM7-15a5.5 5.2 0 0 0 11 0l-.5-7-3.5 2.500h-3L7.5-22z"/>';
const SLEEPING = '<path stroke="none" d="M13 0q-1-10-9-10h-6q-12 0-12 10zM2-5a5.5 5.2 0 0 0 11 0l-.5-7L9-9.500H6L2.5-12z"/>';

const dawn: Ground = { paving: '#dea69f', strip: '#f6c9b4', bar: '#d08a8c', dark: '#3a2c55', light: '#fbdfcb', road: '#7c5b84' };
const busStop = svg(
  fill('#f6c9b4', 'M0 0h320v160H0z') + fill('#dfaab6', 'M0 0h320v46H0z'),
  line('#fbdfcb', 9, 'M20 46h84M70 60h96M196 34h70M236 48h84'),
  disc('#ee6a4c', 70, 122, 32),
  fill('#cf96aa', 'M0 160v-30h18v-18h22v40h16v-14h24v18h18V88h24v50h22v-24h28v22h18V96h22v36h18v-20h26v26h14V84h24v42h26v34z'),
  sidewalk(dawn) + dots(dawn, 240),
  shade(dawn.dark, 'M96 164h150l74 27v49h-20zM284 170l36 13v5l-40-17z'),
  fill('#fbdfcb', 'M106 88h130v52H106z') + fill('#f3b19a', 'M106 88h34l-34 40z'),
  line(dawn.dark, 5, 'M106 74v94M236 74v94M118 152h70M126 154v14M180 154v14') + line(dawn.dark, 2.5, 'M106 88h130M106 140h130M149 88v52M193 88v52'),
  fill(dawn.dark, 'M78 70q92-26 186 0v9H78z') + fill('#ee6a4c', 'M78 70q92-26 186 0v3q-94-24-186 0z'),
  cat(166, 150, SLEEPING),
  line('#2a1f40', 6.5, 'M137 148h12v20') + fill('#2c7a7b', 'M128 151v-19q0-9 8-9t8 9v19z') + head(136, 116, '#2c7a7b'),
  standing(212, 176, '#fbdfcb', '#2a1f40', '#2a1f40') + fill('#ee6a4c', 'M199 135q0-6 6-6v20h-6z'),
  line(dawn.dark, 3.5, 'M282 92v78') + disc('#ee6a4c', 282, 84, 12) + fill('#fbdfcb', 'M276 78h12v9h-12z'),
);

const morning: Ground = { paving: '#e8bc9b', strip: '#fbe0c4', bar: '#d79f80', dark: '#24394a', light: '#fff5e6', road: '#6d8e97' };
const wheel = (x: number) => `<circle cx="${x}" cy="162" r="12.5" stroke="#24394a" stroke-width="5"/>` + disc('#24394a', x, 162, 3);
const foodCart = svg(
  fill('#fbe0c4', 'M0 0h320v160H0z') + line('#fff5e6', 9, 'M-6 40h50M22 54h40M262 30h70M280 44h44') + disc('#f59c78', 52, 78, 28),
  fill('#efc3a2', 'M0 160v-44h22v-20h26v44h20v-26h26v20h140v-34h22v26h16V92h26v32h22v36z'),
  sidewalk(morning) + shade(morning.dark, 'M92 172h180l50 34H140z'),
  line(morning.dark, 4, 'M92 60v112M228 60v112'),
  fill('#24394a', 'M175 118v-9q0-9 9-9t9 9v9z') + head(184, 92, '#24394a', -1) + fill('#d9493a', 'M175 90a9 8 0 0 1 17 0zM167 88h10v2.500h-10z'),
  fill('#cfe5dc', 'M104 88h56v30h-56z') + line(morning.dark, 2, 'M104 88h56v30h-56zM104 103h56'),
  line('#d9493a', 8, 'M114 98h0M138 98h0') + line('#f59c78', 8, 'M126 98h0M150 98h0') + line('#fff5e6', 9, 'M117 113h0M132 113h0M147 113h0'),
  fill(morning.dark, 'M202 104h22v14h-22z'),
  fill('#1e6e73', 'M98 118h126v36H98z') + fill('#58b0a6', 'M106 126h50v20h-50zM164 126h52v20h-52z') + fill(morning.dark, 'M90 114h142v6H90z'),
  wheel(124) + wheel(200),
  line('#fff5e6', 24, 'M112 34v36M160 34v36M208 34v36') + line('#d9493a', 24, 'M88 34v36M136 34v36M184 34v36M232 34v36') + fill('#a9322b', 'M76 22h168v11H76z'),
  line('#fff5e6', 4, 'M208 98q-5-7 0-13t0-13M218 98q-5-7 0-13t0-13'),
  fill('#d9493a', 'M251 153h20l3 23h-5l-2-14h-12l-2 14h-5z') + line(morning.dark, 6.5, 'M260 150h-13v23') + fill('#1e6e73', 'M253 154v-20q0-9 8-9t8 9v20z') + head(260, 118, morning.dark, -1),
  fill('#fff5e6', 'M238 135h13q-1 8-6.5 8t-6.5-8z'),
  cat(66, 178, SITTING),
);

const noon: Ground = { paving: '#ecd0ab', strip: '#f8e5c6', bar: '#d3a578', dark: '#1f4a45', light: '#fff8ea', road: '#7fa6a8' };
const BLOCK = `<defs><g id="b">${fill('#b98a62', 'M0 0h20v17H0z')}${fill(noon.strip, 'M0 0h20v13H0z')}${line(noon.bar, 2, 'M4 3h12M4 6.5h12M4 10h12')}</g></defs>`;
const looseBlock = (x: number, y: number, turn: number) => `<use href="#b" transform="translate(${x} ${y}) rotate(${turn})"/>`;
const treeRoots = svg(
  fill('#bfe3de', 'M0 0h320v160H0z') + disc('#fff8ea', 246, 36, 28) + line('#e6f4ee', 10, 'M-4 60h52M12 74h46M276 80h50M262 94h50'),
  fill('#9fd0cb', 'M0 160v-40h26v-16h20v34h22v-20h24v42zM226 160v-32h22v-22h26v30h18v-14h28v38z'),
  sidewalk(noon) + shade(noon.dark, 'M48 186q0-20 112-20t112 20-112 20-112-20z') + line(noon.light, 3, 'M84 194h9M226 192h12M250 187h6M190 199h8'),
  fill('#a87754', 'M66 186q40-26 94-28t94 28z'),
  BLOCK + looseBlock(66, 172, -8) + looseBlock(86, 167, -20) + looseBlock(106, 156, -30) + looseBlock(196, 146, 28) + looseBlock(216, 155, 20) + looseBlock(236, 164, 9),
  fill('#7c4a3a', 'M140 84h36q-2 44 8 62 10 16 46 26l-4 8q-34-4-50-16-2 12 6 24h-16q-8-10-8-22-10 18-54 26l-4-8q34-10 42-28t-2-72z'),
  fill('#5d342d', 'M162 84h14q-2 44 8 62 10 16 46 26l-4 8q-34-4-50-16-14-20-14-80z'),
  fill('#1f5c4b', 'M54 78q-10-26 16-38 4-30 40-30 14-18 44-12 30-10 48 12 30 0 34 28 26 14 12 42-10 22-36 18-16 16-42 6-20 12-40 0-24 12-42-4-28 4-34-22z'),
  fill('#2f8060', 'M54 74q-8-24 18-34 4-28 38-28 14-16 42-10 28-8 44 12 20 2 26 18-26-4-34 14-22-8-36 10-24-10-38 10-20-6-30 12-20 8-30-4z'),
  fill('#46a377', 'M82 40q6-20 30-18 12-14 34-8-20 6-22 20-18-6-26 8-10-4-16-2zM164 22q14-10 30 2-14 0-16 10-6-8-14-12z'),
  cat(110, 160, SLEEPING),
  shade(noon.dark, 'M246 224q0-4 14-4t14 4-14 4-14-4z') + standing(260, 226, '#d9493a', noon.dark, '#d9493a', -1),
);

const afternoon: Ground = { paving: '#edd0a9', strip: '#fbe8cb', bar: '#dcae82', dark: '#22384f', light: '#fff3dc', road: '#6c92a3' };
const crossing = (x: number, top: string, hair: string) => fill(top, `M${x - 8} 86V69q0-9 8-9t8 9v17z`) + head(x, 53, hair);
const footbridge = svg(
  fill('#8fcbd6', 'M0 0h320v160H0z') + disc('#fff3dc', 252, 54, 27) + line('#cfe9ea', 10, 'M204 86h70M236 100h90M10 20h60M-4 6h50'),
  fill('#73b3c2', 'M0 160v-24h20v-20h24v32h20v-22h22v34h110v-46h24v24h18v-30h26v40h20v-20h24v32z'),
  sidewalk(afternoon) + dots(afternoon, 280),
  shade(afternoon.dark, 'M0 168h150l-72 72H0zM292 174l-66 66h-70l66-66z'),
  fill('#b9452f', 'M128 100h40l-8 16h-4v54h-16v-54h-4zM8 100h30l-6 16h-2v54H16v-54h-2z'),
  crossing(44, '#fff3dc', '#fff3dc') + crossing(86, '#1e6e73', '#2b2440') + crossing(128, '#22384f', '#2b2440'),
  dashes('#b9452f', 22, '3 7', 'M4 75h196') + fill('#e5633f', 'M0 62h204v5H0zM0 84h204v16H0z') + fill(afternoon.dark, 'M0 24h212v6H0z') + line(afternoon.dark, 3, 'M20 30v32M108 30v32M200 30v32'),
  fill('#b9452f', 'M196 100l88 78h-16l-82-74z') + fill('#e5633f', 'M196 84h8v8h8v8h8v8h8v8h8v8h8v8h8v8h8v8h8v8h8v8h8v8h8v6h-12L188 100z'),
  line('#e5633f', 4, 'M202 64l86 84v28') + line('#b9452f', 2.5, 'M220 82v20M238 99v20M256 117v20M272 132v24'),
  cat(164, 63, WALKING),
);

const dusk: Ground = { paving: '#b5607a', strip: '#e08a7f', bar: '#9c4a6b', dark: '#2e1b46', light: '#f9a67c', road: '#5a3163' };
const overpass = svg(
  fill('#f9a67c', 'M0 0h320v160H0z') + fill('#ef7a61', 'M0 0h320v92H0z') + fill('#c94f68', 'M0 0h320v50H0z') + fill('#8d3f6d', 'M0 0h320v22H0z'),
  line('#f9a67c', 6, 'M30 36h70M250 30h80M264 42h40') + disc('#ffe9cf', 208, 130, 36),
  fill('#b04a6a', 'M0 160v-26h22v-16h20v30h20v-18h26v12h84v-14h16v22h26v-10h18v16h26v-32h5v-12h3v-10l2-8 2 8v10h3v12h5v20h18v-14h20v32z'),
  sidewalk(dusk),
  shade(dusk.dark, 'M76 166h36l-60 74H0v-14zM176 176h12l-60 44h-14zM212 176h12l-60 44h-14z'),
  fill(dusk.dark, 'M44 108h80l-18 18h-6v44H76v-44h-8zM284 108h36v62h-24v-44h-4z'),
  fill('#432a5f', 'M0 48h218q26 2 36 34v10H0z') + fill('#ef7a61', 'M0 80h253v5H0z') + dashes('#ffe0b8', 16, '20 5 20 5 12 8', 'M4 64h196'),
  fill('#ffe0b8', 'M214 56h6q16 4 22 18h-28zM246 85h8v5h-8z') + fill(dusk.dark, 'M0 92h320v18H0z') + line('#ef7a61', 2, 'M0 92h320'),
  standing(186, 178, '#ef7a61', dusk.dark, dusk.dark) + standing(222, 178, '#432a5f', dusk.dark, '#432a5f') + fill('#ffe0b8', 'M208 141h10v13h-10z'),
  cat(154, 180, WALKING),
);

const night: Ground = { paving: '#2c4b65', strip: '#41677f', bar: '#27435b', dark: '#0d1a2c', light: '#86a1b3', road: '#1a3149' };
const rain = svg(
  fill('#16283f', 'M0 0h320v160H0z') + line('#1f3853', 14, 'M10 26h90M60 42h110M196 20h90M240 36h70'),
  fill('#21405a', 'M0 160V92h24V72h28v50h20V98h26v26h24V80h30v34h24V96h24v64z') + fill('#f0b38a', 'M30 82h5v5h-5zM40 94h5v5h-5zM80 108h5v5h-5zM130 90h5v5h-5zM8 104h5v5H8z'),
  sidewalk(night) + '<path fill="#ffe8cc" opacity=".14" d="M66 44h20l52 126H14z"/>',
  fill(night.dark, 'M206 92h100v76H206z') + fill('#f6b98c', 'M214 100h84v38h-84z') + line(night.dark, 3, 'M214 118h84') + line('#c65a43', 7, 'M222 113v-3M236 113v-6M264 113v-3M278 113v-6M292 113v-3'),
  fill(night.dark, 'M242 140v-12q0-8 8-8t8 8v12z') + head(250, 112, night.dark, -1),
  fill('#2f6f80', 'M214 144h84v20h-84zM198 78h112l8 16H190z'),
  line('#b98a7a', 2.5, 'M218 172h76M228 177h60M214 182h84M234 187h44M222 192h66M232 210h50M220 216h72M238 222h34M226 228h58M236 234h38'),
  line('#8fa0a8', 2.5, 'M62 173h28M56 179h40M66 185h20M60 191h32M66 210h20M58 217h34M68 224h16M62 231h28'),
  line(night.dark, 5, 'M50 168V54q0-14 14-14h6') + fill('#ffe8cc', 'M62 38h28v7H62z'),
  line('#c9584a', 2.5, 'M118 211h56M126 217h42M112 223h68M130 229h34M120 235h52') + line(night.dark, 2.5, 'M132 186h14M134 191h10'),
  standing(138, 178, '#41677f', night.dark, night.dark) + line(night.dark, 3, 'M146 150V96'),
  fill('#ee6148', 'M96 106a50 42 0 0 1 100 0q-8-8-17 0-8-8-17 0-8-8-16 0-9-8-17 0-8-8-16 0-9-8-17 0z') + fill('#b93f3a', 'M146 64a50 42 0 0 1 50 42q-8-8-17 0-8-8-17 0-2-32-16-42z'),
  cat(172, 180, SITTING),
  '<g opacity=".55">' + line('#a9c4d4', 1.5, 'M30 60l-6 18M112 18l-6 18M94 122l-6 18M216 40l-6 18M280 54l-6 18M20 130l-6 18M172 30l-6 18M250 12l-6 18M36 206l-6 18M112 196l-6 18M206 196l-6 18M310 186l-6 18M92 70l-6 18') + '</g>',
);

export interface Scene {
  file: string;
  time: string;
  caption: string;
  alt: string;
  svg: string;
}

export const scenes: Scene[] = [
  {
    file: 'halte.svg',
    time: '05.40',
    caption: 'Menunggu bus pertama',
    alt: 'Matahari terbit di balik halte. Dua orang menunggu bus, seekor kucing oren tidur di bangku.',
    svg: busStop,
  },
  {
    file: 'gerobak.svg',
    time: '07.15',
    caption: 'Sarapan di pinggir jalan',
    alt: 'Gerobak sarapan dengan atap bergaris merah. Seorang pembeli makan di bangku plastik, kucing oren duduk menunggu.',
    svg: foodCart,
  },
  {
    file: 'pohon.svg',
    time: '12.00',
    caption: 'Akar pohon menang lawan trotoar',
    alt: 'Akar pohon besar mengangkat ubin trotoar. Pejalan kaki terpaksa lewat jalan raya, kucing oren tidur di atas akar.',
    svg: treeRoots,
  },
  {
    file: 'jembatan.svg',
    time: '15.30',
    caption: 'Naik dulu, baru menyeberang',
    alt: 'Tiga orang di jembatan penyeberangan pada sore yang cerah. Kucing oren berjalan di atas pagarnya.',
    svg: footbridge,
  },
  {
    file: 'kereta.svg',
    time: '17.50',
    caption: 'Pulang bareng kereta sore',
    alt: 'Kereta melintas di jalur layang saat matahari terbenam. Dua orang berjalan pulang, kucing oren mengikuti dari belakang.',
    svg: overpass,
  },
  {
    file: 'hujan.svg',
    time: '21.00',
    caption: 'Satu payung berdua',
    alt: 'Malam hujan di depan warung yang masih buka. Seseorang berbagi payung dengan kucing oren.',
    svg: rain,
  },
];

/**
 * Puts the drawings in place of the file names in a demo. The code sample keeps the short names, and because this runs
 * before the browser gets to load anything, nothing is requested.
 */
export function drawScenes(stage: ParentNode): void {
  for (const { file, svg: drawing } of scenes) {
    stage.querySelectorAll<HTMLImageElement>(`img[src="${file}"]`).forEach(img => (img.src = `data:image/svg+xml,${encodeURIComponent(drawing)}`));
  }
}
