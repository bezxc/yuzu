const find = (selector) => document.querySelector(selector)
const buttons = document.querySelectorAll('[data-pose]')
const title = find('.welcome')
const stack = find('[data-chat-composer-stack]')
const line = find('.chat-markdown')
const editor = find('.composer-tiptap')
function show(pose, reset = true) {
  buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.pose === pose)))
  if (pose === 'bath') stack.prepend(title)
  else title.remove()
  stack.toggleAttribute('data-greeting', pose === 'happy')
  find('article').hidden = pose === 'bath'
  line.toggleAttribute('data-streaming', pose === 'busy')
  line.firstElementChild.textContent =
    pose === 'busy' ? 'Checking the animations…' : 'Ready to go. What should we change next?'
  if (reset) editor.innerHTML = pose === 'awake' ? '<p>Give Yuzu a new gesture.</p>' : '<p><br></p>'
  document.dispatchEvent(new CustomEvent('yuzu:pose', { detail: pose }))
}
buttons.forEach((button) => (button.onclick = () => show(button.dataset.pose)))
editor.oninput = () => show(editor.textContent.length ? 'awake' : 'idle', false)
find('form').onsubmit = (event) => event.preventDefault()
show('bath')
