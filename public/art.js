import { gardens } from './model.js'
export function plan(record, gate) {
  let out = '',
    target = ''
  const tree = (x, y, r) =>
    `<g transform="translate(${x} ${y})"><circle cx="4" cy="5" r="${r}" fill="#89aa7d"/><circle r="${r}" fill="#588768"/><circle cx="-2" cy="-3" r="${r * 0.8}" fill="#84b184"/><circle cx="-3" cy="-5" r="${r * 0.48}" fill="#a1c889"/></g>`
  for (let i = 0; i < 23; i++)
    for (let j of [0, 1]) {
      out += tree(18 + j * 564 + Math.sin(i * 7) * 5, 15 + i * 24, 9 + (i % 6))
      if (i < 9 || i > 13) out += tree(20 + i * 25, 18 + j * 510, 10 + (i % 7))
    }
  gardens.forEach((garden, g) => {
    const left = g % 2 ? 340 : 52,
      top = g < 2 ? 66 : 304
    out += `<rect x="${left}" y="${top}" width="208" height="176" rx="22" fill="#b3d19d"/><text x="${left + 104}" y="${top + 31}" font-size="19">${garden}</text>`
    for (let r = 1; r <= 4; r++)
      for (let b = 1; b <= 6; b++) {
        const x = left + 24 + (g % 2 ? b - 1 : 6 - b) * 32,
          y = top + 57 + (r - 1) * 31
        const hit =
          record?.garden === garden && record.row === r && record.box === b
        out += `<rect x="${x - 11}" y="${y - 9}" width="22" height="18" rx="4" fill="${hit ? '#26543a' : '#f3f2df'}" stroke="${hit ? '#fff' : '#93ae81'}" stroke-width="2"/>`
        if (hit)
          target = `<path class="trail" d="M300 ${gate === 'South' ? 508 : 38} V${y} H${x}" stroke="#205781" stroke-width="5" stroke-linejoin="round" fill="none"/><g transform="translate(${x} ${y})"><g class="pin"><path d="M0 0Q-21 -20 -21 -33A21 21 0 0 1 21 -33Q21 -20 0 0" stroke="white" stroke-width="3" fill="#205781"/><text y="-26" font-size="20" fill="white">${b}</text></g></g>`
      }
  })
  return `<svg viewBox="0 0 600 546" role="img" aria-label="Four gardens along a north to south path. ${record ? record.garden + ' row ' + record.row + ' box ' + record.box : 'Choose a record to see directions.'}" text-anchor="middle" font-weight="760" fill="#224c38"><rect width="600" height="546" fill="#cde2b7"/><path d="M300 0V546 M0 273H600 M39 51H561V495H39Z" stroke="#f8f4db" stroke-width="23" fill="none" stroke-linejoin="round"/><circle cx="300" cy="273" r="37" fill="#f9f3d9"/><circle cx="300" cy="273" r="24" fill="#89c4c3" stroke="#fff" stroke-width="5"/><circle cx="300" cy="273" r="10" fill="#cdeae1"/>${out}<text x="300" y="27" font-size="17">North gate</text><text x="300" y="534" font-size="17">South gate</text>${target}</svg>`
}
