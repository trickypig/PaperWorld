import { $ } from './dom.js'

const notice = $('#toast')
let timer
export function toast(text) {
  notice.textContent = text
  notice.style.opacity = 1
  clearTimeout(timer)
  timer = setTimeout(() => (notice.style.opacity = 0), 2850)
}
