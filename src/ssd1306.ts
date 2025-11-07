export type Color = 0 | 1


export interface SSD1306Options {
    width?: number
    height?: number
    rotation?: 0 | 1 | 2 | 3
    showGrid?: boolean
}


export class SSD1306Display {
    readonly width: number
    readonly height: number
    private rotation: 0 | 1 | 2 | 3
    private inverted = false
    private buffer: Uint8Array
    private canvas: HTMLCanvasElement
    private ctx: CanvasRenderingContext2D
    private scale = 6
    private showGrid = false


    constructor(canvas: HTMLCanvasElement, opts: SSD1306Options = {}) {
        this.width = opts.width ?? 128
        this.height = opts.height ?? 64
        this.rotation = opts.rotation ?? 0
        this.canvas = canvas
        const ctx = canvas.getContext('2d', { alpha: false })
        if (!ctx) throw new Error('2D context not available')
        this.ctx = ctx
        this.buffer = new Uint8Array(this.width * this.height)
        this.setScale(this.scale)
        this.clearDisplay()
        this.display()
        this.showGrid = !!opts.showGrid
    }


    setScale(n: number) {
        this.scale = Math.max(1, Math.floor(n))
        this.canvas.style.width = `${this.width * this.scale}px`
        this.canvas.style.height = `${this.height * this.scale}px`
        this.display()
    }

    setRotation(r: 0 | 1 | 2 | 3) { this.rotation = r }
    invertDisplay(i: boolean) { this.inverted = i; this.display() }
    setShowGrid(v: boolean) { this.showGrid = v; this.display() }


    clearDisplay() { this.buffer.fill(0) }


    private mapXY(x: number, y: number): [number, number] {
        switch (this.rotation) {
            case 0: return [x, y]
            case 1: return [this.height - 1 - y, x]
            case 2: return [this.width - 1 - x, this.height - 1 - y]
            case 3: return [y, this.width - 1 - x]
        }
    }


    drawPixel(x: number, y: number, color: Color) {
        const [mx, my] = this.mapXY(x, y)
        if (mx < 0 || my < 0 || mx >= this.width || my >= this.height) return
        this.buffer[my * this.width + mx] = color ? 1 : 0
    }


    getPixel(x: number, y: number): Color {
        const [mx, my] = this.mapXY(x, y)
        if (mx < 0 || my < 0 || mx >= this.width || my >= this.height) return 0
        return this.buffer[my * this.width + mx] as Color
    }


    drawLine(x0: number, y0: number, x1: number, y1: number, color: Color) {
        let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1
        let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1
        let err = dx + dy
        while (true) {
            this.drawPixel(x0, y0, color)
            if (x0 === x1 && y0 === y1) break
            const e2 = 2 * err
            if (e2 >= dy) { err += dy; x0 += sx }
            if (e2 <= dx) { err += dx; y0 += sy }
        }
    }

    drawFastHLine(x: number, y: number, w: number, color: Color) {
        for (let i = 0; i < w; i++) this.drawPixel(x + i, y, color)
    }


    drawFastVLine(x: number, y: number, h: number, color: Color) {
        for (let i = 0; i < h; i++) this.drawPixel(x, y + i, color)
    }


    drawRect(x: number, y: number, w: number, h: number, color: Color) {
        this.drawFastHLine(x, y, w, color)
        this.drawFastHLine(x, y + h - 1, w, color)
        this.drawFastVLine(x, y, h, color)
        this.drawFastVLine(x + w - 1, y, h, color)
    }


    fillRect(x: number, y: number, w: number, h: number, color: Color) {
        for (let j = 0; j < h; j++) this.drawFastHLine(x, y + j, w, color)
    }


