package fr.neigedebureau.android

import kotlin.math.*

/** Tous les petits dessins vectoriels de la scène (style « dessin animé » de la version PC). */
object Art {
    private val SHADOW = C.argb(46, 10, 20, 40)
    val SNOW = C.rgb(0xFFFFFF)
    val SNOW_SHADE = C.rgb(0xCFE0F2)
    private val SKIN = C.rgb(0xF7D2B6)
    private val CHEEK = C.argb(150, 255, 128, 140)
    private val EYE = C.rgb(0x2B2440)

    fun shadow(g: Gfx, x: Float, y: Float, rx: Float, ry: Float) {
        g.color(SHADOW); g.oval(x - rx, y - ry, x + rx, y + ry)
    }

    /** Boule ombrée avec reflet. */
    fun ball(g: Gfx, cx: Float, cy: Float, r: Float, light: Int, dark: Int) {
        g.radial(cx - r * 0.35f, cy - r * 0.4f, r * 1.45f, light, dark); g.circle(cx, cy, r)
        g.color(C.argb(150, 255, 255, 255)); g.circle(cx - r * 0.38f, cy - r * 0.42f, r * 0.2f)
    }

    fun glow(g: Gfx, cx: Float, cy: Float, r: Float, c: Int, a: Float) {
        g.radial(cx, cy, r, C.alpha(c, a), C.alpha(c, 0f)); g.circle(cx, cy, r)
    }

    fun star5(g: Gfx, cx: Float, cy: Float, r: Float, rot: Float = 0f) {
        g.beginPath()
        for (i in 0 until 10) {
            val a = (rot - 90f + i * 36f) * PI.toFloat() / 180f
            val rr = if (i % 2 == 0) r else r * 0.45f
            val x = cx + cos(a) * rr; val y = cy + sin(a) * rr
            if (i == 0) g.moveTo(x, y) else g.lineTo(x, y)
        }
        g.closePath(); g.fillPath()
    }

    fun heart(g: Gfx, cx: Float, cy: Float, s: Float) {
        g.beginPath()
        g.moveTo(cx, cy + s * 0.9f)
        g.cubicTo(cx - s * 1.3f, cy, cx - s * 0.7f, cy - s * 1.0f, cx, cy - s * 0.35f)
        g.cubicTo(cx + s * 0.7f, cy - s * 1.0f, cx + s * 1.3f, cy, cx, cy + s * 0.9f)
        g.closePath(); g.fillPath()
    }

    fun crystal(g: Gfx, cx: Float, cy: Float, r: Float, rot: Float, w: Float) {
        for (i in 0 until 3) {
            val a = (rot + i * 60f) * PI.toFloat() / 180f
            val dx = cos(a) * r; val dy = sin(a) * r
            g.line(cx - dx, cy - dy, cx + dx, cy + dy, w)
        }
    }

    // ------------------------------------------------------------------ lutins
    class ElfPose {
        var dir = 1                // 1 = regarde à droite
        var walk = 0f              // phase de marche (radians), < 0 = immobile
        var crouch = 0f            // 0..1 (accroupi derrière la muraille)
        var armL = 0f; var armR = 0f   // angle des bras (0 = le long du corps, 1 = levé)
        var sit = false            // assis au bord, jambes dans le vide
        var eyesClosed = false
        var snowFace = 0f          // boule reçue en pleine figure
        var squash = 0f            // tassement à l'atterrissage
        var hatTilt = 0f
        var holdBall = false
        var surprised = false
        var tool = 0               // 0 rien, 1 pelle
        var cup = false            // tient sa tasse de chocolat
        var noHat = false          // bonnet envolé
        var item = 0               // 0 rien, 1 longue-vue, 2 brochette de chamallow
        var toast = 0f             // cuisson du chamallow (0..1)
        var tongue = false         // langue sortie pour attraper les flocons
    }

    /** Lutin, pieds en (x, y). s = taille d'une unité. */
    fun elf(g: Gfx, x: Float, y: Float, s: Float, coat: Int, hat: Int, themeHat: Int, p: ElfPose, t: Float) {
        val d = p.dir.toFloat()
        val sq = 1f - p.squash * 0.25f
        val legH = if (p.sit) 0f else 5f * s * (1f - p.crouch * 0.55f) * sq
        val hip = y - legH
        if (!p.sit) shadow(g, x, y, 6f * s, 1.4f * s)
        val boot = C.rgb(0x5A3A28); val leg = C.mix(coat, C.rgb(0x203018), 0.55f)
        // jambes
        if (p.sit) {
            val sw = sin(t * 3f) * 1.6f * s
            g.color(leg); g.line(x - 2f * s, y, x - 2.4f * s + sw, y + 5f * s, 2.3f * s); g.line(x + 2f * s, y, x + 2.4f * s - sw, y + 5f * s, 2.3f * s)
            g.color(boot); g.oval(x - 4.4f * s + sw, y + 4.6f * s, x - 0.6f * s + sw, y + 6.6f * s); g.oval(x + 0.6f * s - sw, y + 4.6f * s, x + 4.4f * s - sw, y + 6.6f * s)
        } else {
            val a = if (p.walk >= 0f) sin(p.walk) * 2.2f * s else 0f
            g.color(leg)
            g.line(x - 1.8f * s, hip, x - 1.8f * s + a, y - 1f * s, 2.3f * s)
            g.line(x + 1.8f * s, hip, x + 1.8f * s - a, y - 1f * s, 2.3f * s)
            g.color(boot)
            g.oval(x - 1.8f * s + a - 1.6f * s + d * 0.6f * s, y - 2f * s, x - 1.8f * s + a + 1.6f * s + d * 0.9f * s, y + 0.3f * s)
            g.oval(x + 1.8f * s - a - 1.6f * s + d * 0.6f * s, y - 2f * s, x + 1.8f * s - a + 1.6f * s + d * 0.9f * s, y + 0.3f * s)
        }
        // corps
        val bodyB = hip + 0.6f * s; val bodyT = bodyB - 7.6f * s * sq
        g.linear(x, bodyT, x, bodyB, C.mix(coat, -1, 0.15f), C.mix(coat, C.rgb(0), 0.2f))
        g.rrect(x - 4.4f * s, bodyT, x + 4.4f * s, bodyB, 2.6f * s)
        g.color(C.rgb(0x2A2020)); g.rect(x - 4.4f * s, bodyB - 3.1f * s, x + 4.4f * s, bodyB - 2.0f * s)
        g.color(C.rgb(0xF2C14E)); g.rect(x - 0.9f * s, bodyB - 3.3f * s, x + 0.9f * s, bodyB - 1.8f * s)
        g.color(C.rgb(0xFFFFFF)); g.rrect(x - 4.6f * s, bodyB - 0.9f * s, x + 4.6f * s, bodyB + 0.6f * s, 0.7f * s)
        // bras
        val sh = bodyT + 1.8f * s
        fun arm(side: Float, lift: Float) {
            val ang = (20f + lift * 140f) * PI.toFloat() / 180f
            val hx = x + side * (4f * s + sin(ang) * 4.6f * s); val hy = sh + cos(ang) * 4.6f * s
            g.color(C.mix(coat, C.rgb(0), 0.12f)); g.line(x + side * 3.6f * s, sh, hx, hy, 2.2f * s)
            g.color(hat); g.circle(hx, hy, 1.35f * s)
            if (p.holdBall && side == d) { g.color(SNOW); g.circle(hx, hy - 1.6f * s, 1.5f * s) }
            if (p.cup && side == d) mug(g, hx + d * 0.6f * s, hy + 0.4f * s, s * 0.8f, t, C.rgb(0xE84A5F), false)
        }
        arm(-1f, p.armL); arm(1f, p.armR)
        if (p.tool == 1) { g.color(C.rgb(0x8B5A2B)); g.line(x + d * 5f * s, sh + 1f * s, x + d * 8f * s, y - 1f * s, 0.9f * s); g.color(C.rgb(0xA8B8C8)); g.oval(x + d * 7f * s, y - 2.4f * s, x + d * 9.5f * s, y) }
        if (p.item == 1) {   // longue-vue pointée vers le ciel
            g.color(C.rgb(0xC9952E)); g.line(x + d * 2.5f * s, sh + 1.2f * s, x + d * 9f * s, sh - 8f * s, 2.0f * s)
            g.color(C.rgb(0x8A6A2A)); g.line(x + d * 8.2f * s, sh - 6.9f * s, x + d * 10.4f * s, sh - 10f * s, 2.8f * s)
            g.color(C.rgb(0xBFE8FF)); g.circle(x + d * 10.5f * s, sh - 10.2f * s, 1.0f * s)
        }
        if (p.item == 2) {   // brochette de chamallow
            val ex2 = x + d * 14f * s; val ey2 = sh + 4.5f * s
            g.color(C.rgb(0x8B5A2B)); g.line(x + d * 3.5f * s, sh + 2.2f * s, ex2, ey2, 0.9f * s)
            val tc = C.mix(C.rgb(0xFFFFFF), C.rgb(0xC98A3A), p.toast.coerceIn(0f, 1f))
            g.color(if (p.toast > 1f) C.rgb(0x3A2A20) else tc); g.oval(ex2 - 2.3f * s, ey2 - 1.8f * s, ex2 + 2.3f * s, ey2 + 1.8f * s)
        }
        // tête
        val hy = bodyT - 3.6f * s
        g.color(SKIN); g.circle(x - 4.1f * s, hy + 0.3f * s, 1.3f * s); g.circle(x + 4.1f * s, hy + 0.3f * s, 1.3f * s)
        ball(g, x, hy, 4.2f * s, C.rgb(0xFFE6D2), SKIN)
        g.color(CHEEK); g.circle(x - 2.4f * s + d * 0.6f * s, hy + 1.2f * s, 1.0f * s); g.circle(x + 2.4f * s + d * 0.6f * s, hy + 1.2f * s, 1.0f * s)
        val ex = d * 0.8f * s
        g.color(EYE)
        if (p.eyesClosed) {
            g.arc(x - 1.5f * s + ex, hy - 0.4f * s, 0.8f * s, 20f, 140f, 0.55f * s); g.arc(x + 1.5f * s + ex, hy - 0.4f * s, 0.8f * s, 20f, 140f, 0.55f * s)
        } else if (p.surprised) {
            g.circle(x - 1.5f * s + ex, hy - 0.2f * s, 0.85f * s); g.circle(x + 1.5f * s + ex, hy - 0.2f * s, 0.85f * s)
            g.circle(x + ex, hy + 2f * s, 0.7f * s)
        } else {
            g.circle(x - 1.5f * s + ex, hy - 0.2f * s, 0.6f * s); g.circle(x + 1.5f * s + ex, hy - 0.2f * s, 0.6f * s)
            g.arc(x + ex, hy + 1.0f * s, 1.1f * s, 30f, 120f, 0.5f * s)
        }
        g.color(C.rgb(0xF2A48A)); g.circle(x + d * 1.4f * s + ex * 0.3f, hy + 0.6f * s, 0.75f * s)
        if (p.tongue) {
            g.color(C.rgb(0x7A2A3A)); g.oval(x + ex - 1.1f * s, hy + 1.5f * s, x + ex + 1.1f * s, hy + 3.5f * s)
            g.color(C.rgb(0xF27A8A)); g.oval(x + ex - 0.7f * s, hy + 2.5f * s, x + ex + 0.7f * s, hy + 3.7f * s)
        }
        if (p.snowFace > 0f) {
            val a = p.snowFace.coerceAtMost(1f)
            g.color(C.alpha(SNOW, a)); g.circle(x + ex, hy + 0.4f * s, 3.0f * s)
            g.circle(x + ex - 2f * s, hy + 1.8f * s, 1.4f * s); g.circle(x + ex + 2.2f * s, hy - 1f * s, 1.3f * s)
        }
        // chapeau selon le thème
        if (!p.noHat) { g.save(); g.translate(x, hy - 2.6f * s); g.rotate(p.hatTilt); hatShape(g, s, d, hat, themeHat); g.restore() }
    }

