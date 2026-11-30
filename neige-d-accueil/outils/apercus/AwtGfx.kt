import fr.neigedebureau.android.*
import java.awt.*
import java.awt.geom.*
import java.awt.image.BufferedImage

class AwtLayer(override val w: Int, override val h: Int) : Layer {
    val img = BufferedImage(w, h, BufferedImage.TYPE_INT_ARGB)
    override val gfx: Gfx = AwtGfx(img.createGraphics())
}

class AwtGfx(val g: Graphics2D) : Gfx {
    init { g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON); g.setRenderingHint(RenderingHints.KEY_STROKE_CONTROL, RenderingHints.VALUE_STROKE_PURE); g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR) }
    private var paint: Paint = Color.WHITE
    private var path = Path2D.Float()
    private val stack = ArrayList<java.awt.geom.AffineTransform>()
    private fun col(c: Int) = Color(c, true)
    override fun color(argb: Int) { paint = col(argb) }
    override fun linear(x0: Float, y0: Float, x1: Float, y1: Float, c0: Int, c1: Int) {
        paint = if (x0 == x1 && y0 == y1) col(c0) else GradientPaint(x0, y0, col(c0), x1, y1, col(c1))
    }
    override fun radial(cx: Float, cy: Float, r: Float, c0: Int, c1: Int) {
        paint = RadialGradientPaint(cx, cy, maxOf(r, 0.01f), floatArrayOf(0f, 1f), arrayOf(col(c0), col(c1)))
    }
    private fun fill(s: Shape) { g.paint = paint; g.fill(s) }
    override fun circle(cx: Float, cy: Float, r: Float) = fill(Ellipse2D.Float(cx - r, cy - r, 2 * r, 2 * r))
    override fun oval(l: Float, t: Float, r: Float, b: Float) = fill(Ellipse2D.Float(minOf(l, r), minOf(t, b), Math.abs(r - l), Math.abs(b - t)))
    override fun rect(l: Float, t: Float, r: Float, b: Float) = fill(Rectangle2D.Float(minOf(l, r), minOf(t, b), Math.abs(r - l), Math.abs(b - t)))
    override fun rrect(l: Float, t: Float, r: Float, b: Float, rad: Float) = fill(RoundRectangle2D.Float(minOf(l, r), minOf(t, b), Math.abs(r - l), Math.abs(b - t), 2 * rad, 2 * rad))
    override fun clear(argb: Int) { val c = g.composite; g.composite = AlphaComposite.Src; g.color = col(argb); g.fillRect(-10000, -10000, 30000, 30000); g.composite = c }
    private fun stroke(s: Shape, w: Float) { g.paint = paint; g.stroke = BasicStroke(w, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND); g.draw(s) }
    override fun line(x0: Float, y0: Float, x1: Float, y1: Float, width: Float) = stroke(Line2D.Float(x0, y0, x1, y1), width)
    override fun arc(cx: Float, cy: Float, r: Float, startDeg: Float, sweepDeg: Float, width: Float) =
        stroke(Arc2D.Float(cx - r, cy - r, 2 * r, 2 * r, -startDeg, -sweepDeg, Arc2D.OPEN), width)
    override fun beginPath() { path = Path2D.Float() }
    override fun moveTo(x: Float, y: Float) = path.moveTo(x, y)
    override fun lineTo(x: Float, y: Float) = path.lineTo(x, y)
    override fun quadTo(cx: Float, cy: Float, x: Float, y: Float) = path.quadTo(cx, cy, x, y)
    override fun cubicTo(c1x: Float, c1y: Float, c2x: Float, c2y: Float, x: Float, y: Float) = path.curveTo(c1x, c1y, c2x, c2y, x, y)
    override fun closePath() = path.closePath()
    override fun fillPath() = fill(path)
    override fun strokePath(width: Float) = stroke(path, width)
    override fun text(s: String, x: Float, y: Float, size: Float, bold: Boolean) {
        g.paint = paint; g.font = Font("DejaVu Sans", if (bold) Font.BOLD else Font.PLAIN, 1).deriveFont(size)
        val w = g.fontMetrics.stringWidth(s); g.drawString(s, x - w / 2f, y)
    }
    override fun save() { stack.add(g.transform) }
    override fun restore() { g.transform = stack.removeAt(stack.size - 1) }
    override fun translate(dx: Float, dy: Float) = g.translate(dx.toDouble(), dy.toDouble())
    override fun rotate(deg: Float) = g.rotate(Math.toRadians(deg.toDouble()))
    override fun scale(sx: Float, sy: Float) = g.scale(sx.toDouble(), sy.toDouble())
    override fun newLayer(w: Int, h: Int): Layer = AwtLayer(w, h)
    override fun drawLayer(l: Layer, x: Float, y: Float, alpha: Float) {
        val c = g.composite; g.composite = AlphaComposite.getInstance(AlphaComposite.SRC_OVER, alpha)
        g.drawImage((l as AwtLayer).img, x.toInt(), y.toInt(), null); g.composite = c
    }
}
