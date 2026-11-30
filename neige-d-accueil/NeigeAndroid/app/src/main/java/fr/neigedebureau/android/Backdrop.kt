package fr.neigedebureau.android

import java.util.Random
import kotlin.math.*

/**
 * Décor de fond « image thématique » : une image dessinée en code par saison (hiver, automne, été, printemps),
 * avec ses éléments animés (fumée, aurore, moulin, phare, chauves-souris, papillons…).
 * En plus, des « idées » s'accrochent aux icônes et widgets repérés par le calibrage : cadres de fenêtre
 * avec volets, guirlandes entre voisines, toboggans d'une rangée à l'autre.
 * Ne dépend pas d'Android : tout passe par Gfx.
 */
class Backdrop {
    /** Une colline sinusoïdale (la hauteur se recalcule à la demande, pour poser maisons et arbres dessus). */
    private class Hill(val base: Float, val amp: Float, val f: Float, seed: Int) {
        val p1: Float; val p2: Float; val p3: Float
        init { val r = Random(seed.toLong()); p1 = r.nextFloat() * 6.28f; p2 = r.nextFloat() * 6.28f; p3 = r.nextFloat() * 6.28f }
        fun y(x: Float): Float = base - amp * (0.5f + 0.32f * sin(x * f + p1) + 0.2f * sin(x * f * 2.3f + p2) + 0.1f * sin(x * f * 4.1f + p3))
    }

    // repères posés pendant la construction, utilisés par l'animation
    private var chim = FloatArray(0)      // cheminées / fenêtres lumineuses : x, y
    private var mill = FloatArray(0)      // moulin : x, y, longueur des pales
    private var lightX = 0f; private var lightY = 0f   // phare
    private var seaY = 0f; private var sunX = 0f; private var sunY = 0f
    private var mw = 0

    private fun hill(q: Gfx, h: Hill, mw: Int, H: Int, col: Int, u: Float) {
        q.color(col); q.beginPath(); q.moveTo(0f, H.toFloat())
        var x = 0f
        while (x <= mw + 8f * u) { q.lineTo(x, h.y(x)); x += 6f * u }
        q.lineTo(mw.toFloat(), H.toFloat()); q.closePath(); q.fillPath()
    }

    private fun pine(q: Gfx, x: Float, y: Float, s: Float, col: Int, snow: Boolean) {
        q.color(col)
        for (k in 0 until 3) {
            val w = (7f - k * 1.6f) * s; val top = y - (7f + k * 5f) * s; val bot = y - k * 5f * s
            q.beginPath(); q.moveTo(x, top - 6f * s); q.lineTo(x + w, bot - 1f * s); q.lineTo(x - w, bot - 1f * s); q.closePath(); q.fillPath()
        }
        if (snow) {
            q.color(C.argb(210, 235, 242, 255))
            for (k in 0 until 3) {
                val w = (7f - k * 1.6f) * s; val top = y - (7f + k * 5f) * s - 6f * s
                q.beginPath(); q.moveTo(x, top); q.lineTo(x + w * 0.45f, top + 3.2f * s); q.lineTo(x - w * 0.45f, top + 3.2f * s); q.closePath(); q.fillPath()
            }
        }
        q.color(C.rgb(0x2A1A14)); q.rect(x - 1f * s, y - 1f * s, x + 1f * s, y + 3f * s)
    }

    private fun house(q: Gfx, x: Float, y: Float, s: Float, body: Int, roof: Int, snow: Boolean, win: Int) {
        val w = 12f * s; val h = 14f * s
        q.color(body); q.rect(x - w, y - h, x + w, y + 2f * s)
        q.color(roof); q.beginPath(); q.moveTo(x - w - 3f * s, y - h + 1f * s); q.lineTo(x, y - h - 12f * s); q.lineTo(x + w + 3f * s, y - h + 1f * s); q.closePath(); q.fillPath()
        if (snow) { q.color(C.argb(235, 240, 245, 255)); q.beginPath(); q.moveTo(x - w - 3f * s, y - h + 1f * s); q.lineTo(x, y - h - 12f * s); q.lineTo(x + w + 3f * s, y - h + 1f * s); q.lineTo(x + w * 0.6f, y - h - 1f * s); q.lineTo(x, y - h - 8f * s); q.lineTo(x - w * 0.6f, y - h - 1f * s); q.closePath(); q.fillPath() }
        q.color(C.rgb(0x2A1A24)); q.rect(x + w * 0.35f, y - h - 11f * s, x + w * 0.7f, y - h - 3f * s)   // cheminée
        if (snow) { q.color(C.argb(235, 240, 245, 255)); q.rect(x + w * 0.3f, y - h - 12.5f * s, x + w * 0.75f, y - h - 10.5f * s) }
        q.color(win); q.rect(x - w * 0.6f, y - h * 0.7f, x - w * 0.15f, y - h * 0.25f); q.rect(x + w * 0.15f, y - h * 0.7f, x + w * 0.6f, y - h * 0.25f)
    }

    private fun windmillBody(q: Gfx, x: Float, y: Float, s: Float, col: Int, cap: Int) {
        q.color(col); q.beginPath(); q.moveTo(x - 6f * s, y); q.lineTo(x - 3.5f * s, y - 24f * s); q.lineTo(x + 3.5f * s, y - 24f * s); q.lineTo(x + 6f * s, y); q.closePath(); q.fillPath()
        q.color(cap); q.beginPath(); q.moveTo(x - 5f * s, y - 24f * s); q.lineTo(x, y - 30f * s); q.lineTo(x + 5f * s, y - 24f * s); q.closePath(); q.fillPath()
    }

    private fun blades(g: Gfx, x: Float, y: Float, len: Float, col: Int, rot: Float, u: Float) {
        g.color(col)
        for (k in 0 until 4) {
            g.save(); g.translate(x, y); g.rotate(rot + k * 90f)
            g.rect(-0.6f * u, 0f, 0.6f * u, -len)
            g.rect(0.6f * u, -len, 4.2f * u, -len * 0.45f)
            g.restore()
        }
        g.circle(x, y, 1.6f * u)
    }