    /** Le bonnet seul, dessiné autour de l'origine (utilisé quand il s'envole). */
    fun hatShape(g: Gfx, s: Float, d: Float, hat: Int, themeHat: Int) {
        when (themeHat) {
            1 -> { // sorcier
                g.color(C.rgb(0x4B2A6B)); g.oval(-6.5f * s, -1.2f * s, 6.5f * s, 1.4f * s)
                g.beginPath(); g.moveTo(-3.8f * s, 0f); g.quadTo(-1f * s, -6f * s, -d * 3f * s, -10f * s); g.quadTo(1.5f * s, -5f * s, 3.8f * s, 0f); g.closePath(); g.fillPath()
                g.color(C.rgb(0xF29A2E)); g.rect(-3.6f * s, -1.8f * s, 3.6f * s, -0.6f * s)
            }
            2 -> { // paille + lunettes
                g.color(C.rgb(0xE8C66A)); g.oval(-6.8f * s, -1.3f * s, 6.8f * s, 1.3f * s)
                g.oval(-3.6f * s, -4.6f * s, 3.6f * s, 0.6f * s)
                g.color(C.rgb(0xD9534F)); g.rect(-3.5f * s, -1.6f * s, 3.5f * s, -0.6f * s)
                g.color(C.rgb(0x1E1E28)); g.rrect(-3.2f * s + d * 0.8f * s, 2.0f * s, -0.4f * s + d * 0.8f * s, 3.4f * s, 0.6f * s); g.rrect(0.4f * s + d * 0.8f * s, 2.0f * s, 3.2f * s + d * 0.8f * s, 3.4f * s, 0.6f * s)
            }
            3 -> { // oreilles de lapin
                g.color(C.rgb(0xFFFFFF)); g.oval(-3.4f * s, -9.5f * s, -0.8f * s, 0.5f * s); g.oval(0.8f * s, -9.5f * s, 3.4f * s, 0.5f * s)
                g.color(C.rgb(0xF7A9C4)); g.oval(-2.7f * s, -8.3f * s, -1.5f * s, -1f * s); g.oval(1.5f * s, -8.3f * s, 2.7f * s, -1f * s)
                g.color(C.rgb(0xE88AAE)); g.rrect(-4f * s, -0.6f * s, 4f * s, 0.6f * s, 0.6f * s)
            }
            else -> { // bonnet de lutin
                g.color(hat)
                g.beginPath(); g.moveTo(-4.5f * s, 0.6f * s)
                g.cubicTo(-3.5f * s, -5f * s, -d * 2f * s, -8f * s, -d * 6.5f * s, -6.5f * s)
                g.cubicTo(-d * 1f * s, -5.5f * s, 2.5f * s, -4f * s, 4.5f * s, 0.6f * s); g.closePath(); g.fillPath()
                g.color(SNOW); g.rrect(-4.9f * s, -0.6f * s, 4.9f * s, 1.3f * s, 0.9f * s)
                ball(g, -d * 6.6f * s, -6.5f * s, 1.4f * s, SNOW, SNOW_SHADE)
            }
        }
    }

    fun hatOnly(g: Gfx, x: Float, y: Float, s: Float, d: Float, rot: Float, hat: Int, themeHat: Int) {
        g.save(); g.translate(x, y); g.rotate(rot); hatShape(g, s, d, hat, themeHat); g.restore()
    }

