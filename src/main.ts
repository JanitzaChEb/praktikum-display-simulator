import { SSD1306Display } from './ssd1306'
import { runDemoBitmap, runDemoPrimitives } from './demo'


const canvas = document.getElementById('oled') as HTMLCanvasElement
const d = new SSD1306Display(canvas)
    ; (window as any).d = d 

const scale = document.getElementById('scale') as HTMLInputElement
const invert = document.getElementById('invert') as HTMLInputElement
const showgrid = document.getElementById('showgrid') as HTMLInputElement
const clearBtn = document.getElementById('clear') as HTMLButtonElement
const demo1 = document.getElementById('demo1') as HTMLButtonElement
const demo2 = document.getElementById('demo2') as HTMLButtonElement
const repl = document.getElementById('repl') as HTMLTextAreaElement
const run = document.getElementById('run') as HTMLButtonElement
const reset = document.getElementById('reset') as HTMLButtonElement


scale.addEventListener('input', () => d.setScale(parseInt(scale.value, 10)))
invert.addEventListener('change', () => d.invertDisplay(invert.checked))
showgrid.addEventListener('change', () => d.setShowGrid(showgrid.checked))
clearBtn.addEventListener('click', () => { d.clearDisplay(); d.display() })
demo1.addEventListener('click', () => runDemoPrimitives(d))
demo2.addEventListener('click', () => runDemoBitmap(d))


run.addEventListener('click', () => { try { new Function(repl.value)() } catch (e) { alert(e) } })
reset.addEventListener('click', () => { repl.value = '' })

scale.dispatchEvent(new Event('input'))