    // ================================================================= images fixes
    /** Le ciel (défile lentement avec la page d'accueil). */
    fun buildSky(g: Gfx, th: Theme, sw: Int, H: Int, u: Float): Layer {
        val l = g.newLayer(sw, H); val q = l.gfx
        val top: Int; val mid: Int; val bot: Int
        when (th.id) {
            0 -> { top = th.skyTop; mid = th.skyMid; bot = th.skyBot }
            1 -> { top = C.rgb(0x1A1030); mid = C.rgb(0x5A2A4A); bot = C.rgb(0xD9783A) }
            2 -> { top = C.rgb(0x2B3A7A); mid = C.rgb(0xC85A8E); bot = C.rgb(0xFFB070) }
            else -> { top = C.rgb(0x5E8EDC); mid = C.rgb(0xA6C4F2); bot = C.rgb(0xFFE0D2) }
        }
        q.linear(0f, 0f, 0f, H * 0.55f, top, mid); q.rect(0f, 0f, sw.toFloat(), H * 0.55f + 1f)
        q.linear(0f, H * 0.55f, 0f, H * 0.78f, mid, bot); q.rect(0f, H * 0.55f, sw.toFloat(), H.toFloat())
        val r = Random(7)
        if (th.id != 3) {
            val n = if (th.id == 2) sw * H / 30000 else sw * H / 9000
            for (i in 0 until n) {
                val y = r.nextFloat().pow(1.6f) * H * (if (th.id == 2) 0.35f else 0.62f)
                q.color(C.argb(60 + r.nextInt(150), 255, 255, 255)); q.circle(r.nextFloat() * sw, y, (0.3f + r.nextFloat() * 0.6f) * u)
            }
        }
        when (th.id) {
            0 -> { // lune
                val mx = sw * 0.24f; val my = max(H * 0.12f, 50f * u)
                Art.glow(q, mx, my, 45f * u, th.moon, 0.25f)
                q.radial(mx - 4f * u, my - 4f * u, 18f * u, C.mix(th.moon, -1, 0.5f), th.moon); q.circle(mx, my, 14f * u)
                q.color(C.alpha(C.mix(th.moon, C.rgb(0x8080A0), 0.4f), 0.35f)); q.circle(mx + 4f * u, my - 3f * u, 2.6f * u); q.circle(mx - 5f * u, my + 4f * u, 1.8f * u)
            }
            1 -> { // grosse lune de moisson basse
                val mx = sw * 0.62f; val my = H * 0.36f
                Art.glow(q, mx, my, 80f * u, C.rgb(0xFFA040), 0.35f)
                q.radial(mx - 6f * u, my - 6f * u, 34f * u, C.rgb(0xFFE0A0), C.rgb(0xFFB058)); q.circle(mx, my, 28f * u)
                q.color(C.alpha(C.rgb(0xC07830), 0.35f)); q.circle(mx + 8f * u, my - 6f * u, 5f * u); q.circle(mx - 9f * u, my + 8f * u, 3.4f * u); q.circle(mx + 4f * u, my + 12f * u, 2.4f * u)
            }
            2 -> { // soleil couchant (la mer en cache le bas)
                sunX = sw * 0.58f; sunY = H * 0.605f
                Art.glow(q, sunX, sunY, 120f * u, C.rgb(0xFFC070), 0.55f)
                q.radial(sunX, sunY, 40f * u, C.rgb(0xFFFBE0), C.rgb(0xFFC060)); q.circle(sunX, sunY, 34f * u)
            }
            else -> { // soleil du matin + arc-en-ciel
                val sx = sw * 0.8f; val sy = H * 0.13f
                Art.glow(q, sx, sy, 90f * u, C.rgb(0xFFF2B0), 0.5f)
                q.radial(sx, sy, 24f * u, C.rgb(0xFFFFF0), C.rgb(0xFFE070)); q.circle(sx, sy, 20f * u)
                val cols = intArrayOf(C.rgb(0xFF6A6A), C.rgb(0xFFB060), C.rgb(0xFFE870), C.rgb(0x80D880), C.rgb(0x70B8F0), C.rgb(0xA088E0))
                for (k in cols.indices) { q.color(C.alpha(cols[k], 0.32f)); q.arc(sw * 0.3f, H * 0.7f, H * 0.34f - k * 3.4f * u, 180f, 180f, 3.6f * u) }
            }
        }
        return l
    }