    // ------------------------------------------------------------------ bulles
    /** Bulle de dialogue au-dessus de (x, y). kind : 0 cœur, 1 note, 2 étoile, 3 cadeau, 4 flocon, 5 « ! », 6 « ? », 7 « Zzz », 8 « haha », 9 boule */
    fun bubble(g: Gfx, x: Float, y: Float, s: Float, kind: Int, a: Float) {
        if (a <= 0f) return
        val w = if (kind >= 7 && kind != 9) 13f * s else 8f * s; val h = 7f * s
        val bx = x - w / 2; val by = y - h - 2.5f * s
        g.color(C.alpha(C.argb(60, 0, 0, 0), a)); g.rrect(bx + 0.4f * s, by + 0.6f * s, bx + w + 0.4f * s, by + h + 0.6f * s, 3f * s)
        g.color(C.alpha(SNOW, a)); g.rrect(bx, by, bx + w, by + h, 3f * s)
        g.beginPath(); g.moveTo(x - 1.4f * s, by + h - 0.2f * s); g.lineTo(x, by + h + 2.2f * s); g.lineTo(x + 1.6f * s, by + h - 0.2f * s); g.closePath(); g.fillPath()
        val cx = x; val cy = by + h / 2
        when (kind) {
            0 -> { g.color(C.alpha(C.rgb(0xE8466A), a)); heart(g, cx, cy, 2.3f * s) }
            1 -> { g.color(C.alpha(C.rgb(0x3D5AFE), a)); g.circle(cx - 1f * s, cy + 1.5f * s, 1.2f * s); g.line(cx + 0.1f * s, cy + 1.4f * s, cx + 0.1f * s, cy - 2.4f * s, 0.6f * s); g.line(cx + 0.1f * s, cy - 2.4f * s, cx + 2f * s, cy - 1.4f * s, 0.6f * s) }
            2 -> { g.color(C.alpha(C.rgb(0xF5B700), a)); star5(g, cx, cy, 2.8f * s) }
            3 -> { g.color(C.alpha(C.rgb(0xD83A3A), a)); g.rect(cx - 2.3f * s, cy - 1.6f * s, cx + 2.3f * s, cy + 2.4f * s); g.color(C.alpha(C.rgb(0x2E9E5B), a)); g.rect(cx - 0.5f * s, cy - 1.6f * s, cx + 0.5f * s, cy + 2.4f * s); g.rect(cx - 2.6f * s, cy - 2.3f * s, cx + 2.6f * s, cy - 1.3f * s) }
            4 -> { g.color(C.alpha(C.rgb(0x5AA9E6), a)); crystal(g, cx, cy, 2.6f * s, 0f, 0.6f * s) }
            9 -> { ball(g, cx, cy, 2f * s, SNOW, SNOW_SHADE) }
            else -> {
                val txt = when (kind) { 5 -> "!"; 6 -> "?"; 7 -> "Zzz"; 10 -> "miam"; 11 -> "Ahh"; else -> "haha" }
                g.color(C.alpha(C.rgb(0x2B2440), a)); g.text(txt, cx, cy + 1.8f * s, 5f * s)
            }
        }
    }

    // ------------------------------------------------------------------ lits
    /** Lit vu de côté : tête à gauche (oreiller), pieds à droite. y = sol. Longueur ≈ 32 s. */
    fun bed(g: Gfx, x: Float, y: Float, s: Float, wood: Int, sheet: Int, a: Float) {
        if (a <= 0f) return
        shadow(g, x, y, 17f * s, 1.3f * s)
        g.color(C.alpha(wood, a))
        g.rrect(x - 16.6f * s, y - 12f * s, x - 14.4f * s, y, 0.8f * s)                  // tête de lit
        g.rrect(x + 14.4f * s, y - 8.6f * s, x + 16.4f * s, y, 0.8f * s)                  // pied de lit
        g.rect(x - 15f * s, y - 5.2f * s, x + 15f * s, y - 3.4f * s)                      // sommier
        g.color(C.alpha(C.mix(wood, C.rgb(0), 0.25f), a)); g.rect(x - 14.4f * s, y - 3.4f * s, x - 13f * s, y); g.rect(x + 13f * s, y - 3.4f * s, x + 14.4f * s, y)
        g.color(C.alpha(sheet, a)); g.rrect(x - 14.4f * s, y - 8.3f * s, x + 14.4f * s, y - 5.2f * s, 1.2f * s)   // matelas
        g.color(C.alpha(C.rgb(0xFFFFFF), a)); g.rrect(x - 13.5f * s, y - 10.8f * s, x - 5.5f * s, y - 7.8f * s, 1.8f * s) // oreiller
        g.color(C.alpha(C.argb(60, 120, 140, 190), a)); g.line(x - 12.5f * s, y - 9.4f * s, x - 6.5f * s, y - 9.4f * s, 0.3f * s)
    }

    /** Couverture : cover = 0 pliée au pied du lit, 1 remontée sur le dormeur (elle respire un peu). */
    fun blanket(g: Gfx, x: Float, y: Float, s: Float, col: Int, cover: Float, breath: Float, a: Float) {
        if (a <= 0f) return
        val xl = x + 9f * s - cover * 10.5f * s
        val top = y - 8.3f * s - (2.2f + cover * (3.6f + breath)) * s
        g.color(C.alpha(col, a)); g.rrect(xl, top, x + 14.2f * s, y - 5.4f * s, 1.5f * s)
        g.color(C.alpha(C.mix(col, C.rgb(0xFFFFFF), 0.5f), a)); g.rect(xl + 0.4f * s, top + 0.5f * s, xl + 1.6f * s, y - 6f * s)
        var xx = xl + 4.5f * s; while (xx < x + 13f * s) { g.line(xx, top + 0.9f * s, xx, y - 6.1f * s, 0.35f * s); xx += 4f * s }
    }

    fun nightLamp(g: Gfx, x: Float, y: Float, s: Float, on: Float, a: Float) {
        if (a <= 0f) return
        g.color(C.alpha(C.rgb(0x6B4A2A), a)); g.rect(x - 0.4f * s, y - 7f * s, x + 0.4f * s, y)
        g.color(C.alpha(C.mix(C.rgb(0xD9C8A0), C.rgb(0xFFE08A), on), a)); g.beginPath(); g.moveTo(x - 2f * s, y - 6.8f * s); g.lineTo(x + 2f * s, y - 6.8f * s); g.lineTo(x + 1.2f * s, y - 9.6f * s); g.lineTo(x - 1.2f * s, y - 9.6f * s); g.closePath(); g.fillPath()
        if (on > 0f) glow(g, x, y - 8f * s, 9f * s, C.rgb(0xFFD27A), 0.28f * on * a)
    }

    // ------------------------------------------------------------------ feu de camp et empreinte d'ange
    fun campfire(g: Gfx, x: Float, y: Float, s: Float, t: Float, a: Float) {
        if (a <= 0f) return
        glow(g, x, y - 6f * s, 30f * s, C.rgb(0xFF9A3A), 0.30f * a)
        shadow(g, x, y, 8f * s, 1.3f * s)
        g.color(C.alpha(C.rgb(0x6B3F1E), a)); g.line(x - 6f * s, y - 0.8f * s, x + 4f * s, y - 3.8f * s, 1.9f * s); g.line(x + 6f * s, y - 0.8f * s, x - 4f * s, y - 3.8f * s, 1.9f * s)
        g.color(C.alpha(C.rgb(0x4A2A12), a)); g.circle(x - 6f * s, y - 0.8f * s, 0.95f * s); g.circle(x + 6f * s, y - 0.8f * s, 0.95f * s)
        for (k in 0 until 3) {
            val f = 0.8f + 0.25f * sin(t * (9f + k * 3f) + k * 2f); val w = (4.6f - k * 1.3f) * s; val h = (10f - k * 2.6f) * s * f
            val c = intArrayOf(C.rgb(0xE8452C), C.rgb(0xFF9A2E), C.rgb(0xFFE27A))[k]
            val sw = sin(t * 7f + k) * 0.9f * s
            g.color(C.alpha(c, a))
            g.beginPath(); g.moveTo(x - w, y - 2.2f * s); g.quadTo(x - w * 0.9f + sw, y - h * 0.55f, x + sw * 1.6f, y - h - 2.2f * s); g.quadTo(x + w * 0.9f + sw, y - h * 0.55f, x + w, y - 2.2f * s); g.quadTo(x, y + 0.2f * s, x - w, y - 2.2f * s); g.closePath(); g.fillPath()
        }
    }

