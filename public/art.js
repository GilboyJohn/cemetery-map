import { gardens } from './model.js'

// Illustrated survey plan. Box numbers increase outwards from the central walk.
const woodland = [
  ['#2c6552', '#438464', '#70a576', '#a6c881'],
  ['#4b7848', '#7b9f53', '#a8bf66', '#d2dc83'],
  ['#315e4b', '#4b795c', '#74996a', '#9abd81'],
  ['#276658', '#408775', '#60a287', '#93c39b'],
  ['#926244', '#cc8951', '#e7ac61', '#f3cc80'],
]
function scenery() {
  let seed = 38
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const tree = (x, y, r, color) => {
    const [a, b, c, d] = woodland[color]
    return `<g transform="translate(${Math.round(x)} ${Math.round(y)}) scale(${(r / 20).toFixed(2)})">
      <ellipse rx="23" ry="19" cx="7" cy="10" fill="#264d3c" opacity=".16"/>
      <path d="M-3 20v-13h6v13z" fill="#73563a"/>
      <path d="M-10 14Q-26 11-18-4Q-19-15-7-17Q3-28 13-15Q22-12 19-4Q27 9 13 13Q8 21-10 14" fill="${a}"/>
      <path d="M-12 10Q-24 1-16-7Q-13-18-4-18Q7-24 14-10Q21 1 8 5Q-1 17-12 10" fill="${b}"/>
      <path d="M-18-5Q-14-20-6-17Q5-25 10-11Q13-6 2-6Q2 1-6-1Q-12 5-18-5" fill="${c}"/>
      <path d="M-14-8q1-8 9-8q8-7 11 1q-3 7-9 3q-5 7-11 4" fill="${d}"/></g>`
  }
  let trees = ''
  const line = (x, y, n, dx, dy, size) => {
    for (let i = 0; i < n; i++) {
      trees += tree(
        x + i * dx + random() * 14 - 7,
        y + i * dy + random() * 12 - 6,
        size * (0.64 + random() * 0.63),
        random() < 0.07 ? 4 : Math.floor(random() * 4),
      )
    }
  }
  for (const x of [0, 417]) {
    line(x, 4, 14, 22, 0, 22)
    line(x, 32, 13, 23, 0, 19)
    line(x, 557, 14, 22, 0, 20)
    line(x, 584, 14, 23, 0, 23)
  }
  for (const x of [5, 712]) {
    line(x, 38, 22, 0, 24, 21)
    line(x === 5 ? 40 : 681, 59, 10, 0, 19, 17)
    line(x === 5 ? 40 : 681, 344, 10, 0, 19, 17)
  }
  for (const y of [75, 309, 529]) {
    for (const x of [101, 588]) line(x, y, 3, 16, 0, 10)
  }
  for (const x of [84, 637])
    for (const y of [135, 368]) line(x, y, 6, 0, 22, 11)
  for (const x of [320, 400])
    for (const y of [82, 261, 339, 512]) trees += tree(x, y, 13, 2)
  for (const x of [150, 488]) {
    for (const y of [286, 312]) {
      trees += `<g transform="translate(${x} ${y})"><rect width="54" height="8" rx="4" fill="#559065"/>`
      for (let j = 0; j < 18; j++)
        trees += `<circle cx="${2 + Math.floor(random() * 50)}" cy="${Math.floor(random() * 8)}" r="2" fill="${j % 2 ? '#fff3c6' : '#f4b982'}"/>`
      trees += '</g>'
    }
  }
  return trees
}
const grove = scenery()
const monument = `<g id="stone">
  <rect x="-10" y="-8" width="24" height="21" rx="4" fill="#789867" opacity=".48"/>
  <rect x="-12" y="-9" width="24" height="19" rx="3" fill="#cabf9f"/>
  <rect x="-12" y="-12" width="24" height="19" rx="3" fill="#fff9e8" stroke="#a9b58d"/>
  <path d="M-8-7h16M-6-4h12" stroke-width="1.6" stroke="#dcd6bc" stroke-linecap="round"/>
</g>`
const bench = `<g id="bench"><path d="M0 0h30v10H0z" fill="#ac6842"/><path d="M0 2h30M0 6h30" stroke="#ebba80" stroke-width="2"/><path d="M3-1v13M27-1v13" stroke="#644832" stroke-width="2"/></g>`
export function plan(record, gate, selected = '') {
  let beds = '',
    target = ''
  gardens.forEach((garden, g) => {
    const left = g % 2 ? 418 : 108,
      top = g < 2 ? 87 : 325
    const active = record?.garden === garden || selected === garden
    beds += `<rect x="${left - 11}" y="${top}" width="216" height="188" rx="25" fill="${active ? '#dce8ad' : '#bfda9c'}" stroke="${active ? '#317453' : '#a9c988'}" stroke-width="${active ? 4 : 1}"/>`
    for (let r = 1; r <= 4; r++) {
      const y = top + 65 + (r - 1) * 34
      beds += `<path d="M${left - 5} ${y + 16}h204" stroke="#e7efd4" stroke-width="5" stroke-linecap="round"/>`
      for (let b = 1; b <= 6; b++) {
        const x = left + 12 + (g % 2 ? b - 1 : 6 - b) * 34
        beds += `<use href="#stone" x="${x}" y="${y}"/>`
        if (record?.garden === garden && record.row === r && record.box === b) {
          const start = gate === 'South' ? 551 : 49
          const passesFountain = (gate === 'South') === y < 300
          const bend =
            y < 300
              ? 'V346Q360 340 354 340A41 41 0 0 1 354 258Q360 258 360 249'
              : 'V249Q360 258 354 258A41 41 0 0 0 354 340Q360 340 360 346'
          const route =
            'M360 ' +
            start +
            (passesFountain ? bend : '') +
            ' V' +
            (y + 16) +
            ' H' +
            x +
            ' V' +
            y
          target = `<path d="${route}" stroke="#fff" stroke-width="10" fill="none" stroke-linejoin="round"/>
           <path class="trail" d="${route}" pathLength="750" stroke="#164b86" stroke-width="6" fill="none" stroke-linejoin="round"/>
           <circle cx="360" cy="${start}" r="8" fill="#164b86" stroke="#fff" stroke-width="3"/>
           <g transform="translate(${x} ${y})">
           <rect x="-13" y="-12" width="26" height="22" rx="4" fill="#164b86" stroke="#fff" stroke-width="3"/>
           <g class="pin"><path d="M0 -3Q-22-25-22-35a22 22 0 1 1 44 0Q22-25 0-3" fill="#164b86" stroke="white" stroke-width="3"/>
           <text y="-27" font-size="23" fill="white">${b}</text></g></g>`
        }
      }
    }
  })
  const description = record
    ? `Route from the ${gate} gate to ${record.garden}, row ${record.row}, box ${record.box}.`
    : 'Four gardens along the north–south walk. Choose a garden to filter records.'
  return `<svg viewBox="0 0 720 600" role="img" aria-label="${description}" text-anchor="middle" font-weight="800" fill="#244635">
 <defs>${monument}${bench}<pattern id="lawn" patternUnits="userSpaceOnUse" width="93" height="61"><path d="M15 14l4 3 1-5M73 50l4 2 2-6M10 37l3 3 1-5M62 9l2 3 2-6" fill="none" stroke="#63965c" stroke-width="1.5" opacity=".24"/></pattern></defs>
 <rect width="720" height="600" fill="#d6e6b9"/><rect width="720" height="600" fill="url(#lawn)"/>
 <path d="M-22 123Q41 184 18 260T53 418L38 600H-22Z" fill="#9acdc4"/>
 <path d="M70 131Q70 63 140 63H580Q650 63 650 131V465Q650 537 580 537H140Q70 537 70 465Z M-6 299H726 M360 0V600" stroke="#cbbf9f" stroke-width="23" fill="none"/>
 <path d="M70 131Q70 63 140 63H580Q650 63 650 131V465Q650 537 580 537H140Q70 537 70 465Z M-6 299H726 M360 0V600" stroke="#fff3d8" stroke-width="20" fill="none"/>
 <path d="M360 0V600" stroke="#fff3d8" stroke-width="38"/>
 <circle cx="360" cy="299" r="54" fill="#fff3d8" />
 <circle cx="360" cy="299" r="33" fill="#c5b592"/><circle cx="360" cy="296" r="32" fill="#fdfbf1"/><circle cx="360" cy="296" r="26" fill="#6eb2ba"/><circle cx="360" cy="298" r="22" fill="#92d1cf"/><circle cx="360" cy="296" r="11" fill="#f8f9ec"/><circle cx="360" cy="294" r="6" fill="#62a0af"/>
 ${beds}${grove}
 <use href="#bench" x="280" y="284"/><use href="#bench" x="410" y="305"/><use href="#bench" x="248" y="534"/><use href="#bench" x="430" y="59"/>
 <g font-size="18"><rect x="297" y="10" width="126" height="30" fill="#fffdf2" rx="15"/><text x="360" y="31">North gate</text>
 <rect x="297" y="560" width="126" height="30" fill="#fffdf2" rx="15"/><text x="360" y="581">South gate</text></g>
 ${target}</svg>`
}
