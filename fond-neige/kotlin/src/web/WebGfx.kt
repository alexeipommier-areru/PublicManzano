package fr.neigedebureau.android

import kotlinx.browser.document
import org.w3c.dom.*
import kotlin.math.PI
import kotlin.math.max
import kotlin.math.roundToInt

/** Calque hors écran : un canvas à la densité de pixels de l'écran. */
class WebLayer(override val w: Int, override val h: Int, k: Double) : Layer {
    val canvas = (document.createElement("canvas") as HTMLCanvasElement).also {
        it.width = max(1, (w * k).roundToInt()); it.height = max(1, (h * k).roundToInt())
    }
    override val gfx: Gfx = WebGfx(canvas.getContext("2d") as CanvasRenderingContext2D, k)
}

/** La couche de dessin de la scène (Gfx), sur un canvas 2D du navigateur. */
class WebGfx(private val ctx: CanvasRenderingContext2D, private var k: Double) : Gfx {
    private var grad: CanvasGradient? = null
    private var solid = 0
    private var solidCss = "rgba(0,0,0,0)"
    private var path = Path2D()
    private val cssCache = HashMap<Int, String>()

    init { reset(k) }

    /** Remet la transformation de base (1 unité = 1 pixel CSS). */
    fun reset(density: Double) {
        k = density
        ctx.setTransform(k, 0.0, 0.0, k, 0.0, 0.0)
        ctx.lineCap = CanvasLineCap.ROUND; ctx.lineJoin = CanvasLineJoin.ROUND
        ctx.textAlign = CanvasTextAlign.CENTER
        ctx.globalAlpha = 1.0
    }

    private fun css(c: Int): String {
        cssCache[c]?.let { return it }
        if (cssCache.size > 4000) cssCache.clear()
        val a = (c ushr 24) and 255
        val s = "rgba(${(c shr 16) and 255},${(c shr 8) and 255},${c and 255},${(a / 255.0).toString().take(5)})"
        cssCache[c] = s
        return s
    }

    private fun fillPaint() { ctx.fillStyle = grad ?: solidCss }
    private fun strokePaint(w: Float) { ctx.strokeStyle = grad ?: solidCss; ctx.lineWidth = max(0.01, w.toDouble()) }

    override fun color(argb: Int) { grad = null; solid = argb; solidCss = css(argb) }
    override fun linear(x0: Float, y0: Float, x1: Float, y1: Float, c0: Int, c1: Int) {
        val gr = ctx.createLinearGradient(x0.toDouble(), y0.toDouble(), x1.toDouble(), y1.toDouble())
        gr.addColorStop(0.0, css(c0)); gr.addColorStop(1.0, css(c1)); grad = gr
    }
    override fun radial(cx: Float, cy: Float, r: Float, c0: Int, c1: Int) {
        val gr = ctx.createRadialGradient(cx.toDouble(), cy.toDouble(), 0.0, cx.toDouble(), cy.toDouble(), max(0.01, r.toDouble()))
        gr.addColorStop(0.0, css(c0)); gr.addColorStop(1.0, css(c1)); grad = gr
    }