    // ------------------------------------------------------------------ petit-déjeuner
    fun mug(g: Gfx, x: Float, y: Float, s: Float, t: Float, col: Int, steam: Boolean) {
        g.color(col); g.rrect(x - 1.6f * s, y - 3.2f * s, x + 1.6f * s, y, 0.6f * s)
        g.arc(x + 1.7f * s, y - 1.6f * s, 0.9f * s, -90f, 180f, 0.5f * s)
        g.color(C.rgb(0x6B3A1A)); g.oval(x - 1.4f * s, y - 3.5f * s, x + 1.4f * s, y - 2.7f * s)
        if (steam) for (k in 0..1) {
            val ph = (t * 0.7f + k * 0.5f) % 1f
            g.color(C.argb((140 * (1f - ph)).toInt(), 255, 255, 255))
            val sx = x + (k - 0.5f) * 1.2f * s + sin(t * 3f + k) * 0.6f * s; val sy = y - 4f * s - ph * 5f * s
            g.arc(sx, sy, 0.9f * s, 90f, 180f, 0.35f * s)
        }
    }

    fun croissant(g: Gfx, x: Float, y: Float, s: Float) {
        g.color(C.rgb(0xF2F2F2)); g.oval(x - 2.6f * s, y - 0.6f * s, x + 2.6f * s, y + 0.4f * s)
        g.color(C.rgb(0xD9922E))
        g.beginPath(); g.moveTo(x - 2.4f * s, y - 0.4f * s); g.quadTo(x, y - 3.4f * s, x + 2.4f * s, y - 0.4f * s); g.quadTo(x, y - 1.6f * s, x - 2.4f * s, y - 0.4f * s); g.closePath(); g.fillPath()
        g.color(C.rgb(0xB06A1E)); g.line(x - 0.8f * s, y - 2.1f * s, x - 0.6f * s, y - 1.2f * s, 0.3f * s); g.line(x + 0.8f * s, y - 2.1f * s, x + 0.6f * s, y - 1.2f * s, 0.3f * s)
    }

    /** Table du petit-déjeuner, nappe à carreaux, vue de face (les lutins sont derrière). */
    fun table(g: Gfx, x: Float, y: Float, s: Float, half: Float, a: Float) {
        if (a <= 0f) return
        val top = y - 11f * s
        g.color(C.alpha(C.rgb(0x8B5A35), a)); g.rect(x - half + 1.5f * s, top, x - half + 3f * s, y); g.rect(x + half - 3f * s, top, x + half - 1.5f * s, y)
        g.color(C.alpha(C.rgb(0xFFFFFF), a)); g.rrect(x - half - 1f * s, top - 0.5f * s, x + half + 1f * s, top + 5.5f * s, 0.8f * s)
        g.color(C.alpha(C.rgb(0xE84A5F), a))
        var cx = x - half - 1f * s; var k = 0
        while (cx < x + half + 1f * s) { if (k % 2 == 0) g.rect(cx, top - 0.5f * s, min(cx + 2.5f * s, x + half + 1f * s), top + 5.5f * s); cx += 2.5f * s; k++ }
        g.color(C.alpha(C.rgb(0xC0303F), a)); g.rect(x - half - 1f * s, top + 4.8f * s, x + half + 1f * s, top + 5.5f * s)
    }

    fun washBowl(g: Gfx, x: Float, y: Float, s: Float, t: Float) {
        g.color(C.rgb(0x8AA8C8)); g.beginPath(); g.moveTo(x - 3.4f * s, y - 2.6f * s); g.lineTo(x + 3.4f * s, y - 2.6f * s); g.quadTo(x + 3f * s, y, x, y); g.quadTo(x - 3f * s, y, x - 3.4f * s, y - 2.6f * s); g.closePath(); g.fillPath()
        g.color(C.rgb(0x9FDcF8)); g.oval(x - 3.1f * s, y - 3.0f * s, x + 3.1f * s, y - 2.2f * s)
    }

    // ------------------------------------------------------------------ constructions
    fun snowman(g: Gfx, x: Float, y: Float, s: Float, prog: Float, t: Float, wave: Float) {
        val p1 = (prog / 0.35f).coerceIn(0f, 1f); val p2 = ((prog - 0.35f) / 0.3f).coerceIn(0f, 1f); val p3 = ((prog - 0.65f) / 0.2f).coerceIn(0f, 1f)
        val deco = ((prog - 0.85f) / 0.15f).coerceIn(0f, 1f)
        shadow(g, x, y, 8f * s * p1 + 1f, 1.6f * s)
        val r1 = 6.5f * s * p1; val r2 = 4.8f * s * p2; val r3 = 3.6f * s * p3
        if (p1 > 0) ball(g, x, y - r1 * 0.95f, r1, SNOW, SNOW_SHADE)
        val y2 = y - r1 * 1.75f - r2 * 0.7f
        if (p2 > 0) {
            // bras en branches
            if (deco > 0) {
                g.color(C.rgb(0x6B4423))
                val wv = sin(t * 8f) * 0.3f * wave
                g.line(x - r2 * 0.9f, y2, x - r2 * 2.0f, y2 - r2 * (0.6f + wv * 2f), 0.7f * s)
                g.line(x + r2 * 0.9f, y2, x + r2 * 2.0f, y2 - r2 * 0.5f, 0.7f * s)
            }
            ball(g, x, y2, r2, SNOW, SNOW_SHADE)
            if (deco > 0) { g.color(C.rgb(0x2B2B33)); g.circle(x, y2 - r2 * 0.3f, 0.55f * s); g.circle(x, y2 + r2 * 0.25f, 0.55f * s) }
        }
        val y3 = y2 - r2 * 0.95f - r3 * 0.8f
        if (p3 > 0) {
            ball(g, x, y3, r3, SNOW, SNOW_SHADE)
            if (deco > 0) {
                g.color(C.alpha(C.rgb(0x2B2440), deco)); g.circle(x - 1.2f * s, y3 - 0.6f * s, 0.5f * s); g.circle(x + 1.2f * s, y3 - 0.6f * s, 0.5f * s)
                g.color(C.alpha(C.rgb(0xF08A24), deco))
                g.beginPath(); g.moveTo(x, y3 + 0.1f * s); g.lineTo(x + 3.6f * s, y3 + 0.7f * s); g.lineTo(x, y3 + 1.1f * s); g.closePath(); g.fillPath()
                g.color(C.alpha(C.rgb(0xD83A3A), deco)); g.rrect(x - r3, y3 + r3 * 0.6f, x + r3, y3 + r3 * 0.6f + 1.4f * s, 0.7f * s)
                g.rect(x + r3 * 0.3f, y3 + r3 * 0.6f, x + r3 * 0.3f + 1.3f * s, y3 + r3 * 0.6f + 4f * s)
                g.color(C.alpha(C.rgb(0x2A2A35), deco)); g.rect(x - r3 * 0.95f, y3 - r3 * 0.85f, x + r3 * 0.95f, y3 - r3 * 0.6f)
                g.rect(x - r3 * 0.62f, y3 - r3 * 0.85f - 3.4f * s, x + r3 * 0.62f, y3 - r3 * 0.7f)
            }
        }
    }

    fun igloo(g: Gfx, x: Float, y: Float, s: Float, prog: Float, lit: Float) {
        val r = 10f * s; val h = r * prog.coerceIn(0.05f, 1f)
        shadow(g, x, y, r * 1.1f, 1.6f * s)
        g.save(); g.translate(x, y); g.scale(1f, h / r)
        g.radial(-r * 0.3f, -r * 0.6f, r * 1.6f, SNOW, SNOW_SHADE)
        g.beginPath(); g.moveTo(-r, 0f); g.cubicTo(-r, -r * 1.33f, r, -r * 1.33f, r, 0f); g.closePath(); g.fillPath()
        g.color(C.argb(70, 120, 150, 190))
        for (k in 1..3) { val yy = -r * k * 0.26f; val ww = r * sqrt(1f - (k * 0.26f) * (k * 0.26f) * 0.8f); g.line(-ww * 0.95f, yy, ww * 0.95f, yy, 0.35f * s) }
        g.restore()
        if (prog > 0.9f) {
            g.color(C.rgb(0x9FB6D0)); g.rrect(x + r * 0.15f, y - 5.2f * s, x + r * 0.75f, y + 0.2f * s, 2.6f * s)
            g.color(C.mix(C.rgb(0x2A3550), C.rgb(0xFFC867), lit)); g.rrect(x + r * 0.25f, y - 4.4f * s, x + r * 0.65f, y, 2f * s)
            if (lit > 0.05f) glow(g, x + r * 0.45f, y - 2f * s, 8f * s, C.rgb(0xFFC867), 0.35f * lit)
        }
    }

