import { readFileSync, statSync } from 'node:fs'
import { seed, project } from '../public/model.js'
import { route } from '../layout.js'

const [, , file, gate, plot, mode = 'step-free'] = process.argv
if (!file || !gate || !plot || !['step-free', 'walking'].includes(mode))
  throw Error('Use check-route.js file.json gate-id plot-id [step-free|walking]')
const stat = statSync(file)
if (!stat.isFile() || stat.size > 512 * 1024) throw Error('Use a layout up to 512 KiB.')
const layout = JSON.parse(readFileSync(file, 'utf8'))
const publicPlots = project(seed(), { staff: false }).plots
const result = route(layout, publicPlots, { gate, plot, stepFree: mode === 'step-free' })
console.log('Unverified sample route. On-site comparison required.')
console.log(result.gate + ' to ' + result.plot + ' · ' + result.metres + ' m')
console.log(result.segments.join(' → '))
