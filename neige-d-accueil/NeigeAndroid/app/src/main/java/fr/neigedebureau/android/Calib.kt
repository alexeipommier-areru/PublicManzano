package fr.neigedebureau.android

/** Forme d'une icône ou d'un widget, en fractions de l'écran : bord du haut et du bas, colonne par colonne. */
class LedgeSpec(val x0: Float, val x1: Float, val tops: FloatArray, val bots: FloatArray)

/**
 * Repère les icônes et widgets sur une capture d'écran prise pendant que le fond d'écran est rose uni :
 * tout ce qui n'est pas rose est posé par-dessus le fond.
 */
object Calib {
    const val PINK = 0xFFFF00FF.toInt()

    private fun isBg(c: Int): Boolean {
        val r = (c shr 16) and 255; val g = (c shr 8) and 255; val b = c and 255
        // rose, éventuellement assombri ou éclairci par un voile du lanceur
        return r - g > 60 && b - g > 60 && kotlin.math.abs(r - b) < 70
    }

    fun analyze(px: IntArray, w: Int, h: Int): List<LedgeSpec> {
        val f = maxOf(1, w / 270)
        val gw = w / f; val gh = h / f
        val obj = BooleanArray(gw * gh)
        val yMin = (gh * 0.045f).toInt(); val yMax = (gh * 0.97f).toInt()
        var bgCount = 0
        for (gy in yMin until yMax) for (gx in 0 until gw) {
            var n = 0
            val x = gx * f; val y = gy * f; val hf = f / 2
            if (!isBg(px[y * w + x])) n++
            if (!isBg(px[minOf(h - 1, y + hf) * w + minOf(w - 1, x + hf)])) n++
            if (!isBg(px[minOf(h - 1, y + hf) * w + x])) n++
            if (!isBg(px[y * w + minOf(w - 1, x + hf)])) n++
            obj[gy * gw + gx] = n >= 3
            if (n == 0) bgCount++
        }
        // la capture n'a pas été prise sur le fond rose : on n'invente rien
        if (bgCount < (yMax - yMin) * gw / 4) return emptyList()

        val seen = BooleanArray(gw * gh)
        val out = ArrayList<LedgeSpec>()
        val stack = IntArray(gw * gh)
        for (start in obj.indices) {
            if (!obj[start] || seen[start]) continue
            var sp = 0; stack[sp++] = start; seen[start] = true
            val cells = ArrayList<Int>()
            var bx0 = gw; var bx1 = 0; var by0 = gh; var by1 = 0
            while (sp > 0) {
                val c = stack[--sp]; cells.add(c)
                val cx = c % gw; val cy = c / gw
                if (cx < bx0) bx0 = cx; if (cx > bx1) bx1 = cx; if (cy < by0) by0 = cy; if (cy > by1) by1 = cy
                if (cx > 0) { val n = c - 1; if (obj[n] && !seen[n]) { seen[n] = true; stack[sp++] = n } }
                if (cx < gw - 1) { val n = c + 1; if (obj[n] && !seen[n]) { seen[n] = true; stack[sp++] = n } }
                if (cy > 0) { val n = c - gw; if (obj[n] && !seen[n]) { seen[n] = true; stack[sp++] = n } }
                if (cy < gh - 1) { val n = c + gw; if (obj[n] && !seen[n]) { seen[n] = true; stack[sp++] = n } }
            }
            val bw = bx1 - bx0 + 1; val bh = by1 - by0 + 1
            // trop petit (texte, points, icônes de la barre d'état) : ignoré
            if (bw < gw * 0.06f || bh < gh * 0.022f || cells.size < gw * gh * 0.002f) continue
            val tops = IntArray(bw) { gh }; val bots = IntArray(bw) { -1 }
            for (c in cells) { val i = c % gw - bx0; val y = c / gw; if (y < tops[i]) tops[i] = y; if (y > bots[i]) bots[i] = y }
            // lissage léger (médiane de 3)
            val tt = FloatArray(bw); val bb = FloatArray(bw)
            for (i in 0 until bw) {
                val a = tops[maxOf(0, i - 1)]; val b = tops[i]; val c = tops[minOf(bw - 1, i + 1)]
                tt[i] = (maxOf(minOf(a, b), minOf(maxOf(a, b), c))).toFloat() / gh
                bb[i] = (bots[i] + 1).toFloat() / gh
            }
            out.add(LedgeSpec(bx0.toFloat() / gw, (bx1 + 1).toFloat() / gw, tt, bb))
        }
        return out
    }

    fun toText(list: List<LedgeSpec>, offset: Float): String {
        val sb = StringBuilder("offset ").append(offset).append('\n')
        for (l in list) {
            sb.append(l.x0).append(' ').append(l.x1).append(' ').append(l.tops.size)
            for (v in l.tops) sb.append(' ').append(v)
            for (v in l.bots) sb.append(' ').append(v)
            sb.append('\n')
        }
        return sb.toString()
    }

    /** Renvoie (liste, offset de la page calibrée). */
    fun fromText(s: String): Pair<List<LedgeSpec>, Float> {
        var off = 0.5f
        val out = ArrayList<LedgeSpec>()
        for (line in s.split('\n')) {
            val p = line.trim().split(' ')
            if (p.size < 2) continue
            if (p[0] == "offset") { off = p[1].toFloatOrNull() ?: 0.5f; continue }
            try {
                val n = p[2].toInt()
                val t = FloatArray(n) { p[3 + it].toFloat() }; val b = FloatArray(n) { p[3 + n + it].toFloat() }
                out.add(LedgeSpec(p[0].toFloat(), p[1].toFloat(), t, b))
            } catch (e: Exception) {}
        }
        return Pair(out, off)
    }
}