    fun pumpkin(g: Gfx, x: Float, y: Float, s: Float, prog: Float, t: Float) {
        val r = 6f * s * prog.coerceIn(0.1f, 1f)
        shadow(g, x, y, r * 1.2f, 1.4f * s)
        val o = C.rgb(0xF08A24); val od = C.rgb(0xB8551A)
        g.save(); g.translate(x, y - r * 0.85f)
        g.radial(-r * 0.3f, -r * 0.3f, r * 1.6f, C.rgb(0xFFB44A), od); g.oval(-r * 1.25f, -r * 0.85f, r * 1.25f, r * 0.85f)
        g.color(C.alpha(od, 0.7f)); g.oval(-r * 0.45f, -r * 0.85f, r * 0.45f, r * 0.85f)
        g.color(C.rgb(0x4E7A2A)); g.rrect(-r * 0.12f, -r * 1.25f, r * 0.15f, -r * 0.7f, r * 0.1f)
        if (prog > 0.9f) {
            val f = 0.7f + 0.3f * sin(t * 9f) * sin(t * 5.3f)
            val y0 = C.mix(C.rgb(0xFFD25A), C.rgb(0xFFF3B0), f)
            g.color(y0)
            g.beginPath(); g.moveTo(-r * 0.6f, -r * 0.15f); g.lineTo(-r * 0.3f, -r * 0.45f); g.lineTo(-r * 0.15f, -r * 0.12f); g.closePath(); g.fillPath()
            g.beginPath(); g.moveTo(r * 0.6f, -r * 0.15f); g.lineTo(r * 0.3f, -r * 0.45f); g.lineTo(r * 0.15f, -r * 0.12f); g.closePath(); g.fillPath()
            g.beginPath(); g.moveTo(-r * 0.6f, r * 0.15f); g.quadTo(0f, r * 0.75f, r * 0.6f, r * 0.15f); g.lineTo(r * 0.3f, r * 0.3f); g.lineTo(0f, r * 0.2f); g.lineTo(-r * 0.3f, r * 0.3f); g.closePath(); g.fillPath()
            glow(g, 0f, 0f, r * 2.2f, C.rgb(0xFFB040), 0.25f * f)
        }
        g.restore()
        o.hashCode()
    }

    fun sandcastle(g: Gfx, x: Float, y: Float, s: Float, prog: Float) {
        val sand = C.rgb(0xE9C98B); val sd = C.rgb(0xC9A15E)
        val h = prog.coerceIn(0.05f, 1f)
        shadow(g, x, y, 11f * s, 1.5f * s)
        g.linear(x, y - 12f * s, x, y, sand, sd)
        g.rect(x - 9f * s, y - 6f * s * h, x + 9f * s, y)
        if (prog > 0.4f) { g.rect(x - 10f * s, y - 11f * s * h, x - 5f * s, y); g.rect(x + 5f * s, y - 11f * s * h, x + 10f * s, y) }
        if (prog > 0.7f) {
            g.rect(x - 3f * s, y - 14f * s, x + 3f * s, y - 5f * s)
            g.color(sd); for (k in -1..1) g.rect(x + k * 2f * s - 0.6f * s, y - 15.2f * s, x + k * 2f * s + 0.6f * s, y - 14f * s)
            g.color(C.rgb(0x7A5A30)); g.rrect(x - 1.4f * s, y - 4f * s, x + 1.4f * s, y, 1.3f * s)
        }
        if (prog > 0.95f) { g.color(C.rgb(0x6B4423)); g.line(x, y - 14f * s, x, y - 20f * s, 0.4f * s); g.color(C.rgb(0xE84A5F)); g.beginPath(); g.moveTo(x, y - 20f * s); g.lineTo(x + 3.5f * s, y - 19f * s); g.lineTo(x, y - 18f * s); g.closePath(); g.fillPath() }
    }

    fun egg(g: Gfx, x: Float, y: Float, s: Float, prog: Float, hue: Int) {
        val r = 6f * s * prog.coerceIn(0.1f, 1f)
        shadow(g, x, y, r * 1.1f, 1.3f * s)
        val cols = intArrayOf(C.rgb(0xF7A9C4), C.rgb(0xA8D8F0), C.rgb(0xC9E4A4), C.rgb(0xFFE08A))
        val c = cols[hue and 3]
        g.save(); g.translate(x, y - r * 1.3f)
        g.radial(-r * 0.35f, -r * 0.5f, r * 1.8f, C.mix(c, -1, 0.5f), C.mix(c, C.rgb(0x404060), 0.2f)); g.oval(-r, -r * 1.3f, r, r * 1.3f)
        if (prog > 0.8f) {
            g.color(C.rgb(0xFFFFFF)); g.line(-r * 0.95f, -r * 0.1f, r * 0.95f, -r * 0.1f, 0.8f * s)
            g.color(cols[(hue + 2) and 3]); for (k in -1..1) g.circle(k * r * 0.5f, r * 0.45f, 0.9f * s)
            g.color(cols[(hue + 1) and 3]); for (k in -1..1) g.circle(k * r * 0.45f + r * 0.2f, -r * 0.65f, 0.8f * s)
        }
        g.restore()
    }

    // ------------------------------------------------------------------ arbres
    /** Sapin « menthe » de la version PC : trois étages arrondis, guirlande, lumières, boules, étoile. */
    fun xmasTree(g: Gfx, x: Float, y: Float, s: Float, t: Float) {
        shadow(g, x, y, 16f * s, 2f * s)
        g.color(C.rgb(0x7A4B2A)); g.rrect(x - 2.4f * s, y - 7f * s, x + 2.4f * s, y + 0.5f * s, 0.8f * s)
        val tiers = arrayOf(floatArrayOf(y - 4f * s, 16f * s, 15f * s), floatArrayOf(y - 14f * s, 12.5f * s, 13f * s), floatArrayOf(y - 23f * s, 9f * s, 12f * s))
        for ((i, tr) in tiers.withIndex()) {
            val by = tr[0]; val hw = tr[1]; val th = tr[2]
            g.linear(x, by - th, x, by, C.rgb(0x7EDBB0), C.rgb(0x2E9C77))
            g.beginPath(); g.moveTo(x, by - th - 2f * s)
            g.quadTo(x + hw * 0.4f, by - th * 0.5f, x + hw, by - 1f * s)
            g.quadTo(x + hw * 0.5f, by + 2.2f * s, x, by + 0.8f * s)
            g.quadTo(x - hw * 0.5f, by + 2.2f * s, x - hw, by - 1f * s)
            g.quadTo(x - hw * 0.4f, by - th * 0.5f, x, by - th - 2f * s); g.closePath(); g.fillPath()
            // neige sur les branches
            g.color(C.argb(235, 255, 255, 255))
            g.beginPath(); g.moveTo(x - hw * 0.92f, by - 1.6f * s)
            g.quadTo(x - hw * 0.5f, by + 0.6f * s, x - hw * 0.2f, by - 0.4f * s); g.quadTo(x, by + 1.2f * s, x + hw * 0.25f, by - 0.6f * s)
            g.quadTo(x + hw * 0.6f, by + 0.6f * s, x + hw * 0.92f, by - 1.6f * s); g.quadTo(x, by - 3.2f * s, x - hw * 0.92f, by - 1.6f * s); g.closePath(); g.fillPath()
            // guirlande de perles
            g.color(C.rgb(0xFFE7A0))
            for (k in 0..8) { val f = k / 8f; val gx = x - hw * 0.75f + f * hw * 1.5f; val gy = by - th * 0.45f + sin(f * PI.toFloat()) * 2.2f * s + (f - 0.5f) * 2f * s * (if (i % 2 == 0) 1 else -1); g.circle(gx, gy, 0.45f * s) }
            // boules
            val bc = intArrayOf(C.rgb(0xE84A5F), C.rgb(0x5AA9E6), C.rgb(0xB06AD9), C.rgb(0xF5B700))
            for (k in 0..2) { val bx = x + (k - 1) * hw * 0.55f + (i - 1) * 1.3f * s; val byy = by - 2.4f * s - (k % 2) * th * 0.25f; ball(g, bx, byy, 1.35f * s, C.mix(bc[(k + i) % 4], -1, 0.45f), bc[(k + i) % 4]) }
            // lumières scintillantes
            for (k in 0..4) {
                val lx = x + (k - 2) * hw * 0.38f; val ly = by - th * 0.2f - ((k + i) % 3) * th * 0.18f
                val on = 0.5f + 0.5f * sin(t * 3.2f + k * 1.7f + i * 2.3f)
                val lc = intArrayOf(C.rgb(0xFFF1A8), C.rgb(0xFF9EB5), C.rgb(0xA8E6FF))[(k + i) % 3]
                glow(g, lx, ly, 2.8f * s, lc, 0.55f * on); g.color(C.mix(C.rgb(0xA0A0A0), lc, on)); g.circle(lx, ly, 0.6f * s)
            }
        }
        // étoile du sommet
        val ty = y - 39f * s
        glow(g, x, ty, 8f * s, C.rgb(0xFFF6C8), 0.5f + 0.2f * sin(t * 2f))
        g.color(C.rgb(0xFFF8E0)); crystal(g, x, ty, 3.2f * s, t * 40f, 0.9f * s); g.circle(x, ty, 1.2f * s)
    }

