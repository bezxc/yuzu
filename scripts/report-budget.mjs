import { themes } from './artifacts.mjs'
import { measureBudget, breakdown } from './budget.mjs'

const { count, largest } = measureBudget()
const { config, ...maximum } = largest
const rows = [...themes.values()].map(({ name, css }) => [name, breakdown(css)])
console.table(Object.fromEntries([...rows, ['Largest export', maximum]]))
console.log('Largest of ' + count + ' configurations:', config)
if (maximum.free < 0) process.exitCode = 1
