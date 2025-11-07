import { SSD1306Display } from './ssd1306'


export function runDemoPrimitives(d: SSD1306Display) {
    d.clearDisplay()
    d.drawRect(0, 0, d.width, d.height, 1)
    for (let i = 0; i < 64; i += 8) { d.drawLine(0, i, 127, 63 - i, 1) }
    for (let r = 4; r < 28; r += 6) { d.drawCircle(96, 32, r, 1) }
    for (let i = 0; i < 6; i++) { d.drawRect(4 + i * 6, 4 + i * 4, 16, 10, 1) }
    d.display()
}

export const HEART_16: number[] = [
    0b00000000, 0b00000000,
    0b00001111, 0b11110000,
    0b00011111, 0b11111000,
    0b00111111, 0b11111100,
    0b01111111, 0b11111110,
    0b01111111, 0b11111110,
    0b01111111, 0b11111110,
    0b00111111, 0b11111100,
    0b00011111, 0b11111000,
    0b00001111, 0b11110000,
    0b00000111, 0b11100000,
    0b00000011, 0b11000000,
    0b00000001, 0b10000000,
    0b00000000, 0b00000000,
    0b00000000, 0b00000000,
    0b00000000, 0b00000000
]

export function runDemoBitmap(d: SSD1306Display) {
    d.clearDisplay()
    for (let y = 0; y < 64; y += 8) {
        for (let x = 0; x < 128; x += 8) {
            if (((x + y) / 8) % 2 === 0) d.fillRect(x, y, 8, 8, 1)
        }
    }
    d.drawBitmap(56, 24, new Uint8Array(HEART_16), 16, 16, 0)
    const txt = 'HELLO'
    let cx = 8
    for (const ch of txt) {
        d.fillRect(cx, 8, 5, 8, 0); 
        d.drawRect(cx, 8, 5, 8, 1)
        cx += 7
    }
    d.display()
}