    fun autumnTree(g: Gfx, x: Float, y: Float, s: Float, t: Float) {
        shadow(g, x, y, 15f * s, 2f * s)
        g.color(C.rgb(0x5A3A26)); g.beginPath(); g.moveTo(x - 2.6f * s, y); g.quadTo(x - 1f * s, y - 12f * s, x - 1.2f * s, y - 22f * s); g.lineTo(x + 1.2f * s, y - 22f * s); g.quadTo(x + 1f * s, y - 12f * s, x + 2.6f * s, y); g.closePath(); g.fillPath()
        g.line(x, y - 16f * s, x - 7f * s, y - 23f * s, 1.2f * s); g.line(x, y - 18f * s, x + 6f * s, y - 26f * s, 1.1f * s)
        val cols = intArrayOf(C.rgb(0xF29A2E), C.rgb(0xD9542B), C.rgb(0xF5C142), C.rgb(0xB8451F))
        val pts = floatArrayOf(-8f, -26f, 7f, -6f, -30f, 7f, 6f, -31f, 7.5f, 0f, -36f, 7f, -11f, -21f, 5.5f, 10f, -24f, 6f, 1f, -27f, 8f)
        for (i in 0 until pts.size / 3) { val sw = sin(t * 1.3f + i) * 0.4f * s; val r = pts[i * 3 + 2] * s; ball(g, x + pts[i * 3] * s + sw, y + pts[i * 3 + 1] * s, r, C.mix(cols[i % 4], -1, 0.25f), cols[(i + 1) % 4]) }
    }

    fun palm(g: Gfx, x: Float, y: Float, s: Float, t: Float) {
        shadow(g, x, y, 12f * s, 1.8f * s)
        g.color(C.rgb(0xA87A4A))
        for (k in 0..7) { val f = k / 8f; val px = x + sin(f * 1.6f) * 6f * s; g.oval(px - 2f * s, y - (f + 0.13f) * 34f * s, px + 2f * s, y - f * 34f * s + 0.5f * s) }
        val tx = x + sin(1.4f) * 6f * s; val ty = y - 36f * s
        g.color(C.rgb(0x3FA86B))
        for (k in 0..5) {
            val a = (-170f + k * 32f + sin(t * 1.5f + k) * 4f) * PI.toFloat() / 180f
            val ex = tx + cos(a) * 15f * s; val ey = ty + sin(a) * 9f * s + 6f * s
            g.beginPath(); g.moveTo(tx, ty); g.quadTo((tx + ex) / 2, ty + sin(a) * 9f * s - 4f * s, ex, ey); g.quadTo((tx + ex) / 2 + 1f * s, ty + sin(a) * 5f * s, tx, ty + 1.5f * s); g.closePath(); g.fillPath()
        }
        ball(g, tx - 1.5f * s, ty + 2f * s, 1.6f * s, C.rgb(0x8A6A40), C.rgb(0x4A3420)); ball(g, tx + 1.6f * s, ty + 2.3f * s, 1.6f * s, C.rgb(0x8A6A40), C.rgb(0x4A3420))
    }

    fun cherryTree(g: Gfx, x: Float, y: Float, s: Float, t: Float) {
        shadow(g, x, y, 15f * s, 2f * s)
        g.color(C.rgb(0x6B4A3A)); g.beginPath(); g.moveTo(x - 2.4f * s, y); g.quadTo(x - 0.5f * s, y - 12f * s, x - 1f * s, y - 20f * s); g.lineTo(x + 1f * s, y - 20f * s); g.quadTo(x + 1f * s, y - 12f * s, x + 2.4f * s, y); g.closePath(); g.fillPath()
        val cols = intArrayOf(C.rgb(0xFFC4D8), C.rgb(0xF79BBE), C.rgb(0xFFE0EA))
        val pts = floatArrayOf(-8f, -24f, 7f, 7f, -25f, 7f, 0f, -31f, 8f, -12f, -19f, 5f, 12f, -20f, 5f, -4f, -27f, 6f, 5f, -29f, 6f)
        for (i in 0 until pts.size / 3) { val sw = sin(t * 1.1f + i) * 0.3f * s; ball(g, x + pts[i * 3] * s + sw, y + pts[i * 3 + 1] * s, pts[i * 3 + 2] * s, cols[i % 3], cols[(i + 1) % 3]) }
        g.color(C.rgb(0xFFFFFF)); for (i in 0..9) g.circle(x + sin(i * 2.7f) * 11f * s, y - 24f * s + cos(i * 1.9f) * 7f * s, 0.6f * s)
    }

    // ------------------------------------------------------------------ visiteurs
    class YetiPose { var dir = 1; var walk = -1f; var wave = 0f; var joy = 0f; var sneeze = 0f; var sit = false; var emerge = 1f }