    drawCircle(x0: number, y0: number, r: number, color: Color) {
        let f = 1 - r
        let ddF_x = 1
        let ddF_y = -2 * r
        let x = 0
        let y = r
        this.drawPixel(x0, y0 + r, color)
        this.drawPixel(x0, y0 - r, color)
        this.drawPixel(x0 + r, y0, color)
        this.drawPixel(x0 - r, y0, color)
        while (x < y) {
            if (f >= 0) { y--; ddF_y += 2; f += ddF_y }
            x++; ddF_x += 2; f += ddF_x
            this.drawPixel(x0 + x, y0 + y, color)
            this.drawPixel(x0 - x, y0 + y, color)
            this.drawPixel(x0 + x, y0 - y, color)
            this.drawPixel(x0 - x, y0 - y, color)
            this.drawPixel(x0 + y, y0 + x, color)
            this.drawPixel(x0 - y, y0 + x, color)
            this.drawPixel(x0 + y, y0 - x, color)
            this.drawPixel(x0 - y, y0 - x, color)
        }
    }

    fillCircle(x0: number, y0: number, r: number, color: Color) {
        this.drawFastVLine(x0, y0 - r, 2 * r + 1, color)
        let f = 1 - r
        let ddF_x = 1
        let ddF_y = -2 * r
        let x = 0
        let y = r
        while (x < y) {
            if (f >= 0) { y--; ddF_y += 2; f += ddF_y }
            x++; ddF_x += 2; f += ddF_x
            this.drawFastVLine(x0 + x, y0 - y, 2 * y + 1, color)
            this.drawFastVLine(x0 - x, y0 - y, 2 * y + 1, color)
            this.drawFastVLine(x0 + y, y0 - x, 2 * x + 1, color)
            this.drawFastVLine(x0 - y, y0 - x, 2 * x + 1, color)
        }
    }


    drawTriangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, color: Color) {
        this.drawLine(x0, y0, x1, y1, color)
        this.drawLine(x1, y1, x2, y2, color)
        this.drawLine(x2, y2, x0, y0, color)
    }


    fillTriangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, color: Color) {
        if (y0 > y1) { [x0, y0, x1, y1] = [x1, y1, x0, y0] }
        if (y1 > y2) { [x1, y1, x2, y2] = [x2, y2, x1, y1] }
        if (y0 > y1) { [x0, y0, x1, y1] = [x1, y1, x0, y0] }
        const edge = (xa: number, ya: number, xb: number, yb: number) => {
            const pts: number[] = []
            if (yb === ya) return pts
            const inv = (xb - xa) / (yb - ya)
            let x = xa
            for (let y = ya; y <= yb; y++) { pts.push(x); x += inv }
            return pts
        }
        const x01 = edge(x0, y0, x1, y1)
        const x12 = edge(x1, y1, x2, y2)
        const x02 = edge(x0, y0, x2, y2)
        const x012 = x01.concat(x12)
        const m = Math.floor(x012.length / 2)
        const left = x012
        const right = x02
        for (let y = y0; y <= y2; y++) {
            const xl = Math.floor((left[y - y0] ?? 0) + 0.5)
            const xr = Math.floor((right[y - y0] ?? 0) + 0.5)
            this.drawFastHLine(Math.min(xl, xr), y, Math.abs(xr - xl) + 1, color)
        }
    }



    drawBitmap(x: number, y: number, bitmap: Uint8Array | number[], w: number, h: number, color: Color) {
        let byteIndex = 0
        for (let j = 0; j < h; j++) {
            for (let i = 0; i < w; i++) {
                const b = (bitmap[Math.floor(byteIndex / 8)] as number)
                const bit = 7 - (byteIndex % 8)
                if (((b >> bit) & 1) === 1) this.drawPixel(x + i, y + j, color)
                byteIndex++
            }
        }
    }

    display() {
        const { ctx, width, height } = this
        const img = ctx.createImageData(width, height)
        const data = img.data
        const on = this.inverted ? 0 : 255
        const off = this.inverted ? 255 : 0
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const v = this.buffer[y * width + x] ? on : off
                const idx = (y * width + x) * 4
                data[idx] = v; data[idx + 1] = v; data[idx + 2] = v; data[idx + 3] = 255
            }
        }
        ctx.putImageData(img, 0, 0)
        if (this.showGrid) {
            ctx.save()
            ctx.strokeStyle = 'rgba(0,0,255,.15)'
            for (let x = 0; x <= width; x += 8) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, height); ctx.stroke() }
            for (let y = 0; y <= height; y += 8) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(width, y + 0.5); ctx.stroke() }
            ctx.restore()
        }
    }
}