    override fun circle(cx: Float, cy: Float, r: Float) {
        if (r <= 0f) return
        ctx.beginPath(); ctx.arc(cx.toDouble(), cy.toDouble(), r.toDouble(), 0.0, 2 * PI); fillPaint(); ctx.fill()
    }
    override fun oval(l: Float, t: Float, r: Float, b: Float) {
        val rx = (r - l) / 2.0; val ry = (b - t) / 2.0
        if (rx <= 0 || ry <= 0) return
        ctx.beginPath(); ctx.ellipse(l + rx, t + ry, rx, ry, 0.0, 0.0, 2 * PI); fillPaint(); ctx.fill()
    }
    override fun rect(l: Float, t: Float, r: Float, b: Float) {
        fillPaint(); ctx.fillRect(l.toDouble(), t.toDouble(), (r - l).toDouble(), (b - t).toDouble())
    }
    override fun rrect(l: Float, t: Float, r: Float, b: Float, rad: Float) {
        val rr = minOf(rad, (r - l) / 2, (b - t) / 2).coerceAtLeast(0f).toDouble()
        val L = l.toDouble(); val T = t.toDouble(); val R = r.toDouble(); val B = b.toDouble()
        ctx.beginPath()
        ctx.moveTo(L + rr, T); ctx.lineTo(R - rr, T); ctx.arcTo(R, T, R, T + rr, rr)
        ctx.lineTo(R, B - rr); ctx.arcTo(R, B, R - rr, B, rr)
        ctx.lineTo(L + rr, B); ctx.arcTo(L, B, L, B - rr, rr)
        ctx.lineTo(L, T + rr); ctx.arcTo(L, T, L + rr, T, rr)
        ctx.closePath(); fillPaint(); ctx.fill()
    }
    override fun clear(argb: Int) {
        ctx.save(); ctx.setTransform(1.0, 0.0, 0.0, 1.0, 0.0, 0.0)
        ctx.clearRect(0.0, 0.0, ctx.canvas.width.toDouble(), ctx.canvas.height.toDouble())
        if ((argb ushr 24) != 0) { ctx.fillStyle = css(argb); ctx.fillRect(0.0, 0.0, ctx.canvas.width.toDouble(), ctx.canvas.height.toDouble()) }
        ctx.restore()
    }
    override fun line(x0: Float, y0: Float, x1: Float, y1: Float, width: Float) {
        ctx.beginPath(); ctx.moveTo(x0.toDouble(), y0.toDouble()); ctx.lineTo(x1.toDouble(), y1.toDouble()); strokePaint(width); ctx.stroke()
    }
    override fun arc(cx: Float, cy: Float, r: Float, startDeg: Float, sweepDeg: Float, width: Float) {
        if (r <= 0f) return
        val a0 = startDeg * PI / 180; val a1 = (startDeg + sweepDeg) * PI / 180
        ctx.beginPath(); ctx.arc(cx.toDouble(), cy.toDouble(), r.toDouble(), a0, a1, sweepDeg < 0); strokePaint(width); ctx.stroke()
    }
    override fun beginPath() { path = Path2D() }
    override fun moveTo(x: Float, y: Float) { path.moveTo(x.toDouble(), y.toDouble()) }
    override fun lineTo(x: Float, y: Float) { path.lineTo(x.toDouble(), y.toDouble()) }
    override fun quadTo(cx: Float, cy: Float, x: Float, y: Float) { path.quadraticCurveTo(cx.toDouble(), cy.toDouble(), x.toDouble(), y.toDouble()) }
    override fun cubicTo(c1x: Float, c1y: Float, c2x: Float, c2y: Float, x: Float, y: Float) {
        path.bezierCurveTo(c1x.toDouble(), c1y.toDouble(), c2x.toDouble(), c2y.toDouble(), x.toDouble(), y.toDouble())
    }
    override fun closePath() { path.closePath() }
    override fun fillPath() { fillPaint(); ctx.fill(path) }
    override fun strokePath(width: Float) { strokePaint(width); ctx.stroke(path) }
    override fun text(s: String, x: Float, y: Float, size: Float, bold: Boolean) {
        ctx.font = (if (bold) "bold " else "") + size + "px sans-serif"
        ctx.fillStyle = solidCss; ctx.fillText(s, x.toDouble(), y.toDouble())
    }
    override fun save() { ctx.save() }
    override fun restore() { ctx.restore() }
    override fun translate(dx: Float, dy: Float) { ctx.translate(dx.toDouble(), dy.toDouble()) }
    override fun rotate(deg: Float) { ctx.rotate(deg * PI / 180) }
    override fun scale(sx: Float, sy: Float) { ctx.scale(sx.toDouble(), sy.toDouble()) }
    override fun newLayer(w: Int, h: Int): Layer = WebLayer(w, h, k)
    override fun drawLayer(l: Layer, x: Float, y: Float, alpha: Float) {
        val wl = l as WebLayer
        ctx.globalAlpha = alpha.coerceIn(0f, 1f).toDouble()
        ctx.drawImage(wl.canvas, x.toDouble(), y.toDouble(), l.w.toDouble(), l.h.toDouble())
        ctx.globalAlpha = 1.0
    }
}
