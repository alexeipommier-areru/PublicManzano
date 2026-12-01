package fr.neigedebureau.android

import org.w3c.dom.CanvasRenderingContext2D
import org.w3c.dom.HTMLCanvasElement

/**
 * Ce que la page web voit de la scène : on lui donne un canvas, la taille de l'écran,
 * les réglages, et elle avance et se dessine à chaque image.
 */
@JsExport
class FondNeige(private val canvas: HTMLCanvasElement) {
    private val scene = Scene(Config())
    private val gfx = WebGfx(canvas.getContext("2d") as CanvasRenderingContext2D, 1.0)
    private var density = 1.0

    /** Taille en pixels CSS, densité de pixels, taille des lutins (unité max., 1 = téléphone de 360 px). */
    fun resize(w: Int, h: Int, pixelRatio: Double, unitMax: Double) {
        density = pixelRatio
        canvas.width = (w * pixelRatio).toInt(); canvas.height = (h * pixelRatio).toInt()
        gfx.reset(pixelRatio)
        scene.uMax = unitMax.toFloat()
        scene.resize(w, h)
    }

    /** Réglages : mêmes noms et mêmes valeurs que dans l'appli Android. */
    fun configure(theme: Int, density: Int, elves: Int, stagePct: Int, events: Boolean, bottomSnow: Boolean,
                  sleepAtNight: Boolean, showTree: Boolean, scenery: Boolean, iconDecor: Boolean, demo: Boolean, eco: Boolean) {
        val c = Config()
        c.theme = theme; c.density = density; c.elves = elves; c.stagePct = stagePct; c.events = events
        c.bottomSnow = bottomSnow; c.sleepAtNight = sleepAtNight; c.showTree = showTree; c.scenery = scenery
        c.iconDecor = iconDecor; c.demo = demo; c.eco = eco
        scene.applyConfig(c)
    }

    /** Avance de dt secondes puis dessine. */
    fun frame(dt: Double) {
        scene.update(dt.toFloat())
        gfx.reset(density)
        scene.draw(gfx)
    }

    /** Rectangles de la page où la neige se pose (gauche, haut, droite, bas, en pixels CSS, à la suite). */
    fun setShelves(r: DoubleArray, fill: Double) {
        if (scene.W == 0) return
        val W = scene.W.toFloat(); val H = scene.H.toFloat()
        val list = ArrayList<LedgeSpec>()
        var i = 0
        while (i + 3 < r.size) {
            val t = (r[i + 1] / H).toFloat(); val b = (r[i + 3] / H).toFloat()
            list.add(LedgeSpec((r[i] / W).toFloat(), (r[i + 2] / W).toFloat(), floatArrayOf(t, t, t), floatArrayOf(b, b, b)))
            i += 4
        }
        scene.setOffset(0.5f)
        scene.setLedges(list, 0.5f)
        if (fill > 0) scene.debugLedgeFill(fill.toFloat())
    }

    /** Cache la neige des cadres et les lutins qui y sont perchés (pendant le défilement). */
    fun hideShelves(hide: Boolean) { scene.locked = hide }

    fun tap(x: Double, y: Double) = scene.tap(x.toFloat(), y.toFloat())

    /** 0 père Noël, 1 étoile filante, 2 rafale, 3 tempête, 4 aurore, 5 visiteur, 7 feu de camp, 8 bonnet envolé. */
    fun trigger(kind: Int) = scene.randomEvent(kind)

    /** Saison affichée : 0 hiver, 1 automne, 2 été, 3 printemps. */
    fun season(): Int = scene.theme.id
}