    fun yeti(g: Gfx, x: Float, y: Float, s: Float, p: YetiPose, t: Float, kind: Int) {
        val em = p.emerge.coerceIn(0f, 1f)
        if (em <= 0f) return
        when (kind) {
            1 -> { ghost(g, x, y, s, p, t); return }
            2 -> { crab(g, x, y, s, p, t); return }
            3 -> { bunny(g, x, y, s, p, t); return }
        }
        val by = y + (1f - em) * 26f * s
        val fur = C.rgb(0xF4F8FF); val furD = C.rgb(0xC6D6F0)
        if (em > 0.6f) shadow(g, x, y, 11f * s, 1.8f * s)
        val st = if (p.walk >= 0) sin(p.walk) * 1.5f * s else 0f
        // pieds
        g.color(C.rgb(0x9DB8E8)); g.oval(x - 7f * s + st, by - 2.4f * s, x - 1f * s + st, by + 0.6f * s); g.oval(x + 1f * s - st, by - 2.4f * s, x + 7f * s - st, by + 0.6f * s)
        val cy = by - 12f * s
        // corps de fourrure (boules)
        val pts = floatArrayOf(0f, 0f, 9f, -5f, -6f, 4.5f, 5f, -6f, 4.5f, -7f, 2f, 4f, 7f, 2f, 4f, 0f, -9f, 4.5f, -3f, -8.5f, 3.5f, 3f, -8.5f, 3.5f)
        for (i in 0 until pts.size / 3) ball(g, x + pts[i * 3] * s, cy + pts[i * 3 + 1] * s, pts[i * 3 + 2] * s, fur, furD)
        // bras
        val wv = p.wave; val jy = p.joy
        val la = if (jy > 0) -0.9f else 0.4f; val ra = if (wv > 0 || jy > 0) -1.1f + sin(t * 10f) * 0.4f * wv else 0.5f
        ball(g, x - 9.5f * s, cy + la * 6f * s, 3.2f * s, fur, furD)
        ball(g, x + 9.5f * s, cy + ra * 6f * s, 3.2f * s, fur, furD)
        // visage
        val fx = x + p.dir * 1.2f * s; val fy = cy - 1f * s
        g.radial(fx, fy - 1f * s, 7f * s, C.rgb(0xDCE8FF), C.rgb(0xB9CCF2)); g.oval(fx - 5.5f * s, fy - 4.2f * s, fx + 5.5f * s, fy + 4f * s)
        g.color(C.rgb(0x3B4A7A))
        if (p.sneeze > 0.5f) { g.line(fx - 3f * s, fy - 1.4f * s, fx - 1.2f * s, fy - 0.6f * s, 0.6f * s); g.line(fx + 3f * s, fy - 1.4f * s, fx + 1.2f * s, fy - 0.6f * s, 0.6f * s) }
        else { g.arc(fx - 2.1f * s, fy - 0.4f * s, 1.1f * s, 200f, 140f, 0.6f * s); g.arc(fx + 2.1f * s, fy - 0.4f * s, 1.1f * s, 200f, 140f, 0.6f * s) }
        g.color(C.argb(160, 255, 130, 150)); g.circle(fx - 3.6f * s, fy + 1.3f * s, 1.1f * s); g.circle(fx + 3.6f * s, fy + 1.3f * s, 1.1f * s)
        g.color(C.rgb(0xE85A7A)); g.oval(fx - 0.8f * s, fy + 1.2f * s, fx + 0.8f * s, fy + 2.4f * s)
        if (em < 1f) { // tas de neige d'où il sort
            g.radial(x, y, 14f * s, SNOW, SNOW_SHADE); g.oval(x - 14f * s, y - 4f * s * (1.2f - em * 0.5f), x + 14f * s, y + 3f * s)
        }
    }

    private fun ghost(g: Gfx, x: Float, y: Float, s: Float, p: YetiPose, t: Float) {
        val fl = sin(t * 2.5f) * 2f * s; val by = y - 4f * s + fl
        shadow(g, x, y, 7f * s * (1f - fl / (8f * s)), 1.3f * s)
        g.color(C.argb(235, 248, 248, 255))
        g.beginPath(); g.moveTo(x - 7f * s, by); g.cubicTo(x - 8f * s, by - 22f * s, x + 8f * s, by - 22f * s, x + 7f * s, by)
        for (k in 0..3) { val x0 = x + 7f * s - k * 3.5f * s; g.quadTo(x0 - 1.75f * s, by + 2.5f * s * (if (k % 2 == 0) 1f else -0.2f), x0 - 3.5f * s, by) }
        g.closePath(); g.fillPath()
        g.color(C.rgb(0x2B2440)); g.oval(x - 3f * s + p.dir * s, by - 13f * s, x - 1.2f * s + p.dir * s, by - 10.5f * s); g.oval(x + 1.2f * s + p.dir * s, by - 13f * s, x + 3f * s + p.dir * s, by - 10.5f * s)
        g.color(C.argb(150, 255, 130, 150)); g.circle(x - 3.4f * s, by - 8.5f * s, 1f * s); g.circle(x + 3.4f * s, by - 8.5f * s, 1f * s)
        pumpkin(g, x + p.dir * 9f * s, y, s * 0.55f, 1f, t)
    }

    private fun crab(g: Gfx, x: Float, y: Float, s: Float, p: YetiPose, t: Float) {
        shadow(g, x, y, 8f * s, 1.3f * s)
        val r = C.rgb(0xE8573F); val rd = C.rgb(0xB83A28)
        g.color(rd); for (k in -1..1 step 2) for (j in 0..2) { val lx = x + k * (3f + j * 1.8f) * s; g.line(lx, y - 3f * s, lx + k * 2f * s, y + sin(t * 12f + j) * 0.8f * s, 0.8f * s) }
        g.radial(x - 2f * s, y - 7f * s, 9f * s, C.rgb(0xFF8A6A), rd); g.oval(x - 7f * s, y - 9f * s, x + 7f * s, y - 1.5f * s)
        val cl = if (p.wave > 0 || p.joy > 0) sin(t * 10f) * 2f * s else 0f
        g.color(r); g.circle(x - 9f * s, y - 9f * s - cl, 2.6f * s); g.circle(x + 9f * s, y - 9f * s + cl, 2.6f * s)
        g.line(x - 6f * s, y - 6f * s, x - 8.5f * s, y - 8.5f * s - cl, 1f * s); g.line(x + 6f * s, y - 6f * s, x + 8.5f * s, y - 8.5f * s + cl, 1f * s)
        g.color(rd); g.line(x - 2f * s, y - 9f * s, x - 2.4f * s, y - 12f * s, 0.6f * s); g.line(x + 2f * s, y - 9f * s, x + 2.4f * s, y - 12f * s, 0.6f * s)
        g.color(-1); g.circle(x - 2.4f * s, y - 12.4f * s, 1.2f * s); g.circle(x + 2.4f * s, y - 12.4f * s, 1.2f * s)
        g.color(C.rgb(0x2B2440)); g.circle(x - 2.2f * s, y - 12.4f * s, 0.6f * s); g.circle(x + 2.6f * s, y - 12.4f * s, 0.6f * s)
        g.arc(x, y - 6f * s, 1.5f * s, 20f, 140f, 0.5f * s)
    }

    private fun bunny(g: Gfx, x: Float, y: Float, s: Float, p: YetiPose, t: Float) {
        val hop = if (p.walk >= 0) abs(sin(p.walk)) * 3f * s else p.joy * abs(sin(t * 8f)) * 4f * s
        val by = y - hop
        shadow(g, x, y, 7f * s, 1.3f * s)
        val w = C.rgb(0xFFFFFF); val wd = C.rgb(0xE2DCE8)
        ball(g, x - p.dir * 6f * s, by - 4f * s, 2.2f * s, w, wd)
        ball(g, x, by - 6f * s, 6f * s, w, wd)
        val hx = x + p.dir * 4f * s; val hy = by - 13f * s
        g.color(w); g.oval(hx - 3f * s, hy - 12f * s, hx - 0.6f * s, hy - 2f * s); g.oval(hx + 0.6f * s, hy - 12f * s + p.wave * 2f * s, hx + 3f * s, hy - 2f * s)
        g.color(C.rgb(0xF7A9C4)); g.oval(hx - 2.3f * s, hy - 10.5f * s, hx - 1.3f * s, hy - 3.5f * s); g.oval(hx + 1.3f * s, hy - 10.5f * s + p.wave * 2f * s, hx + 2.3f * s, hy - 3.5f * s)
        ball(g, hx, hy, 4.4f * s, w, wd)
        g.color(C.rgb(0x2B2440)); g.circle(hx - 1.5f * s + p.dir * 0.6f * s, hy - 0.5f * s, 0.6f * s); g.circle(hx + 1.5f * s + p.dir * 0.6f * s, hy - 0.5f * s, 0.6f * s)
        g.color(C.rgb(0xF07A9A)); g.circle(hx + p.dir * 0.8f * s, hy + 1f * s, 0.6f * s)
        g.color(C.argb(150, 255, 130, 150)); g.circle(hx - 2.8f * s, hy + 1.3f * s, 0.9f * s); g.circle(hx + 2.8f * s, hy + 1.3f * s, 0.9f * s)
    }

