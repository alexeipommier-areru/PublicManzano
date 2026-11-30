package fr.neigedebureau.android

import android.graphics.*

class AndroidLayer(override val w: Int, override val h: Int) : Layer {
    val bitmap: Bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
    override val gfx: Gfx = AndroidGfx().also { it.canvas = Canvas(bitmap) }
    fun recycle() = bitmap.recycle()
}

/** Implémentation Canvas. Évite les allocations à chaque image (dégradés mis en cache). */
class AndroidGfx : Gfx {
    var canvas: Canvas? = null
    private val fill = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
    private val stroke = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE; strokeCap = Paint.Cap.ROUND; strokeJoin = Paint.Join.ROUND
    }
    private val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { textAlign = Paint.Align.CENTER }
    private val bmpPaint = Paint(Paint.FILTER_BITMAP_FLAG)
    private val path = Path()
    private val rf = RectF()
    private val m = Matrix()
    private val radialCache = HashMap<Long, RadialGradient>()
    private val linearCache = HashMap<Long, LinearGradient>()
    private var shader: Shader? = null
    private var solid = 0

    private fun key(a: Int, b: Int) = (a.toLong() shl 32) or (b.toLong() and 0xFFFFFFFFL)

    override fun color(argb: Int) { shader = null; solid = argb }

    override fun linear(x0: Float, y0: Float, x1: Float, y1: Float, c0: Int, c1: Int) {
        if (linearCache.size > 200) linearCache.clear()
        val s = linearCache.getOrPut(key(c0, c1)) { LinearGradient(0f, 0f, 1f, 0f, c0, c1, Shader.TileMode.CLAMP) }
        val dx = x1 - x0; val dy = y1 - y0
        val len = Math.sqrt((dx * dx + dy * dy).toDouble()).toFloat().coerceAtLeast(0.001f)
        m.reset(); m.setScale(len, len); m.postRotate(Math.toDegrees(Math.atan2(dy.toDouble(), dx.toDouble())).toFloat()); m.postTranslate(x0, y0)
        s.setLocalMatrix(m); shader = s
    }

    override fun radial(cx: Float, cy: Float, r: Float, c0: Int, c1: Int) {
        if (radialCache.size > 200) radialCache.clear()
        val s = radialCache.getOrPut(key(c0, c1)) { RadialGradient(0f, 0f, 1f, c0, c1, Shader.TileMode.CLAMP) }
        m.reset(); m.setScale(r.coerceAtLeast(0.01f), r.coerceAtLeast(0.01f)); m.postTranslate(cx, cy)
        s.setLocalMatrix(m); shader = s
    }

    private fun pf(): Paint { fill.shader = shader; if (shader == null) fill.color = solid else fill.color = -1; return fill }
    private fun ps(w: Float): Paint { stroke.shader = shader; if (shader == null) stroke.color = solid else stroke.color = -1; stroke.strokeWidth = w; return stroke }

    override fun circle(cx: Float, cy: Float, r: Float) { canvas!!.drawCircle(cx, cy, r, pf()) }
    override fun oval(l: Float, t: Float, r: Float, b: Float) { rf.set(l, t, r, b); canvas!!.drawOval(rf, pf()) }
    override fun rect(l: Float, t: Float, r: Float, b: Float) { canvas!!.drawRect(l, t, r, b, pf()) }
    override fun rrect(l: Float, t: Float, r: Float, b: Float, rad: Float) { rf.set(l, t, r, b); canvas!!.drawRoundRect(rf, rad, rad, pf()) }
    override fun clear(argb: Int) { canvas!!.drawColor(argb, PorterDuff.Mode.SRC) }
    override fun line(x0: Float, y0: Float, x1: Float, y1: Float, width: Float) { canvas!!.drawLine(x0, y0, x1, y1, ps(width)) }
    override fun arc(cx: Float, cy: Float, r: Float, startDeg: Float, sweepDeg: Float, width: Float) {
        rf.set(cx - r, cy - r, cx + r, cy + r); canvas!!.drawArc(rf, startDeg, sweepDeg, false, ps(width))
    }
    override fun beginPath() { path.rewind() }
    override fun moveTo(x: Float, y: Float) { path.moveTo(x, y) }
    override fun lineTo(x: Float, y: Float) { path.lineTo(x, y) }
    override fun quadTo(cx: Float, cy: Float, x: Float, y: Float) { path.quadTo(cx, cy, x, y) }
    override fun cubicTo(c1x: Float, c1y: Float, c2x: Float, c2y: Float, x: Float, y: Float) { path.cubicTo(c1x, c1y, c2x, c2y, x, y) }
    override fun closePath() { path.close() }
    override fun fillPath() { canvas!!.drawPath(path, pf()) }
    override fun strokePath(width: Float) { canvas!!.drawPath(path, ps(width)) }
    override fun text(s: String, x: Float, y: Float, size: Float, bold: Boolean) {
        textPaint.textSize = size; textPaint.isFakeBoldText = bold; textPaint.color = solid
        canvas!!.drawText(s, x, y, textPaint)
    }
    override fun save() { canvas!!.save() }
    override fun restore() { canvas!!.restore() }
    override fun translate(dx: Float, dy: Float) { canvas!!.translate(dx, dy) }
    override fun rotate(deg: Float) { canvas!!.rotate(deg) }
    override fun scale(sx: Float, sy: Float) { canvas!!.scale(sx, sy) }
    override fun newLayer(w: Int, h: Int): Layer = AndroidLayer(w, h)
    override fun drawLayer(l: Layer, x: Float, y: Float, alpha: Float) {
        bmpPaint.alpha = (alpha.coerceIn(0f, 1f) * 255).toInt()
        canvas!!.drawBitmap((l as AndroidLayer).bitmap, x, y, bmpPaint)
    }
}
