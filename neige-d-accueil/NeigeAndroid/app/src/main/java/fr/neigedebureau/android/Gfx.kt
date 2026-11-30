package fr.neigedebureau.android

/**
 * Petite couche de dessin indépendante d'Android : la scène ne parle qu'à cette interface.
 * Sur le téléphone, AndroidGfx l'implémente avec un Canvas ; pour les aperçus sur PC, une version AWT.
 */
interface Layer {
    val w: Int
    val h: Int
    val gfx: Gfx
}

interface Gfx {
    // --- remplissage pour les formes suivantes ---
    fun color(argb: Int)
    fun linear(x0: Float, y0: Float, x1: Float, y1: Float, c0: Int, c1: Int)
    fun radial(cx: Float, cy: Float, r: Float, c0: Int, c1: Int)

    // --- formes pleines ---
    fun circle(cx: Float, cy: Float, r: Float)
    fun oval(l: Float, t: Float, r: Float, b: Float)
    fun rect(l: Float, t: Float, r: Float, b: Float)
    fun rrect(l: Float, t: Float, r: Float, b: Float, rad: Float)
    fun clear(argb: Int)

    // --- traits (bouts ronds) ---
    fun line(x0: Float, y0: Float, x1: Float, y1: Float, width: Float)
    fun arc(cx: Float, cy: Float, r: Float, startDeg: Float, sweepDeg: Float, width: Float)

    // --- chemins ---
    fun beginPath()
    fun moveTo(x: Float, y: Float)
    fun lineTo(x: Float, y: Float)
    fun quadTo(cx: Float, cy: Float, x: Float, y: Float)
    fun cubicTo(c1x: Float, c1y: Float, c2x: Float, c2y: Float, x: Float, y: Float)
    fun closePath()
    fun fillPath()
    fun strokePath(width: Float)

    // --- texte (bulles, Zzz) ---
    fun text(s: String, x: Float, y: Float, size: Float, bold: Boolean = true)

    // --- transformations ---
    fun save()
    fun restore()
    fun translate(dx: Float, dy: Float)
    fun rotate(deg: Float)
    fun scale(sx: Float, sy: Float)

    // --- calques ---
    fun newLayer(w: Int, h: Int): Layer
    fun drawLayer(l: Layer, x: Float, y: Float, alpha: Float = 1f)
}

object C {
    fun argb(a: Int, r: Int, g: Int, b: Int) = (a shl 24) or (r shl 16) or (g shl 8) or b
    fun rgb(hex: Int) = hex or (0xFF shl 24)
    fun alpha(c: Int, a: Float): Int {
        val aa = ((c ushr 24) * a.coerceIn(0f, 1f)).toInt()
        return (c and 0xFFFFFF) or (aa shl 24)
    }
    fun mix(c0: Int, c1: Int, t: Float): Int {
        val k = t.coerceIn(0f, 1f)
        fun ch(s: Int) = (((c0 ushr s) and 255) * (1 - k) + ((c1 ushr s) and 255) * k).toInt() shl s
        return ch(24) or ch(16) or ch(8) or ch(0)
    }
}
