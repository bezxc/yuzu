export const motion = (type, values, seconds, delay = 0, keys = '') =>
  `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${seconds}s" begin="-${delay}s" repeatCount="indefinite" ${keys ? 'keyTimes="' + keys + '"' : ''}/>`
export const pulse = (values, seconds, delay = 0) =>
  `<animate attributeName="opacity" values="${values}" dur="${seconds}s" begin="-${delay}s" repeatCount="indefinite"/>`
export const svg = (vb, content) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`
export const gradient = (id, colors, radial = false) =>
  `<${radial ? 'radial' : 'linear'}Gradient id="${id}" ${radial ? '' : 'x2=".16" y2="1"'}>${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="#${c.slice(0, 6)}" ${c.length > 6 ? 'stop-opacity="' + c.slice(6) + '"' : ''}/>`).join('')}</${radial ? 'radial' : 'linear'}Gradient>`
