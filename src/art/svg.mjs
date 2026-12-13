const timing = (seconds, delay, keys) =>
  `dur="${seconds}s"${delay ? ` begin="-${delay}s"` : ''} repeatCount="indefinite"${keys ? ` keyTimes="${keys}"` : ''}`
export const motion = (type, values, seconds, delay = 0, keys = '') =>
  `<animateTransform attributeName="transform" type="${type}" values="${values}" ${timing(seconds, delay, keys)}/>`
export const pulse = (values, seconds, delay = 0, keys = '') =>
  `<animate attributeName="opacity" values="${values}" ${timing(seconds, delay, keys)}/>`
export function use(id, x = 0, y = 0, scale = 1) {
  const ref = `<use href="#${id}"`
  if (scale === 1) return ref + (x ? ` x="${x}"` : '') + (y ? ` y="${y}"` : '') + '/>'
  const [sx, sy = sx] = String(scale).split(' ')
  return ref + ` transform="matrix(${sx} 0 0 ${sy} ${x} ${y})"/>`
}
export const svg = (vb, content, align) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${align ? ` preserveAspectRatio="${align}"` : ''} stroke-linecap="round" stroke-linejoin="round">${content}</svg>`
export const gradient = (id, colors, radial = false) =>
  `<${radial ? 'radial' : 'linear'}Gradient id="${id}" ${radial ? '' : 'x2=".16" y2="1"'}>${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="#${c.slice(0, 6)}" ${c.length > 6 ? 'stop-opacity="' + c.slice(6) + '"' : ''}/>`).join('')}</${radial ? 'radial' : 'linear'}Gradient>`