    /** Collines, arbres, maisons, mer… (calque transparent, défile un peu plus vite que le ciel). */
    fun buildFar(g: Gfx, th: Theme, mw: Int, H: Int, u: Float): Layer {
        this.mw = mw
        val m = g.newLayer(mw, H); val q = m.gfx; q.clear(0)
        val r = Random(31L + th.id)
        val pts = ArrayList<Float>(); val mills = ArrayList<Float>()
        when (th.id) {
            0 -> {
                val h1 = Hill(H * 0.70f, H * 0.07f, 0.05f / u, 3); val h2 = Hill(H * 0.81f, H * 0.045f, 0.045f / u, 9)
                hill(q, h1, mw, H, C.rgb(0x39467A), u)
                var x = 6f * u; while (x < mw) { pine(q, x, h1.y(x) + 2f * u, 0.62f * u, C.rgb(0x1E2C58), true); x += (9f + r.nextFloat() * 16f) * u }
                hill(q, h2, mw, H, C.rgb(0x5A72A8), u)
                q.color(C.argb(120, 255, 255, 255)); var sx = 0f; while (sx < mw) { q.oval(sx, h2.y(sx) - 1.2f * u, sx + 30f * u, h2.y(sx) + 2.6f * u); sx += 37f * u }
                var hx = 24f * u
                while (hx < mw - 20f * u) {
                    val s = (0.8f + r.nextFloat() * 0.5f) * u; val y = h2.y(hx) + 4f * u
                    house(q, hx, y, s, C.rgb(0x54405E), if (r.nextBoolean()) C.rgb(0x8A3A3E) else C.rgb(0x3E5A7A), true, C.rgb(0xFFD070))
                    Art.glow(q, hx - 6.5f * s, y - 7f * s, 9f * s, C.rgb(0xFFC060), 0.45f); Art.glow(q, hx + 6.5f * s, y - 7f * s, 9f * s, C.rgb(0xFFC060), 0.45f)
                    pts.add(hx + 6f * s * 0.9f); pts.add(y - 14f * s - 12f * s)
                    if (r.nextFloat() < 0.7f) pine(q, hx + 20f * s, h2.y(hx + 20f * s) + 3f * u, 0.8f * u, C.rgb(0x16303A), true)
                    hx += (60f + r.nextFloat() * 40f) * u
                }
            }
            1 -> {
                val h1 = Hill(H * 0.72f, H * 0.08f, 0.055f / u, 5); val h2 = Hill(H * 0.83f, H * 0.045f, 0.06f / u, 11)
                hill(q, h1, mw, H, C.rgb(0x3A1F2E), u)
                val fol = intArrayOf(C.rgb(0xD9782E), C.rgb(0xC0392B), C.rgb(0xF2B33D), C.rgb(0x8E5A2A))
                var x = 10f * u
                while (x < mw) {
                    val y = h1.y(x) + 2f * u; val s = (0.8f + r.nextFloat() * 0.6f) * u
                    q.color(C.rgb(0x1E1220)); q.rect(x - 1.2f * s, y - 9f * s, x + 1.2f * s, y + 2f * s)
                    q.color(fol[r.nextInt(4)]); q.circle(x, y - 14f * s, 8f * s); q.circle(x - 5f * s, y - 10f * s, 6f * s); q.circle(x + 5f * s, y - 10f * s, 6f * s)
                    x += (14f + r.nextFloat() * 22f) * u
                }
                // maison hantée
                val hx = mw * 0.68f; val hy = h1.y(hx) + 3f * u
                q.color(C.rgb(0x150C1C)); q.rect(hx - 16f * u, hy - 22f * u, hx + 16f * u, hy + 2f * u); q.rect(hx + 8f * u, hy - 34f * u, hx + 18f * u, hy - 20f * u)
                q.beginPath(); q.moveTo(hx - 19f * u, hy - 21f * u); q.lineTo(hx - 2f * u, hy - 38f * u); q.lineTo(hx + 19f * u, hy - 21f * u); q.closePath(); q.fillPath()
                q.beginPath(); q.moveTo(hx + 7f * u, hy - 33f * u); q.lineTo(hx + 13f * u, hy - 44f * u); q.lineTo(hx + 19f * u, hy - 33f * u); q.closePath(); q.fillPath()
                q.color(C.rgb(0xFFA030)); q.rect(hx - 11f * u, hy - 17f * u, hx - 6f * u, hy - 10f * u); q.rect(hx + 3f * u, hy - 17f * u, hx + 8f * u, hy - 10f * u); q.rect(hx + 11f * u, hy - 30f * u, hx + 15f * u, hy - 24f * u)
                Art.glow(q, hx - 8.5f * u, hy - 13f * u, 10f * u, C.rgb(0xFFA030), 0.4f); Art.glow(q, hx + 5.5f * u, hy - 13f * u, 10f * u, C.rgb(0xFFA030), 0.4f)
                pts.add(hx - 8.5f * u); pts.add(hy - 13f * u); pts.add(hx + 5.5f * u); pts.add(hy - 13f * u); pts.add(hx + 13f * u); pts.add(hy - 27f * u)
                hill(q, h2, mw, H, C.rgb(0x26152A), u)
                // moulin
                val wx = mw * 0.22f; val wy = h2.y(wx) + 3f * u
                windmillBody(q, wx, wy, u * 1.4f, C.rgb(0x1A0E20), C.rgb(0x120818)); mills.add(wx); mills.add(wy - 27f * u * 1.4f); mills.add(15f * u)
                // citrouilles
                var px = 8f * u
                while (px < mw) {
                    val y = h2.y(px) + 6f * u; val s = (0.8f + r.nextFloat() * 0.6f) * u
                    q.color(C.rgb(0xE0701C)); q.oval(px - 6f * s, y - 9f * s, px + 6f * s, y); q.color(C.rgb(0xC85A10)); q.oval(px - 2.5f * s, y - 9f * s, px + 2.5f * s, y)
                    q.color(C.rgb(0x3A5A20)); q.rect(px - 0.8f * s, y - 12f * s, px + 0.8f * s, y - 8f * s)
                    q.color(C.rgb(0xFFD060)); q.beginPath(); q.moveTo(px - 3f * s, y - 6f * s); q.lineTo(px - 1.5f * s, y - 7.5f * s); q.lineTo(px - 0.5f * s, y - 6f * s); q.closePath(); q.fillPath()
                    q.beginPath(); q.moveTo(px + 3f * s, y - 6f * s); q.lineTo(px + 1.5f * s, y - 7.5f * s); q.lineTo(px + 0.5f * s, y - 6f * s); q.closePath(); q.fillPath()
                    px += (40f + r.nextFloat() * 50f) * u
                }
            }
            2 -> {
                seaY = H * 0.625f
                q.linear(0f, seaY, 0f, H.toFloat(), C.rgb(0xF08A62), C.rgb(0x1A2A5E)); q.rect(0f, seaY, mw.toFloat(), H.toFloat())
                q.linear(0f, seaY, 0f, seaY + H * 0.12f, C.argb(150, 255, 190, 110), C.argb(0, 255, 190, 110)); q.rect(0f, seaY, mw.toFloat(), seaY + H * 0.12f)
                // île aux palmiers
                val ix = mw * 0.14f
                q.color(C.rgb(0x2A2A5A)); q.beginPath(); q.moveTo(ix - 60f * u, seaY + 3f * u); q.cubicTo(ix - 30f * u, seaY - 18f * u, ix + 30f * u, seaY - 18f * u, ix + 60f * u, seaY + 3f * u); q.closePath(); q.fillPath()
                for (k in 0 until 3) {
                    val px = ix - 22f * u + k * 20f * u; val ph = (28f + k * 6f) * u; val lean = (k - 1) * 7f * u
                    q.color(C.rgb(0x1A1A3E)); q.beginPath(); q.moveTo(px - 1.6f * u, seaY - 6f * u); q.quadTo(px + lean * 0.2f, seaY - ph * 0.5f, px + lean, seaY - ph); q.lineTo(px + lean + 1.6f * u, seaY - ph); q.quadTo(px + lean * 0.2f + 2f * u, seaY - ph * 0.5f, px + 1.6f * u, seaY - 6f * u); q.closePath(); q.fillPath()
                    for (fr in 0 until 6) {
                        val a = (-160f + fr * 28f) * 0.01745f
                        q.line(px + lean, seaY - ph, px + lean + cos(a) * 15f * u, seaY - ph + sin(a) * 9f * u + 6f * u, 2.4f * u)
                    }
                }
                // phare
                val lx = mw * 0.84f
                q.color(C.rgb(0x2A2A5A)); q.beginPath(); q.moveTo(lx - 22f * u, seaY + 4f * u); q.lineTo(lx - 12f * u, seaY - 6f * u); q.lineTo(lx + 12f * u, seaY - 6f * u); q.lineTo(lx + 22f * u, seaY + 4f * u); q.closePath(); q.fillPath()
                for (k in 0 until 4) { q.color(if (k % 2 == 0) C.rgb(0xF4F0EC) else C.rgb(0xD84A4A)); val y0 = seaY - 6f * u - k * 9f * u; val wb = 6f - k * 0.7f; q.beginPath(); q.moveTo(lx - wb * u, y0); q.lineTo(lx - (wb - 0.7f) * u, y0 - 9f * u); q.lineTo(lx + (wb - 0.7f) * u, y0 - 9f * u); q.lineTo(lx + wb * u, y0); q.closePath(); q.fillPath() }
                q.color(C.rgb(0x2A2A3A)); q.rect(lx - 4.4f * u, seaY - 46f * u, lx + 4.4f * u, seaY - 41f * u)
                q.color(C.rgb(0xFFE890)); q.rect(lx - 3f * u, seaY - 41f * u, lx + 3f * u, seaY - 46f * u + 11f * u - 6f * u)
                lightX = lx; lightY = seaY - 43f * u
            }
            else -> {
                val h1 = Hill(H * 0.70f, H * 0.07f, 0.055f / u, 4); val h2 = Hill(H * 0.80f, H * 0.05f, 0.05f / u, 13)
                hill(q, h1, mw, H, C.rgb(0x8CCFA0), u)
                // cerisiers
                var x = 20f * u
                while (x < mw) {
                    val y = h1.y(x) + 2f * u; val s = (0.8f + r.nextFloat() * 0.5f) * u
                    q.color(C.rgb(0x6A4A3A)); q.rect(x - 1.2f * s, y - 10f * s, x + 1.2f * s, y + 2f * s)
                    q.color(C.rgb(0xF6A8C4)); q.circle(x, y - 15f * s, 8f * s); q.circle(x - 6f * s, y - 11f * s, 6f * s); q.circle(x + 6f * s, y - 11f * s, 6f * s)
                    q.color(C.rgb(0xFFD0E0)); q.circle(x - 2f * s, y - 17f * s, 3f * s); q.circle(x + 4f * s, y - 12f * s, 2.4f * s)
                    x += (36f + r.nextFloat() * 40f) * u
                }
                val wx = mw * 0.72f; val wy = h1.y(wx) + 3f * u
                windmillBody(q, wx, wy, u * 1.3f, C.rgb(0xF4EEE6), C.rgb(0xD84A4A)); mills.add(wx); mills.add(wy - 27f * u * 1.3f); mills.add(14f * u)
                hill(q, h2, mw, H, C.rgb(0x5AAE5A), u)
                val fc = intArrayOf(C.rgb(0xFFFFFF), C.rgb(0xF29AB8), C.rgb(0xFFE070), C.rgb(0xB8A0F0))
                for (i in 0 until mw / 7) { val fx = r.nextFloat() * mw; val fy = h2.y(fx) + 3f * u + r.nextFloat() * (H - h2.y(fx)) * 0.6f; q.color(fc[r.nextInt(4)]); q.circle(fx, fy, (0.7f + r.nextFloat() * 0.8f) * u) }
            }
        }
        chim = pts.toFloatArray(); mill = mills.toFloatArray()
        return m
    }

