import {
  str,
  num,
  check,
  pick,
  day,
  item,
  allowed,
  requireScope,
  id,
} from './rules.js'

export const gardens = ['Acacia', 'Banaba', 'Camia', 'Dama']
export const seed = () => ({
  plots: [
    ['Lilia Santos', 1943, 2017, 0, 3, 5],
    ['Ramon de León', 1939, 2009, 1, 2, 2],
    ['Elena Reyes', 1950, 2020, 2, 4, 6],
    ['Lilia Santos', 1921, 1998, 3, 1, 3],
    ['Jaime Cruz', 1935, 2006, 0, 1, 6],
    ['Corazón Flores', 1949, 2019, 1, 3, 5],
  ].map(([name, birth, death, g, row, box], i) => ({
    id: 'p' + i,
    name,
    birth,
    death,
    garden: gardens[g],
    row,
    box,
    visible: true,
  })),
  log: [],
})
export const project = (s, u) => ({
  revision: s.revision,
  staff: allowed(u, 'gardens'),
  plots: s.plots.filter((x) => x.visible || allowed(u, 'gardens')),
  log: allowed(u, 'gardens') ? s.log : [],
})
export function apply(s, t, d, u) {
  requireScope(u, 'gardens')
  const p = d.id ? item(s.plots, d.id) : { id: id(), visible: true }
  if (t === 'visibility') p.visible = !p.visible
  else {
    check(t === 'record')
    const now = new Date().getFullYear(),
      birth = num(d.birth, 1000, now)
    const info = {
      name: str(d.name),
      birth,
      death: num(d.death, birth, now),
      garden: pick(d.garden, gardens),
      row: num(d.row, 1, 4),
      box: num(d.box, 1, 6),
    }
    check(
      !s.plots.some(
        (x) =>
          x.id !== p.id &&
          x.garden === info.garden &&
          x.row === info.row &&
          x.box === info.box,
      ),
      'That box is already assigned.',
    )
    Object.assign(p, info)
    if (!d.id) s.plots.unshift(p)
  }
  s.log.unshift({ plot: p.id, action: t, at: new Date().toISOString() })
}