    // ------------------------------------------------------------------ voyageurs du ciel
    fun sleigh(g: Gfx, x: Float, y: Float, s: Float, dir: Int, t: Float) {
        g.save(); g.translate(x, y); g.scale(dir.toFloat(), 1f)
        // rennes
        for (k in 0..3) {
            val rx = 14f * s + k * 11f * s; val ry = sin(t * 7f + k * 0.8f) * 1.4f * s - 3f * s
            g.color(C.argb(160, 220, 190, 120)); g.line(4f * s, -3f * s, rx - 3f * s, ry - 1f * s, 0.35f * s)
            val br = C.rgb(0x8B5A35)
            val gl = sin(t * 12f + k) * 2f * s
            g.color(C.rgb(0x6A4128)); g.line(rx - 3f * s, ry + 1.5f * s, rx - 4.5f * s - gl, ry + 5f * s, 0.8f * s); g.line(rx + 3f * s, ry + 1.5f * s, rx + 4.5f * s + gl, ry + 5f * s, 0.8f * s)
            g.color(br); g.oval(rx - 4.5f * s, ry - 2f * s, rx + 4.5f * s, ry + 2.5f * s)
            g.line(rx + 3.5f * s, ry - 0.5f * s, rx + 5f * s, ry - 4f * s, 1.6f * s)
            g.oval(rx + 4f * s, ry - 6f * s, rx + 7.5f * s, ry - 3.2f * s)
            g.color(C.rgb(0xD9B98A)); g.line(rx + 5f * s, ry - 6f * s, rx + 4f * s, ry - 9f * s, 0.5f * s); g.line(rx + 4.4f * s, ry - 8f * s, rx + 3f * s, ry - 8.8f * s, 0.5f * s)
            g.color(if (k == 3) C.rgb(0xFF3B3B) else C.rgb(0x3A2418)); g.circle(rx + 7.6f * s, ry - 4.5f * s, if (k == 3) 1.1f * s else 0.6f * s)
            if (k == 3) glow(g, rx + 7.6f * s, ry - 4.5f * s, 4f * s, C.rgb(0xFF5050), 0.5f + 0.3f * sin(t * 6f))
        }
        // traîneau
        g.color(C.rgb(0xF2C14E)); g.line(-12f * s, 3.5f * s, 6f * s, 3.5f * s, 0.7f * s); g.arc(6f * s, 1.5f * s, 2f * s, -90f, 180f, 0.7f * s)
        g.color(C.rgb(0x6B3FA0)); g.oval(-12f * s, -9f * s, -3f * s, -1f * s)
        g.linear(0f, -6f * s, 0f, 2f * s, C.rgb(0xE84A4A), C.rgb(0xA81E2E))
        g.beginPath(); g.moveTo(-13f * s, -5f * s); g.lineTo(-11f * s, 2f * s); g.lineTo(4f * s, 2f * s); g.quadTo(6f * s, -1f * s, 5f * s, -4f * s); g.lineTo(-4f * s, -2f * s); g.closePath(); g.fillPath()
        // père Noël
        g.color(C.rgb(0xD62E3A)); g.oval(-6f * s, -9.5f * s, 0f, -2f * s)
        g.color(C.rgb(0xF7D2B6)); g.circle(-2.3f * s, -11.5f * s, 2.3f * s)
        g.color(-1); g.oval(-4.2f * s, -11f * s, -0.2f * s, -7f * s)
        g.color(C.rgb(0xD62E3A)); g.beginPath(); g.moveTo(-4.8f * s, -12.5f * s); g.quadTo(-3f * s, -17f * s, -6.5f * s, -15f * s); g.lineTo(0f, -12.5f * s); g.closePath(); g.fillPath()
        g.color(-1); g.circle(-6.5f * s, -15f * s, 0.9f * s); g.rect(-4.9f * s, -13.3f * s, 0.2f * s, -12f * s)
        g.color(C.rgb(0x2B2440)); g.circle(-1.4f * s, -12f * s, 0.35f * s)
        g.restore()
    }

    fun witch(g: Gfx, x: Float, y: Float, s: Float, dir: Int, t: Float) {
        g.save(); g.translate(x, y + sin(t * 3f) * 1.5f * s); g.scale(dir.toFloat(), 1f)
        g.color(C.rgb(0x7A5230)); g.line(-14f * s, 1f * s, 10f * s, -1f * s, 0.9f * s)
        g.color(C.rgb(0xC9A15E)); g.beginPath(); g.moveTo(-13f * s, 1f * s); g.lineTo(-20f * s, -2.5f * s); g.lineTo(-21f * s, 4.5f * s); g.closePath(); g.fillPath()
        g.color(C.rgb(0x3A2550)); g.beginPath(); g.moveTo(-6f * s, 0f); g.quadTo(-9f * s, -4f * s, -4f * s, -9f * s); g.lineTo(1f * s, -8f * s); g.quadTo(2f * s, -3f * s, 0f, 0f); g.closePath(); g.fillPath()
        g.color(C.rgb(0x9BD88A)); g.circle(-1.5f * s, -11f * s, 2.2f * s)
        g.color(C.rgb(0x3A2550)); g.oval(-6f * s, -13.5f * s, 3f * s, -12f * s); g.beginPath(); g.moveTo(-4f * s, -13f * s); g.lineTo(-5f * s, -21f * s); g.lineTo(1f * s, -13f * s); g.closePath(); g.fillPath()
        g.restore()
    }

    fun gull(g: Gfx, x: Float, y: Float, s: Float, dir: Int, t: Float) {
        val f = sin(t * 9f) * 3f * s
        g.color(C.rgb(0xFFFFFF)); g.oval(x - 3f * s, y - 1.3f * s, x + 3f * s, y + 1.3f * s)
        g.color(C.rgb(0x9AA8B8)); g.beginPath(); g.moveTo(x - 1f * s, y); g.quadTo(x - 4f * s, y - 2f * s - f, x - 8f * s, y - f); g.quadTo(x - 4f * s, y - 0.5f * s - f * 0.5f, x, y + 0.5f * s); g.closePath(); g.fillPath()
        g.beginPath(); g.moveTo(x + 1f * s, y); g.quadTo(x + 4f * s, y - 2f * s - f, x + 8f * s, y - f); g.quadTo(x + 4f * s, y - 0.5f * s - f * 0.5f, x, y + 0.5f * s); g.closePath(); g.fillPath()
        g.color(C.rgb(0xF2C14E)); g.circle(x + dir * 3.4f * s, y - 0.2f * s, 0.6f * s)
    }

    fun bell(g: Gfx, x: Float, y: Float, s: Float, t: Float) {
        g.save(); g.translate(x, y); g.rotate(sin(t * 4f) * 18f)
        g.color(C.rgb(0x5AA9E6)); g.beginPath(); g.moveTo(-3f * s, -8f * s); g.quadTo(-6f * s, -6f * s, -9f * s, -10f * s); g.quadTo(-6f * s, -3f * s, -2f * s, -5f * s); g.closePath(); g.fillPath()
        g.beginPath(); g.moveTo(3f * s, -8f * s); g.quadTo(6f * s, -6f * s, 9f * s, -10f * s); g.quadTo(6f * s, -3f * s, 2f * s, -5f * s); g.closePath(); g.fillPath()
        g.linear(-4f * s, 0f, 4f * s, 0f, C.rgb(0xFFE08A), C.rgb(0xC9952E))
        g.beginPath(); g.moveTo(-5f * s, 2f * s); g.quadTo(-4.5f * s, -8f * s, 0f, -8f * s); g.quadTo(4.5f * s, -8f * s, 5f * s, 2f * s); g.closePath(); g.fillPath()
        g.color(C.rgb(0xD83A3A)); g.oval(-3f * s, -6f * s, 3f * s, -4f * s)
        g.color(C.rgb(0x8A6A2A)); g.circle(0f, 2.6f * s, 1.1f * s)
        g.restore()
    }

    fun gift(g: Gfx, x: Float, y: Float, s: Float, color: Int, open: Float) {
        shadow(g, x, y, 4f * s, 0.9f * s)
        g.color(color); g.rect(x - 3f * s, y - 5f * s, x + 3f * s, y)
        g.color(C.rgb(0xF2C14E)); g.rect(x - 0.6f * s, y - 5f * s, x + 0.6f * s, y)
        val ly = y - 5f * s - open * 6f * s
        g.save(); g.translate(x, ly); g.rotate(open * -35f)
        g.color(C.mix(color, -1, 0.15f)); g.rect(-3.5f * s, -1.4f * s, 3.5f * s, 0f)
        g.color(C.rgb(0xF2C14E)); g.circle(-1.1f * s, -2f * s, 1f * s); g.circle(1.1f * s, -2f * s, 1f * s)
        g.restore()
    }
}