    // ================================================================= animation du décor
    private fun cloud(g: Gfx, x: Float, y: Float, s: Float, col: Int) {
        g.color(col); g.circle(x, y, 7f * s); g.circle(x + 9f * s, y - 4f * s, 9f * s); g.circle(x + 19f * s, y - 1f * s, 7.5f * s); g.circle(x + 27f * s, y + 1f * s, 5.5f * s)
        g.rrect(x - 7f * s, y, x + 32f * s, y + 7f * s, 3.5f * s)
    }

    /** Devant le ciel, derrière les collines : nuages, aurore, étoiles qui scintillent, oiseaux. */
    fun drawBack(g: Gfx, th: Theme, t: Float, W: Int, H: Int, u: Float) {
        val id = th.id
        if (id != 3) {
            val r = Random(11)
            for (i in 0 until 22) {
                val x = r.nextFloat() * W; val y = r.nextFloat().pow(1.5f) * H * (if (id == 2) 0.3f else 0.55f)
                val a = 0.5f + 0.5f * sin(t * (1f + r.nextFloat() * 2f) + i)
                g.color(C.argb((200 * a).toInt(), 255, 255, 240)); Art.crystal(g, x, y, (1.2f + r.nextFloat()) * u * a, 0f, 0.35f * u)
            }
        }
        if (id == 0) { // aurore
            for (k in 0 until 3) {
                val base = H * (0.15f + k * 0.07f); val col = if (k == 1) C.rgb(0x70F0C0) else if (k == 0) C.rgb(0x60E090) else C.rgb(0xA080F0)
                g.linear(0f, base - 30f * u, 0f, base + 50f * u, C.alpha(col, 0.0f), C.alpha(col, 0.0f))
                val steps = 16
                for (i in 0 until steps) {
                    val x0 = W * i / steps.toFloat(); val x1 = W * (i + 1) / steps.toFloat()
                    val y0 = base + sin(x0 * 0.012f / u * 0.6f + t * 0.4f + k) * 14f * u; val y1 = base + sin(x1 * 0.012f / u * 0.6f + t * 0.4f + k) * 14f * u
                    val a = (0.10f + 0.07f * sin(t * 0.7f + i * 0.9f + k * 2f)).coerceAtLeast(0.02f)
                    g.linear(0f, min(y0, y1), 0f, min(y0, y1) + 60f * u, C.alpha(col, a * 1.6f), C.alpha(col, 0f))
                    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x1, y1 + 60f * u); g.lineTo(x0, y0 + 60f * u); g.closePath(); g.fillPath()
                }
            }
        }
        // nuages qui dérivent
        val cc = when (id) { 0 -> C.rgb(0x2D3366); 1 -> C.rgb(0x4A2850); 2 -> C.rgb(0xE08098); else -> C.rgb(0xF6FAFF) }
        for (i in 0 until 4) {
            val sp = (2.2f + i * 0.9f) * u; val s = (0.9f + (i % 3) * 0.35f) * u
            val x = ((i * 0.31f * W + t * sp) % (W + 90f * u)) - 50f * u
            cloud(g, x, H * (0.1f + i * 0.085f), s, cc)
        }
        when (id) {
            1 -> for (i in 0 until 5) { // chauves-souris
                val ph = i * 1.7f; val x = ((t * (14f + i * 3f) * u + i * W * 0.27f) % (W + 60f * u)) - 30f * u
                val y = H * (0.14f + 0.05f * i) + sin(t * 1.3f + ph) * 12f * u; val fl = sin(t * 14f + ph)
                g.color(C.rgb(0x120818)); g.oval(x - 2.4f * u, y - 1.6f * u, x + 2.4f * u, y + 2.2f * u)
                for (sd in intArrayOf(-1, 1)) { g.beginPath(); g.moveTo(sd * 1.5f * u + x, y); g.lineTo(x + sd * 7f * u, y - 4f * u * fl - 1f * u); g.lineTo(x + sd * 5f * u, y + 2.4f * u); g.lineTo(x + sd * 2.5f * u, y + 1.4f * u); g.closePath(); g.fillPath() }
            }
            2, 3 -> for (i in 0 until 3) { // mouettes / oiseaux
                val x = ((t * (11f + i * 4f) * u + i * W * 0.4f) % (W + 60f * u)) - 30f * u
                val y = H * (0.2f + 0.06f * i) + sin(t * 0.9f + i * 2f) * 8f * u; val fl = sin(t * 7f + i * 1.3f) * 3f * u
                g.color(if (id == 2) C.rgb(0x40285A) else C.rgb(0x3A4A6A))
                g.line(x - 6f * u, y + fl, x, y, 1.3f * u); g.line(x, y, x + 6f * u, y + fl, 1.3f * u)
            }
        }
    }

    /** Sur les collines (même défilement) : fumée, lueurs, moulin, phare, mer, bateau, papillons. */
    fun drawMid(g: Gfx, th: Theme, t: Float, H: Int, u: Float, shift: Float) {
        g.save(); g.translate(shift, 0f)
        when (th.id) {
            0 -> {
                var i = 0
                while (i + 1 < chim.size) {
                    val x = chim[i]; val y = chim[i + 1]
                    for (k in 0 until 4) {
                        val p = ((t * 0.35f + k * 0.25f + i * 0.13f) % 1f)
                        g.color(C.alpha(C.rgb(0xC8D0E8), 0.5f * (1f - p))); g.circle(x + sin(p * 5f + i) * 3f * u + p * 6f * u, y - p * 24f * u, (1.4f + p * 3f) * u)
                    }
                    Art.glow(g, x - 8f * u, y + 18f * u, 12f * u, C.rgb(0xFFC060), 0.12f + 0.06f * sin(t * 6f + i * 3f))
                    i += 2
                }
            }
            1 -> {
                var i = 0
                while (i + 1 < chim.size) { Art.glow(g, chim[i], chim[i + 1], 11f * u, C.rgb(0xFFA030), 0.22f + 0.18f * sin(t * 5f + i * 2f)); i += 2 }
                if (mill.size >= 3) blades(g, mill[0], mill[1], mill[2], C.rgb(0x120818), t * 22f, u)
            }
            2 -> {
                // faisceau du phare
                val a = sin(t * 0.7f) * 1.2f
                g.save(); g.translate(lightX, lightY); g.rotate(a * 57.3f)
                g.linear(0f, 0f, -260f * u, 0f, C.argb(90, 255, 240, 150), C.argb(0, 255, 240, 150))
                g.beginPath(); g.moveTo(0f, 0f); g.lineTo(-260f * u, -26f * u); g.lineTo(-260f * u, 26f * u); g.closePath(); g.fillPath(); g.restore()
                Art.glow(g, lightX, lightY, 10f * u, C.rgb(0xFFF0A0), 0.5f + 0.3f * sin(t * 3f))
                // reflets du soleil et vagues
                for (i in 0 until 14) {
                    val yy = seaY + 6f * u + i * 7.5f * u; val ww = (6f + i * 2.2f) * u * (0.6f + 0.4f * sin(t * 1.6f + i))
                    g.color(C.argb((170 - i * 9).coerceAtLeast(20), 255, 225, 150)); g.rrect(sunX - ww, yy, sunX + ww, yy + 1.4f * u, 0.7f * u)
                }
                g.color(C.argb(60, 255, 255, 255))
                for (i in 0 until 9) { val yy = seaY + (10f + i * 14f) * u; val xx = ((i * 83f * u + t * (4f + i) * u) % (mw + 40f * u)) - 20f * u; g.rrect(xx, yy, xx + 22f * u, yy + 1.2f * u, 0.6f * u) }
                // voilier
                val bx = ((t * 3f * u + mw * 0.4f) % (mw * 0.5f)) + mw * 0.3f; val by = seaY + 14f * u + sin(t * 1.2f) * 1.6f * u
                g.save(); g.translate(bx, by); g.rotate(sin(t * 1.1f) * 3f)
                g.color(C.rgb(0x3A2030)); g.beginPath(); g.moveTo(-10f * u, 0f); g.lineTo(10f * u, 0f); g.lineTo(6f * u, 5f * u); g.lineTo(-7f * u, 5f * u); g.closePath(); g.fillPath()
                g.color(C.rgb(0xF8F0E8)); g.beginPath(); g.moveTo(0f, -2f * u); g.lineTo(0f, -22f * u); g.lineTo(9f * u, -3f * u); g.closePath(); g.fillPath()
                g.color(C.rgb(0xE86A5A)); g.beginPath(); g.moveTo(-1f * u, -3f * u); g.lineTo(-1f * u, -17f * u); g.lineTo(-8f * u, -3f * u); g.closePath(); g.fillPath(); g.restore()
            }
            else -> {
                if (mill.size >= 3) blades(g, mill[0], mill[1], mill[2], C.rgb(0xF8F2EA), t * 30f, u)
                // cerf-volant
                val kx = mw * 0.46f + sin(t * 0.6f) * 22f * u; val ky = H * 0.3f + sin(t * 0.9f) * 12f * u
                g.save(); g.translate(kx, ky); g.rotate(sin(t * 1.2f) * 12f)
                g.color(C.rgb(0xF2725A)); g.beginPath(); g.moveTo(0f, -10f * u); g.lineTo(7f * u, 0f); g.lineTo(0f, 12f * u); g.lineTo(-7f * u, 0f); g.closePath(); g.fillPath()
                g.color(C.rgb(0xF2C14E)); g.beginPath(); g.moveTo(0f, -10f * u); g.lineTo(7f * u, 0f); g.lineTo(0f, 0f); g.closePath(); g.fillPath()
                g.color(C.rgb(0xE8E0D0))
                for (k in 0 until 5) { val yy = 12f * u + k * 6f * u; g.circle(sin(t * 3f + k) * 2.5f * u, yy, 1.6f * u) }
                g.restore()
                // papillons
                for (i in 0 until 3) {
                    val bx = mw * (0.3f + 0.2f * i) + sin(t * 0.5f + i * 2f) * 40f * u; val by = H * (0.62f + 0.04f * i) + cos(t * 0.8f + i) * 10f * u
                    val fl = abs(sin(t * 11f + i)) * 4f * u + 0.8f * u; val col = if (i == 1) C.rgb(0xF2C14E) else C.rgb(0xF29AB8)
                    g.color(col); g.oval(bx - fl - 1f * u, by - 3f * u, bx, by + 2f * u); g.oval(bx, by - 3f * u, bx + fl + 1f * u, by + 2f * u)
                    g.color(C.rgb(0x3A2A3A)); g.rect(bx - 0.4f * u, by - 2f * u, bx + 0.4f * u, by + 2.2f * u)
                }
            }
        }
        g.restore()
    }

    // ================================================================= idées accrochées aux icônes
    private fun wood(id: Int) = when (id) { 0 -> C.rgb(0x7A4A30); 1 -> C.rgb(0x4A2A1C); 2 -> C.rgb(0xF2EEE6); else -> C.rgb(0xC08A5A) }
    private fun pane(id: Int) = when (id) { 0 -> C.rgb(0xE0A04A); 1 -> C.rgb(0xD07A24); 2 -> C.rgb(0xA8DCEE); else -> C.rgb(0xCFE8F8) }
    private fun shut(id: Int, i: Int) = when (id) {
        0 -> if (i % 2 == 0) C.rgb(0xB83A3A) else C.rgb(0x2E8A5A)
        1 -> if (i % 2 == 0) C.rgb(0x5A3A8A) else C.rgb(0xC8641C)
        2 -> if (i % 2 == 0) C.rgb(0x2EB8C4) else C.rgb(0xF2725A)
        else -> if (i % 2 == 0) C.rgb(0xF29AB8) else C.rgb(0x7AC47A)
    }

    private fun sled(g: Gfx, x: Float, y: Float, ang: Float, id: Int, u: Float) {
        g.save(); g.translate(x, y); g.rotate(ang)
        when (id) {
            0 -> { g.color(C.rgb(0xC83A3A)); g.rrect(-5f * u, -3f * u, 5f * u, 0.5f * u, 1.2f * u); g.color(C.rgb(0x6A4A30)); g.rect(-6f * u, 0.5f * u, 6f * u, 1.3f * u); g.color(C.rgb(0xFFFFFF)); g.circle(0f, -5f * u, 2.6f * u) }
            1 -> { g.color(C.rgb(0xD9782E)); g.circle(0f, -2.6f * u, 3.2f * u); g.color(C.rgb(0x3A5A20)); g.rect(-0.4f * u, -6.6f * u, 0.4f * u, -5f * u) }
            2 -> { g.color(C.rgb(0xF2C14E)); g.circle(0f, -2.6f * u, 3.4f * u); g.color(C.rgb(0xF2725A)); g.circle(3.2f * u, -2.2f * u, 1.3f * u); g.color(C.rgb(0x203040)); g.circle(1f * u, -3.6f * u, 0.5f * u) }
            else -> { g.color(C.rgb(0xD83A3A)); g.circle(0f, -2.2f * u, 3f * u); g.color(C.rgb(0x203040)); g.circle(-1f * u, -3f * u, 0.5f * u); g.circle(1f * u, -1.5f * u, 0.5f * u); g.circle(1.8f * u, -3.4f * u, 0.5f * u) }
        }
        g.restore()
    }

    private fun bez(a: Float, b: Float, c: Float, d: Float, s: Float): Float { val k = 1f - s; return k * k * k * a + 3f * k * k * s * b + 3f * k * s * s * c + s * s * s * d }

    /**
     * boxes : [gauche, haut, droite, bas] de chaque icône / widget repéré (en pixels écran).
     */
    fun drawExtras(g: Gfx, th: Theme, t: Float, boxes: List<FloatArray>, W: Int, H: Int, u: Float) {
        val id = th.id
        val n = boxes.size
        if (n == 0) return
        val order = ArrayList<Int>(); for (i in 0 until n) order.add(i)
        val bs = boxes
        // marges latérales possibles : on regarde le voisin de la même rangée
        val ml = FloatArray(n) { 7f * u }; val mr = FloatArray(n) { 7f * u }
        val next = IntArray(n) { -1 }; val below = IntArray(n) { -1 }
        for (i in 0 until n) {
            val a = bs[i]; val ah = a[3] - a[1]; var best = 1e9f; var bestV = 1e9f
            for (j in 0 until n) {
                if (j == i) continue
                val b = bs[j]
                if (abs((a[1] + a[3]) - (b[1] + b[3])) < ah) { val gap = b[0] - a[2]; if (gap > -1f && gap < best) { best = gap; next[i] = j } }
                val v = b[1] - a[3]
                if (v > 2f * u && v < ah * 1.3f + 8f * u && abs((a[0] + a[2]) - (b[0] + b[2])) < (a[2] - a[0]) && v < bestV) { bestV = v; below[i] = j }
            }
            if (next[i] >= 0) { val gp = bs[next[i]][0] - a[2]; val m = min(7f * u, max(0f, gp) * 0.38f); mr[i] = min(mr[i], m); ml[next[i]] = min(ml[next[i]], m) }
        }
        for (i in 0 until n) {
            val a = bs[i]; val w = a[2] - a[0]; val h = a[3] - a[1]
            if (w < 14f * u || h < 14f * u) continue
            val widget = w > 110f * u || h > 80f * u
            val night = id < 2
            // halo de lumière
            if (night) { val fl = 0.85f + 0.15f * sin(t * 2.2f + i * 1.7f); Art.glow(g, (a[0] + a[2]) / 2, (a[1] + a[3]) / 2, max(w, h) * 0.85f, C.rgb(0xFFC060), 0.22f * fl) }
            // fenêtre : cadre, vitre, volets, rebord
            val m = 2.4f * u; val wd = wood(id)
            val x0 = a[0] - m; val x1 = a[2] + m; val y0 = a[1] - m * 0.6f; val y1 = a[3] + m
            if (!widget) {
                g.color(shut(id, i))
                if (ml[i] > 2.5f * u) { g.rrect(x0 - ml[i], y0 - 0.5f * u, x0 - 0.4f * u, y1 + 0.5f * u, 0.8f * u); g.color(C.alpha(C.rgb(0x000000), 0.18f)); for (k in 1 until 5) g.rect(x0 - ml[i] + 0.6f * u, y0 + (y1 - y0) * k / 5f, x0 - 1f * u, y0 + (y1 - y0) * k / 5f + 0.7f * u); g.color(shut(id, i)) }
                if (mr[i] > 2.5f * u) { g.rrect(x1 + 0.4f * u, y0 - 0.5f * u, x1 + mr[i], y1 + 0.5f * u, 0.8f * u); g.color(C.alpha(C.rgb(0x000000), 0.18f)); for (k in 1 until 5) g.rect(x1 + 1f * u, y0 + (y1 - y0) * k / 5f, x1 + mr[i] - 0.6f * u, y0 + (y1 - y0) * k / 5f + 0.7f * u) }
            }
            g.color(wd); g.rrect(x0, y0, x1, y1, 3f * u)
            g.linear(0f, y0, 0f, y1, C.mix(pane(id), -1, 0.15f), pane(id)); g.rrect(x0 + m * 0.8f, y0 + m * 0.8f, x1 - m * 0.8f, y1 - m * 0.8f, 2.4f * u)
            // rebord + décor de saison
            g.color(C.mix(wd, -1, 0.2f)); g.rrect(x0 - 3f * u, y1 - 0.5f * u, x1 + 3f * u, y1 + 2.6f * u, 1f * u)
            val sw0 = x0; val sw1 = x1; val sy = y1 + 2.6f * u
            when (id) {
                0 -> {
                    g.color(C.argb(235, 245, 248, 255)); g.rrect(x0 - 3f * u, y1 + 0.4f * u, x1 + 3f * u, y1 + 2.2f * u, 1f * u)
                    var k = x0 - 1f * u; var j = 0
                    while (k < x1 + 1f * u) { val len = (3f + ((i * 7 + j * 5) % 6)) * u; g.color(C.argb(225, 200, 225, 250)); g.beginPath(); g.moveTo(k, sy); g.lineTo(k + 1.6f * u, sy); g.lineTo(k + 0.8f * u, sy + len); g.closePath(); g.fillPath(); k += 5.2f * u; j++ }
                }
                1 -> {
                    if (i % 2 == 0) { val px = x0 + (x1 - x0) * 0.3f; g.color(C.rgb(0xE0701C)); g.oval(px - 4.4f * u, y1 - 3.4f * u, px + 4.4f * u, y1 + 0.4f * u); g.color(C.rgb(0x3A5A20)); g.rect(px - 0.5f * u, y1 - 5.2f * u, px + 0.5f * u, y1 - 3f * u) }
                    g.color(C.argb(150, 235, 235, 235)); g.line(x0, y0, x0 + 9f * u, y0 + 9f * u, 0.5f * u); g.line(x0, y0, x0 + 11f * u, y0 + 3f * u, 0.5f * u); g.line(x0, y0, x0 + 3f * u, y0 + 11f * u, 0.5f * u)
                    g.arc(x0, y0, 4f * u, 0f, 90f, 0.5f * u); g.arc(x0, y0, 7f * u, 0f, 90f, 0.5f * u)
                    g.color(C.argb(200, 20, 10, 20)); val sx = x0 + 9f * u + sin(t * 1.4f + i) * 1f * u; g.circle(sx, y0 + 9f * u + 1.5f * u, 1.1f * u)
                }
                2 -> {
                    if (i % 2 == 0) { g.color(C.rgb(0xF2725A)); g.circle(x1 - 6f * u, y1 - 2.4f * u, 2.6f * u); g.color(C.rgb(0xFFFFFF)); g.rect(x1 - 7f * u, y1 - 5f * u, x1 - 5f * u, y1 - 0.2f * u); g.color(C.rgb(0x2EB8C4)); g.circle(x1 - 6f * u, y1 - 2.4f * u, 1.1f * u) }
                    else { g.color(C.rgb(0xF2A63A)); Art.star5(g, x0 + 7f * u, y1 - 1.6f * u, 3.2f * u, 18f) }
                    g.color(C.rgb(0xFFE8B0)); for (k in 0 until 3) g.circle(x0 + 2f * u + k * 4.4f * u, y1 + 1f * u, 0.9f * u)
                }
                else -> {
                    g.color(C.rgb(0x8A5A34)); g.rrect(x0 - 1f * u, y1 - 2.2f * u, x1 + 1f * u, y1 + 0.8f * u, 0.8f * u)
                    val fc = intArrayOf(C.rgb(0xF29AB8), C.rgb(0xFFE070), C.rgb(0xFFFFFF), C.rgb(0xB8A0F0))
                    var k = x0 + 1.5f * u; var j = 0
                    while (k < x1) { val sway = sin(t * 1.8f + j + i) * 0.7f * u; g.color(C.rgb(0x3A8A3A)); g.line(k, y1 - 2f * u, k + sway, y1 - 6f * u, 0.8f * u); g.color(fc[(i + j) % 4]); g.circle(k + sway, y1 - 6.6f * u, 1.7f * u); k += 4.2f * u; j++ }
                }
            }
            if (sw1 < sw0) continue
        }
        // guirlandes entre voisines d'une même rangée
        for (i in 0 until n) {
            val j = next[i]; if (j < 0) continue
            val a = bs[i]; val b = bs[j]
            val gx0 = a[2] + mr[i] * 0.2f; val gx1 = b[0] - ml[j] * 0.2f
            val span = gx1 - gx0
            if (span < 8f * u || span > W * 0.4f) continue
            val y0 = a[1] + (a[3] - a[1]) * 0.12f; val y1 = b[1] + (b[3] - b[1]) * 0.12f
            val sag = min(10f * u, span * 0.3f + 2f * u)
            g.color(C.argb(200, 40, 30, 30)); g.beginPath(); g.moveTo(gx0, y0); g.quadTo((gx0 + gx1) / 2, (y0 + y1) / 2 + sag * 2f, gx1, y1); g.strokePath(0.6f * u)
            val cnt = max(2, (span / (6.5f * u)).toInt())
            for (k in 1..cnt) {
                val s = k / (cnt + 1f); val x = bez(gx0, gx0 * 0.5f + gx1 * 0.5f, gx0 * 0.5f + gx1 * 0.5f, gx1, s)
                val yy = (1f - s) * (1f - s) * y0 + 2f * (1f - s) * s * ((y0 + y1) / 2 + sag * 2f) + s * s * y1
                when (id) {
                    0 -> { val on = ((t * 2f + k + i) % 3f) < 1.5f; val c = intArrayOf(C.rgb(0xFF4A4A), C.rgb(0xFFD060), C.rgb(0x60E080), C.rgb(0x60A8FF))[(k + i) % 4]; g.color(C.alpha(c, if (on) 1f else 0.45f)); g.circle(x, yy + 1.4f * u, 1.3f * u); if (on) Art.glow(g, x, yy + 1.4f * u, 4.4f * u, c, 0.4f) }
                    1 -> { g.color(if ((k + i) % 2 == 0) C.rgb(0xD9782E) else C.rgb(0xC0392B)); g.oval(x - 1.8f * u, yy, x + 1.8f * u, yy + 4.2f * u) }
                    2 -> { g.color(intArrayOf(C.rgb(0xF2725A), C.rgb(0x2EB8C4), C.rgb(0xF2C14E), C.rgb(0x7A5AF2))[(k + i) % 4]); g.beginPath(); g.moveTo(x - 2f * u, yy); g.lineTo(x + 2f * u, yy); g.lineTo(x, yy + 4.6f * u); g.closePath(); g.fillPath() }
                    else -> { val c = intArrayOf(C.rgb(0xF29AB8), C.rgb(0xFFE070), C.rgb(0xFFFFFF))[(k + i) % 3]; g.color(C.rgb(0x4AA04A)); g.oval(x - 3f * u, yy - 0.6f * u, x - 0.6f * u, yy + 1.2f * u); g.color(c); g.circle(x, yy + 0.8f * u, 1.6f * u) }
                }
            }
        }
        // toboggans : d'une icône à celle de la rangée du dessous
        for (i in 0 until n) {
            val j = below[i]; if (j < 0 || (i * 5 + 1) % 3 != 0) continue
            val a = bs[i]; val b = bs[j]
            val sx = a[2] + mr[i] * 0.4f + 1f * u; val sy = a[1] + (a[3] - a[1]) * 0.5f
            val ex = min(b[2] - 4f * u, sx + 9f * u); val ey = b[1] - 0.5f * u
            if (ey - sy < 10f * u) continue
            val c1x = sx + 18f * u; val c1y = sy + (ey - sy) * 0.15f; val c2x = ex + 14f * u; val c2y = ey - (ey - sy) * 0.15f
            val chute = when (id) { 0 -> C.rgb(0x8AB8E8); 1 -> C.rgb(0x8A5A34); 2 -> C.rgb(0x2EB8C4); else -> C.rgb(0x7AC47A) }
            val steps = 14
            g.color(C.mix(chute, -16777216, 0.45f)); g.beginPath(); g.moveTo(sx, sy)
            g.cubicTo(c1x, c1y, c2x, c2y, ex, ey); g.strokePath(5f * u)
            g.color(chute); g.beginPath(); g.moveTo(sx, sy); g.cubicTo(c1x, c1y, c2x, c2y, ex, ey); g.strokePath(3.2f * u)
            g.color(C.alpha(C.rgb(0xFFFFFF), 0.5f)); g.beginPath(); g.moveTo(sx - 0.6f * u, sy); g.cubicTo(c1x - 0.6f * u, c1y, c2x - 0.6f * u, c2y, ex - 0.6f * u, ey); g.strokePath(0.8f * u)
            g.color(C.mix(wood(id), -16777216, 0.2f)); g.rect(sx - 2.6f * u, sy - 1f * u, sx + 3f * u, sy + 1.4f * u)   // départ
            val per = 4.2f; val ph = ((t + i * 0.9f) % per) / per
            if (ph < 0.62f) {
                val s = ph / 0.62f; val e = s * s * 0.5f + s * 0.5f
                val px = bez(sx, c1x, c2x, ex, e); val py = bez(sy, c1y, c2y, ey, e)
                val s2 = min(1f, e + 0.03f); val ang = atan2(bez(sy, c1y, c2y, ey, s2) - py, bez(sx, c1x, c2x, ex, s2) - px) * 57.3f * 0.6f
                sled(g, px, py - 1.5f * u, ang, id, u)
            }
            if (steps < 0) break
        }
    }
}
