package fr.neigedebureau.android

import java.util.Calendar
import java.util.Random
import kotlin.math.*

/**
 * La scène complète : flocons, tas de neige, lutins, constructions, visiteurs, événements.
 * Indépendante d'Android (elle ne dessine qu'à travers Gfx) pour pouvoir être testée sur PC.
 */
class Scene(var cfg: Config) {
    // ---------------------------------------------------------------- géométrie
    var W = 0; var H = 0
    var u = 1f; private var s = 1f
    var t = 0f
    private val rnd = Random()
    private fun fr() = rnd.nextFloat()
    private fun fr(a: Float, b: Float) = a + (b - a) * rnd.nextFloat()
    private fun chance(p: Float) = rnd.nextFloat() < p

    var theme: Theme = Theme.WINTER
    private var hour = 12
    var debugClock = -1
    private var morning = 0
    private var tableA = 0f
    private var bedA = 0f
    private var night = false
    private var offset = 0.5f

    // calques de fond
    private var photo: Layer? = null
    private var sky: Layer? = null
    private var mountains: Layer? = null
    private var layersDirty = true
    private val backdrop = Backdrop()
    private val boxes = ArrayList<FloatArray>()   // icônes et widgets repérés : gauche, haut, droite, bas
    private fun themed() = !(cfg.usePhoto && photo != null) && cfg.scenery
    private var par = 0f

    // ---------------------------------------------------------------- tas de neige
    private var cw = 6f
    private var ncol = 0
    private var stage = FloatArray(0)
    private var ground = FloatArray(0)
    var stageY = 0f; private set
    private var groundY = 0f
    private var stageMax = 0f; private var groundMax = 0f

    private fun col(x: Float) = (x / cw).toInt().coerceIn(0, max(0, ncol - 1))
    fun stageTop(x: Float) = stageY - stage[col(x)]

    // ---------------------------------------------------------------- icônes et widgets (calibrage)
    inner class Ledge(val c0: Int, val c1: Int, val top: FloatArray, val bot: FloatArray, val cap: FloatArray) {
        val pile = FloatArray(c1 - c0 + 1)
        val clr = FloatArray(c1 - c0 + 1) { 1e9f }
        var minClr = 1e9f
        var wx0 = 0f; var wx1 = 0f; var walkable = false
        fun has(c: Int) = c in c0..c1
        fun topAt(x: Float): Float { val c = col(x).coerceIn(c0, c1); return top[c - c0] - pile[c - c0] }
    }
    private var ledgeSpecs: List<LedgeSpec> = emptyList()
    private var calibOffset = 0.5f
    private val ledges = ArrayList<Ledge>()
    private var colLedges: Array<IntArray> = arrayOf()
    var locked = false          // écran de verrouillage : pas d'icônes
    var calibMode = false       // fond rose uni pour la capture de calibrage
    var ghostIcons = false      // aperçu : dessine la silhouette des icônes
    private fun ledgesOn() = ledges.isNotEmpty() && !locked && abs(offset - calibOffset) < 0.03f

    fun setLedges(list: List<LedgeSpec>, pageOffset: Float) { ledgeSpecs = list; calibOffset = pageOffset; buildLedges() }

    private fun buildLedges() {
        ledges.clear(); boxes.clear()
        for (e in elves) if (e.surf >= 0 || e.st == St.HOP) { e.surf = -1; e.x = e.x.coerceIn(10f * u, max(10f * u, W - 10f * u)); e.set(St.IDLE, 1f) }
        if (W == 0) { colLedges = arrayOf(); return }
        for (sp in ledgeSpecs) {
            val c0 = col(sp.x0 * W + 1f); val c1 = col(sp.x1 * W - 1f)
            if (c1 - c0 < 2) continue
            val n = c1 - c0 + 1
            val top = FloatArray(n); val bot = FloatArray(n); val cap = FloatArray(n)
            for (k in 0 until n) {
                val fx = ((c0 + k) * cw + cw / 2) / W
                val idx = ((fx - sp.x0) / (sp.x1 - sp.x0) * (sp.tops.size - 1)).roundToInt().coerceIn(0, sp.tops.size - 1)
                top[k] = sp.tops[idx] * H; bot[k] = sp.bots[idx] * H
            }
            val mx = if (n * cw > 60f * u) 5f * u else 3.5f * u
            for (k in 0 until n) {
                val sl = max(abs(top[k] - top[max(0, k - 1)]), abs(top[k] - top[min(n - 1, k + 1)])) / cw
                cap[k] = mx * (1f - sl / 0.9f).coerceIn(0f, 1f)
                if (cap[k] < 0.8f * u) cap[k] = 0f
            }
            val L = Ledge(c0, c1, top, bot, cap)
            var mi = 0; for (k in 0 until n) if (top[k] < top[mi]) mi = k
            var a = mi; var b = mi
            while (a > 0 && abs(top[a - 1] - top[a]) / cw < 0.8f && top[a - 1] - top[mi] < 12f * u) a--
            while (b < n - 1 && abs(top[b + 1] - top[b]) / cw < 0.8f && top[b + 1] - top[mi] < 12f * u) b++
            L.wx0 = (c0 + a) * cw + cw / 2 + 4f * u; L.wx1 = (c0 + b) * cw + cw / 2 - 4f * u
            if (L.wx1 < L.wx0) { val m = (L.wx0 + L.wx1) / 2; L.wx0 = m; L.wx1 = m }
            L.walkable = (b - a) * cw >= 10f * u && top[mi] > H * 0.06f
            ledges.add(L)
            var bt = top[0]; var bb = bot[0]; for (k in 1 until n) { bt = min(bt, top[k]); bb = max(bb, bot[k]) }
            boxes.add(floatArrayOf(c0 * cw, bt, (c1 + 1) * cw, bb))
        }
        // place libre au-dessus de chaque colonne : jusqu'au bas de l'objet juste au-dessus (ou de la bande)
        for (L in ledges) {
            for (k in L.top.indices) {
                val c = L.c0 + k; var ceil = 0f
                if (stageY + 3f * u <= L.top[k]) ceil = stageY + 3f * u
                for (M in ledges) if (M !== L && M.has(c)) { val b = M.bot[c - M.c0]; if (b <= L.top[k] + 1f && b > ceil) ceil = b }
                L.clr[k] = L.top[k] - ceil
            }
            val k0 = col(L.wx0).coerceIn(L.c0, L.c1) - L.c0; val k1 = col(L.wx1).coerceIn(L.c0, L.c1) - L.c0
            for (k in min(k0, k1)..max(k0, k1)) L.minClr = min(L.minClr, L.clr[k])
        }
        val lists = Array(ncol) { ArrayList<Int>() }
        for ((i, L) in ledges.withIndex()) for (c in L.c0..L.c1) lists[c].add(i)
        colLedges = Array(ncol) { lists[it].toIntArray() }
    }

    private fun elfTop(e: Elf): Float = if (e.surf < 0 || e.surf >= ledges.size) stageTop(e.x) else ledges[e.surf].topAt(e.x)
    private fun elfVisible(e: Elf) = e.surf < 0 || ledgesOn()

    // ---------------------------------------------------------------- particules
    private val MAXP = 700
    private var np = 0
    private val px = FloatArray(MAXP); private val py = FloatArray(MAXP); private val pvy = FloatArray(MAXP); private val pvx = FloatArray(MAXP)
    private val pr = FloatArray(MAXP); private val pd = FloatArray(MAXP); private val pph = FloatArray(MAXP); private val prot = FloatArray(MAXP)
    private val pend = FloatArray(MAXP); private val pkind = IntArray(MAXP); private val pland = IntArray(MAXP); private val pcol = IntArray(MAXP)

    // éclats : poudreuse, confettis, feux d'artifice, étincelles
    private val MAXD = 400
    private var nd = 0
    private val dx = FloatArray(MAXD); private val dy = FloatArray(MAXD); private val dvx = FloatArray(MAXD); private val dvy = FloatArray(MAXD)
    private val dlife = FloatArray(MAXD); private val dmax = FloatArray(MAXD); private val dcol = IntArray(MAXD); private val dsz = FloatArray(MAXD); private val dgr = FloatArray(MAXD)

    private fun debris(x: Float, y: Float, vx: Float, vy: Float, life: Float, col: Int, size: Float, grav: Float) {
        if (nd >= MAXD) return
        dx[nd] = x; dy[nd] = y; dvx[nd] = vx; dvy[nd] = vy; dlife[nd] = life; dmax[nd] = life; dcol[nd] = col; dsz[nd] = size; dgr[nd] = grav; nd++
    }

    private fun puff(x: Float, y: Float, n: Int, col: Int = Art.SNOW) {
        for (i in 0 until n) { val a = fr(PI.toFloat(), 2 * PI.toFloat()); val v = fr(15f, 55f) * u; debris(x, y, cos(a) * v, sin(a) * v, fr(0.5f, 1.1f), col, fr(0.6f, 1.4f) * u, 120f * u) }
    }

    private fun confetti(x: Float, y: Float, n: Int) {
        val cols = intArrayOf(C.rgb(0xE84A5F), C.rgb(0xF5B700), C.rgb(0x5AA9E6), C.rgb(0x7AC47A), C.rgb(0xB06AD9))
        for (i in 0 until n) { val a = fr(PI.toFloat() * 1.1f, PI.toFloat() * 1.9f); val v = fr(40f, 110f) * u; debris(x, y, cos(a) * v, sin(a) * v, fr(1.0f, 2.0f), cols[i % 5], fr(0.7f, 1.2f) * u, 90f * u) }
    }

    // ---------------------------------------------------------------- lutins
    private object St { const val IDLE = 0; const val WALK = 1; const val CHAT = 2; const val WALL = 3; const val FIGHT = 4; const val BUILD = 5
        const val PARTY = 6; const val WAVE = 7; const val SLEEP = 8; const val SIT = 9; const val SLIDE = 10; const val HUG = 11; const val OPEN = 12; const val DANCE = 13; const val HOP = 14; const val TELE = 15; const val PREP = 16; const val SEAT = 17
        const val BED = 18; const val ANGEL = 19; const val JUGGLE = 20; const val STAR = 21; const val FLIP = 22; const val SPIN = 23; const val CATCH = 24; const val ROAST = 25; const val HATCH = 26; const val YAWN = 27 }

    inner class Elf(var x: Float, val idx: Int) {
        var st = St.IDLE; var tt = 0f; var dur = fr(1f, 3f)
        var dir = if (chance(0.5f)) 1 else -1
        var tx = 0f; var speed = 0f; var next = St.IDLE; var nextDur = 2f
        var jump = 0f; var vj = 0f
        var walkPh = 0f
        val pose = Art.ElfPose()
        var bubble = -1; var bubbleT = 0f
        var partner: Elf? = null
        var wallX = 0f; var wallH = 0f; var wallFade = 0f
        var fightT = 0f; var phase = 0; var phaseT = 0f
        var build: Build? = null
        var snowFace = 0f; var kb = 0f
        var gift: Gift? = null
        var hugging = false
        var tsc = 1f                       // 0..1 : apparition/disparition de la téléportation
        var seat = 0f
        var lie = 0f; var ang = 0f         // couché dans son lit / en ange de neige (0..1)
        var rot = 0f; var spinA = 0f; var toast = 0f; var shiver = false
        var slideV = 0f
        var surf = -1                      // -1 = la bande de neige ; sinon index de l'icône/widget
        var hx0 = 0f; var hy0 = 0f; var hx1 = 0f; var hSurf = -1; var hDur = 1f; var flyY = 0f
        fun busy() = st == St.HOP || st == St.TELE || st == St.BED || st == St.HATCH || st == St.ROAST || st == St.PREP || st == St.SEAT || st == St.WALL || st == St.FIGHT || st == St.BUILD || st == St.OPEN || st == St.HUG || (st == St.WALK && next != St.IDLE)
        fun say(k: Int, d: Float = 2.2f) { bubble = k; bubbleT = d }
        fun goTo(x: Float, then: Int, thenDur: Float, run: Boolean = false) {
            tx = if (surf < 0) x.coerceIn(10f * u, W - 10f * u) else ledges[surf].let { x.coerceIn(it.wx0, it.wx1) }; st = St.WALK; next = then; nextDur = thenDur; speed = (if (run) 48f else 22f) * u * fr(0.9f, 1.15f)
        }
        fun set(state: Int, d: Float) { st = state; tt = 0f; dur = d }
    }

    private val elves = ArrayList<Elf>()

    inner class Build(var x: Float, val kind: Int) {
        var prog = 0f; var wave = 0f; var fade = 1f; var dying = false; val hue = rnd.nextInt(4); var age = 0f
    }
    private val builds = ArrayList<Build>()

    inner class Ball(var x: Float, var y: Float, var vx: Float, var vy: Float, val from: Elf?, val target: Elf?, val yeti: Boolean = false)
    private val balls = ArrayList<Ball>()

    inner class Gift(var x: Float, var y: Float, val col: Int) { var vy = 0f; var landed = false; var open = 0f; var claimed = false; var gone = 0f }
    private val gifts = ArrayList<Gift>()

    // ---------------------------------------------------------------- événements
    private var wind = 0f; private var gust = 0f; private var gustT = 0f; private var gustDur = 0f
    private var flurryT = 0f
    private var nextEvent = 25f
    private var nextFight = 30f; private var nextBuild = 15f

    private var flyerOn = false; private var flyerX = 0f; private var flyerY = 0f; private var flyerDir = 1; private var flyerDropped = false
    private var starOn = false; private var starX = 0f; private var starY = 0f; private var starT = 0f
    private var showT = 0f; private var showDur = 0f
    private val fwX = FloatArray(4); private val fwY = FloatArray(4); private val fwT = FloatArray(4)

    // visiteur (yeti, fantôme, crabe, lapin)
    private object Vs { const val OFF = 0; const val IN = 1; const val WALK = 2; const val WAVE = 3; const val SNEEZE = 4; const val JOY = 5; const val SIT = 6; const val OUT = 7 }
    private var vSt = Vs.OFF; private var vX = 0f; private var vTx = 0f; private var vT = 0f; private var vDur = 0f; private var vLife = 0f
    private val vPose = Art.YetiPose()
    private var vWalkPh = 0f

    // ---------------------------------------------------------------- mise en place
    fun resize(w: Int, h: Int) {
        if (w <= 0 || h <= 0) return
        val first = W == 0
        W = w; H = h
        u = w / 360f; s = u * 0.85f
        cw = max(2f, 2f * u)
        ncol = (W / cw).toInt() + 2
        stage = FloatArray(ncol); ground = FloatArray(ncol)
        stageMax = 8f * u; groundMax = 12f * u
        par = W * 0.06f
        layout()
        layersDirty = true
        if (first || elves.isEmpty()) resetPopulation()
        else for (e in elves) e.x = e.x.coerceIn(10f * u, W - 10f * u)
        buildLedges()
        builds.clear(); gifts.clear(); balls.clear()
        np = 0
        val n = targetCount()
        for (i in 0 until n) spawn(true)
        // un peu de neige déjà posée au départ
        for (i in 0 until ncol) { stage[i] = 1.5f * u + fr() * 0.8f * u; ground[i] = 3f * u + fr() * u }
    }

    private fun layout() {
        stageY = H * cfg.stagePct / 100f
        groundY = H - 1.5f * u
    }

    fun applyConfig(c: Config) {
        val oldStage = cfg.stagePct; val oldTheme = cfg.theme; val oldPhoto = cfg.usePhoto; val oldVeil = cfg.veil; val oldScen = cfg.scenery
        cfg = c
        if (W == 0) return
        layout()
        if (oldStage != c.stagePct) { for (e in elves) e.jump = 0f; gifts.clear(); balls.clear() }
        if (oldTheme != c.theme) { theme = Theme.pick(c.theme, Calendar.getInstance().get(Calendar.MONTH)); builds.clear(); np = 0; layersDirty = true; recolorElves() }
        if (oldPhoto != c.usePhoto || oldVeil != c.veil || oldScen != c.scenery) layersDirty = true
        if (elves.size != c.elves) resetPopulation()
    }

    fun setPhoto(l: Layer?) { photo = l; layersDirty = true }
    fun setOffset(x: Float) { offset = x.coerceIn(0f, 1f) }

    private fun resetPopulation() {
        elves.clear()
        for (i in 0 until cfg.elves) elves.add(Elf(fr(0.1f, 0.7f) * W, i))
    }
    private fun recolorElves() { /* les couleurs viennent du thème au moment du dessin */ }

    private fun targetCount(): Int {
        val base = (when (cfg.density) { 0 -> 70; 2 -> 260; else -> 150 }) / (if (cfg.eco) 2 else 1)
        val k = if (flurryT > 0f) 2.2f else 1f
        return min(MAXP, (base * k * (H.toFloat() / W) / 2.1f).toInt())
    }

    private fun spawn(anywhere: Boolean) {
        if (np >= MAXP) return
        val i = np++
        val d = fr().pow(1.4f)
        pd[i] = d; pph[i] = fr() * 6.28f; prot[i] = fr() * 360f; pvx[i] = 0f
        var kind = theme.id     // 0 neige, 1 feuille, 2 sable, 3 pétale ; 4 bulle
        if (theme.id == 2 && chance(0.3f)) kind = 4
        pkind[i] = kind
        when (kind) {
            1 -> { pr[i] = (1.6f + 1.8f * d) * u; pvy[i] = (12f + 22f * d) * u; pcol[i] = theme.pileDots[rnd.nextInt(theme.pileDots.size)] }
            3 -> { pr[i] = (1.2f + 1.4f * d) * u; pvy[i] = (10f + 18f * d) * u; pcol[i] = if (chance(0.5f)) C.rgb(0xFFC4D8) else C.rgb(0xF79BBE) }
            2 -> { pr[i] = (0.5f + 0.7f * d) * u; pvy[i] = (22f + 35f * d) * u; pcol[i] = if (chance(0.5f)) C.rgb(0xF0D6A0) else C.rgb(0xFFF1C8) }
            4 -> { pr[i] = (1.5f + 3f * d) * u; pvy[i] = -(10f + 14f * d) * u; pcol[i] = 0 }
            else -> { pr[i] = (0.55f + 1.7f * d * d + 0.25f * d) * u; pvy[i] = (14f + 34f * d) * u; pcol[i] = 0 }
        }
        px[i] = fr() * W
        if (kind == 4) { py[i] = if (anywhere) fr(0.2f, 1f) * H else H + 10f * u; pland[i] = 0; pend[i] = fr(0.1f, 0.7f) * H; return }
        py[i] = if (anywhere) fr() * H else -10f * u - fr() * 30f * u
        // où va-t-il finir ? sur la scène des lutins, en bas, ou il s'efface au loin
        pland[i] = when {
            d > 0.4f && ledges.isNotEmpty() && chance(0.55f) -> 3           // passe devant la bande et se pose sur les icônes
            d > 0.45f && chance(0.42f) && (!anywhere || py[i] < stageY) -> 1
            d > 0.3f && cfg.bottomSnow -> 2
            else -> 0
        }
        pend[i] = if (pland[i] == 0) fr(0.35f, 1.05f) * H else H * 2f
    }

    private fun kill(i: Int) {
        val j = --np
        if (i == j) return
        px[i] = px[j]; py[i] = py[j]; pvy[i] = pvy[j]; pvx[i] = pvx[j]; pr[i] = pr[j]; pd[i] = pd[j]; pph[i] = pph[j]; prot[i] = prot[j]
        pend[i] = pend[j]; pkind[i] = pkind[j]; pland[i] = pland[j]; pcol[i] = pcol[j]
    }

    private fun deposit(a: FloatArray, x: Float, amount: Float, maxH: Float) {
        val c = col(x)
        for (k in -2..2) { val j = c + k; if (j < 0 || j >= ncol) continue; val f = if (k == 0) 1f else if (abs(k) == 1) 0.6f else 0.25f; a[j] = min(maxH, a[j] + amount * f) }
    }

    private fun depositLedge(L: Ledge, k: Int, amount: Float) {
        for (d in -2..2) { val j = k + d; if (j < 0 || j >= L.pile.size) continue; val f = if (d == 0) 1f else if (abs(d) == 1) 0.6f else 0.25f; L.pile[j] = min(L.cap[j], L.pile[j] + amount * f) }
    }

    private fun settle(a: FloatArray, dt: Float, melt: Float, minH: Float) {
        val lim = 0.8f * u; val k = min(1f, dt * 6f)
        for (i in 0 until ncol - 1) {
            val d = a[i] - a[i + 1]
            if (abs(d) > lim) { val m = (abs(d) - lim) * 0.5f * k * sign(d); a[i] -= m; a[i + 1] += m }
        }
        if (melt > 0f) for (i in 0 until ncol) if (a[i] > minH) a[i] = max(minH, a[i] - melt * dt)
    }

    // ---------------------------------------------------------------- simulation
    fun update(dtIn: Float) {
        if (W == 0) return
        val dt = min(dtIn, 0.1f)
        val speed = if (cfg.demo) 4f else 1f
        t += dt
        val cal = Calendar.getInstance()
        hour = cal.get(Calendar.HOUR_OF_DAY)
        val mins = if (debugClock >= 0) debugClock else hour * 60 + cal.get(Calendar.MINUTE)
        if (debugClock >= 0) hour = debugClock / 60
        night = cfg.sleepAtNight && (mins >= 22 * 60 || mins < 7 * 60 + 30)
        // 7 h 30 – 7 h 38 : lever et toilette ; 7 h 38 – 8 h : petit-déjeuner
        morning = if (!cfg.sleepAtNight) 0 else if (mins in 450 until 458) 1 else if (mins in 458 until 480) 2 else 0
        if (cfg.theme == 0) { val th = Theme.pick(0, cal.get(Calendar.MONTH)); if (th !== theme) { theme = th; layersDirty = true; builds.clear(); np = 0 } }
        else if (theme !== Theme.pick(cfg.theme, 0)) { theme = Theme.pick(cfg.theme, 0); layersDirty = true }

        // vent
        if (gustT < gustDur) { gustT += dt; val f = sin(PI.toFloat() * gustT / gustDur); wind = gust * f } else wind = 0f
        val breeze = (sin(t * 0.13f) * 7f + sin(t * 0.41f) * 3f) * u + wind
        if (flurryT > 0f) flurryT -= dt

        // particules
        var i = 0
        while (i < np) {
            val d = pd[i]
            val k = pkind[i]
            val sway = when (k) { 1 -> sin(t * 1.7f + pph[i]) * 22f * u; 3 -> sin(t * 1.4f + pph[i]) * 16f * u; 4 -> sin(t * 1.2f + pph[i]) * 8f * u; else -> sin(t * 0.9f + pph[i]) * (3f + 6f * d) * u }
            val y0 = py[i]
            px[i] += (breeze * (0.35f + 0.65f * d) + sway + pvx[i]) * dt
            pvx[i] *= max(0f, 1f - dt * 2.5f)
            py[i] += pvy[i] * dt * (1f + abs(wind) / (400f * u))
            if (k == 1 || k == 3) prot[i] += (40f + 80f * d) * dt * sin(t * 0.7f + pph[i]).sign
            if (px[i] < -15f * u) px[i] += W + 30f * u else if (px[i] > W + 15f * u) px[i] -= W + 30f * u
            var dead = false
            when (pland[i]) {
                1, 3 -> {
                    if (pland[i] == 3 && !dead) { val sy = groundY - ground[col(px[i])]; if (py[i] >= sy) { if (cfg.bottomSnow) deposit(ground, px[i], 0.5f * u * (pr[i] / (1.5f * u)) * speed * pileRate(), groundMax); dead = true } }
                    if (ledgesOn() && !dead) {
                        val c = col(px[i])
                        for (li in colLedges[c]) { val L = ledges[li]; val k = c - L.c0; val sy = L.top[k] - L.pile[k]
                            if (y0 < sy && py[i] >= sy && L.cap[k] > 0.5f * u) { depositLedge(L, k, 1.2f * u * (pr[i] / (1.5f * u)) * speed * pileRate()); dead = true; break } }
                    }
                    if (!dead && pland[i] == 1) { val sy = stageY - stage[col(px[i])]; if (y0 < sy && py[i] >= sy && px[i] in 0f..W.toFloat()) { deposit(stage, px[i], 0.55f * u * (pr[i] / (1.5f * u)) * speed * pileRate(), stageMax); dead = true } }
                }
                2 -> { val sy = groundY - ground[col(px[i])]; if (py[i] >= sy) { deposit(ground, px[i], 0.5f * u * (pr[i] / (1.5f * u)) * speed * pileRate(), groundMax); dead = true } }
                else -> if (k == 4) { if (py[i] < pend[i]) { puff(px[i], py[i], 4, C.argb(200, 220, 240, 255)); dead = true } } else if (py[i] > pend[i] + 25f * u) dead = true
            }
            if (py[i] > H + 20f * u) dead = true
            if (dead) kill(i) else i++
        }
        val target = targetCount()
        var spawnBudget = max(1, (target * dt * 0.25f).toInt() + 1)
        while (np < target && spawnBudget-- > 0) spawn(false)

        val melt = if (theme.id == 0) 0.010f * u else 0.016f * u
        settle(stage, dt, melt, 1.2f * u)
        for (L in ledges) {
            val a = L.pile; val n = a.size; val k = min(1f, dt * 6f)
            for (q in 0 until n - 1) { val d = a[q] - a[q + 1]; if (abs(d) > 0.8f * u) { val m = (abs(d) - 0.8f * u) * 0.5f * k * sign(d); a[q] -= m; a[q + 1] += m } }
            for (q in 0 until n) { if (a[q] > L.cap[q]) a[q] = L.cap[q]; if (a[q] > 0f) a[q] = max(0f, a[q] - melt * 0.3f * dt) }
        }
        settle(ground, dt, melt, 2f * u)

        // éclats
        i = 0
        while (i < nd) {
            dlife[i] -= dt
            if (dlife[i] <= 0f) { val j = --nd; dx[i] = dx[j]; dy[i] = dy[j]; dvx[i] = dvx[j]; dvy[i] = dvy[j]; dlife[i] = dlife[j]; dmax[i] = dmax[j]; dcol[i] = dcol[j]; dsz[i] = dsz[j]; dgr[i] = dgr[j]; continue }
            dvy[i] += dgr[i] * dt; dx[i] += dvx[i] * dt; dy[i] += dvy[i] * dt; dvx[i] *= (1f - dt * 1.2f)
            i++
        }

        updateEvents(dt * speed, dt)
        updateFire(dt); updateHat(dt)
        updateBuilds(dt, speed)
        updateElves(dt, speed)
        updateBalls(dt)
        updateGifts(dt)
        updateVisitor(dt)
    }

    private fun pileRate() = if (theme.id == 0) 1f else 0.7f

    // ---------------------------------------------------------------- feu de camp et bonnet envolé
    inner class Fire(val x: Float) { var life = fr(45f, 70f); var age = 0f }
    private var fire: Fire? = null
    inner class HatO(var x: Float, var y: Float, var vx: Float, var vy: Float, val owner: Elf) { var rot = 0f; val vr = fr(-320f, 320f); var landed = false }
    private var hatO: HatO? = null

    private fun startCampfire(): Boolean {
        if (fire != null || night || morning != 0 || W == 0) return false
        val crew = elves.filter { !it.busy() && it.surf < 0 && it.st != St.WAVE }.shuffled(rnd).take(3)
        if (crew.isEmpty()) return false
        var x = 0f; var ok = false
        for (tries in 0 until 12) { x = fr(0.15f, 0.7f) * W; if ((!cfg.showTree || abs(x - treeX()) > 40f * u) && builds.none { abs(it.x - x) < 30f * u }) { ok = true; break } }
        if (!ok) return false
        val f = Fire(x); fire = f
        for ((k, e) in crew.withIndex()) { e.partner = null; e.goTo(x + (if (k % 2 == 0) -1 else 1) * (15f + 9f * (k / 2)) * u, St.ROAST, 99f); e.toast = fr(0f, 0.4f) }
        return true
    }

    private fun updateFire(dt: Float) {
        val f = fire ?: return
        f.age += dt; f.life -= dt
        val a = min(1f, min(f.age, f.life / 3f)).coerceAtLeast(0f)
        if (a > 0.3f && chance(dt * 7f)) debris(f.x + fr(-3f, 3f) * u, stageTop(f.x) - 9f * u, fr(-8f, 8f) * u, -fr(25f, 55f) * u, fr(0.7f, 1.4f), C.rgb(0xFFB040), 0.55f * u, -6f * u)
        if (f.life <= 0f) { fire = null; puff(f.x, stageTop(f.x) - 4f * u, 8, C.rgb(0x8A8A90)) }
    }

    private fun startHatChase(): Boolean {
        if (hatO != null || W == 0) return false
        val c = elves.filter { !it.busy() && it.surf < 0 }
        if (c.isEmpty()) return false
        val e = c[rnd.nextInt(c.size)]
        e.partner = null
        val dirv = if (gust >= 0f) 1f else -1f
        hatO = HatO(e.x, stageTop(e.x) - 24f * s, dirv * fr(70f, 120f) * u, -fr(25f, 45f) * u, e)
        e.set(St.HATCH, 30f); e.say(5, 1.5f)
        return true
    }

    private fun updateHat(dt: Float) {
        val h = hatO ?: return
        if (h.owner.st != St.HATCH) { hatO = null; return }
        if (!h.landed) {
            h.vx += (sin(t * 6f) * 40f * u - h.vx * 0.25f) * dt
            h.vy = min(h.vy + 55f * u * dt, 30f * u)
            h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt
            if (h.x < 14f * u || h.x > W - 14f * u) { h.x = h.x.coerceIn(14f * u, W - 14f * u); h.vx = -h.vx * 0.5f }
            val gy = stageTop(h.x) - 1.5f * u
            if (h.y >= gy) { h.y = gy; h.landed = true; h.rot = if (h.vx > 0f) 14f else -14f; puff(h.x, gy, 5, pileColor()) }
        }
    }

    // ---------------------------------------------------------------- événements
    private fun updateEvents(dtE: Float, dt: Float) {
        if (cfg.events) {
            nextEvent -= dtE
            if (nextEvent <= 0f) { nextEvent = fr(40f, 100f); randomEvent() }
        }
        if (flyerOn) {
            flyerX += flyerDir * 55f * u * dt
            if (!flyerDropped && abs(flyerX - W * 0.5f) < 30f * u && chance(dt * 1.5f)) { flyerDropped = true; dropGift(flyerX) }
            if (flyerX < -80f * u || flyerX > W + 80f * u) flyerOn = false
        }
        if (starOn) { starT += dt; starX -= 260f * u * dt; starY += 110f * u * dt; if (starT > 1.4f) starOn = false }
        if (showT > 0f) {
            showT -= dt
            if (theme.id == 2) for (k in 0 until 4) {
                fwT[k] -= dt
                if (fwT[k] <= 0f) {
                    fwT[k] = fr(1.2f, 2.6f); fwX[k] = fr(0.15f, 0.85f) * W; fwY[k] = fr(0.06f, 0.6f) * stageY + 10f * u
                    val cols = intArrayOf(C.rgb(0xFF6B8A), C.rgb(0xFFD25A), C.rgb(0x7AD7FF), C.rgb(0xB58CFF), C.rgb(0x8CFFB0))
                    val c = cols[rnd.nextInt(5)]
                    for (q in 0 until 26) { val a = q * 6.283f / 26f; val v = fr(45f, 60f) * u; debris(fwX[k], fwY[k], cos(a) * v, sin(a) * v, 1.4f, c, 0.9f * u, 25f * u) }
                }
            }
        }
    }

    /** Déclenche un événement (aussi appelé depuis les réglages : « Déclencher maintenant »). */
    fun randomEvent(which: Int = -1) {
        val k = if (which >= 0) which else rnd.nextInt(9)
        when (k) {
            0 -> startFlyer()
            1 -> { starOn = true; starT = 0f; starX = fr(0.5f, 1.1f) * W; starY = fr(0.04f, 0.3f) * stageY; waveAll() }
            2 -> { gustT = 0f; gustDur = fr(3f, 5f); gust = (if (chance(0.5f)) 1 else -1) * fr(120f, 200f) * u; blowStage(); if (chance(0.4f)) startHatChase() }
            7 -> startCampfire()
            8 -> { randomEvent(2); startHatChase() }
            3 -> flurryT = 14f
            4 -> { showDur = 30f; showT = showDur }
            5 -> startVisitor()
            else -> if (chance(0.5f)) startFlyer() else startVisitor()
        }
    }

    private fun startFlyer() {
        flyerOn = true; flyerDropped = false; flyerDir = if (chance(0.5f)) 1 else -1
        flyerX = if (flyerDir > 0) -70f * u else W + 70f * u
        val top = max(H * 0.07f, 30f * u)
        flyerY = fr(top, max(top + 1f, stageY - 55f * u))
        waveAll()
    }

    private fun waveAll() { for (e in elves) if (!e.busy() && e.st != St.SLEEP) { e.set(St.WAVE, fr(2.5f, 4f)); e.say(if (chance(0.5f)) 2 else 5) } }

    private fun blowStage() {
        for (q in 0 until 40) {
            val x = fr() * W; val c = col(x)
            if (stage[c] > 2f * u) { stage[c] -= 1.2f * u; debris(x, stageTop(x), gust * fr(0.2f, 0.5f), -fr(20f, 60f) * u, fr(1f, 2f), pileColor(), fr(0.6f, 1.3f) * u, 40f * u) }
        }
    }

    private fun pileColor() = if (theme.id == 0) Art.SNOW else theme.pileTop

    private fun dropGift(x: Float) {
        val col = when (theme.id) { 1 -> C.rgb(0x6B3FA0); 2 -> C.rgb(0x2EB8C4); 3 -> C.rgb(0xF29AB8); else -> C.rgb(0xD83A3A) }
        gifts.add(Gift(x, flyerY + 6f * u, col))
    }

    private fun updateGifts(dt: Float) {
        val it = gifts.iterator()
        while (it.hasNext()) {
            val g = it.next()
            if (!g.landed) {
                g.vy = min(g.vy + 60f * u * dt, 45f * u); g.y += g.vy * dt; g.x += sin(t * 2f) * 6f * u * dt
                val sy = stageTop(g.x)
                if (g.y >= sy) { g.y = sy; g.landed = true; puff(g.x, sy, 6, pileColor()) }
            } else {
                g.y = stageTop(g.x)
                if (!g.claimed) {
                    g.claimed = true
                    val e = elves.filter { !it.busy() && it.surf < 0 }.minByOrNull { abs(it.x - g.x) }
                    if (e != null) { e.gift = g; e.goTo(g.x - 7f * u * sign(g.x - e.x + 0.01f), St.OPEN, 3.5f, run = true); e.say(3) }
                    else g.gone = 0.01f
                }
                if (g.gone > 0f) { g.gone += dt; if (g.gone > 6f) it.remove() }
            }
        }
    }

    // ---------------------------------------------------------------- constructions
    private fun buildKind(): Int = when (theme.id) { 0 -> if (chance(0.3f)) 1 else 0; 1 -> 2; 2 -> 3; else -> 4 }
    private fun treeX() = W * 0.84f

    private fun freeSpot(): Float? {
        for (tries in 0 until 12) {
            val x = fr(0.08f, 0.92f) * W
            if (cfg.showTree && abs(x - treeX()) < 24f * u) continue
            if (builds.any { abs(it.x - x) < 26f * u }) continue
            if (theme.id == 0) { val c = col(x); if (stage[c] < 2.2f * u && !cfg.demo) continue }
            return x
        }
        return null
    }

    private fun updateBuilds(dt: Float, speed: Float) {
        val it = builds.iterator()
        while (it.hasNext()) {
            val b = it.next()
            b.age += dt
            if (b.wave > 0f) b.wave -= dt
            if (b.dying) { b.fade -= dt / 3f; if (b.fade <= 0f) it.remove() }
        }
        if (morning == 0) nextBuild -= dt * speed
        if (nextBuild <= 0f) {
            nextBuild = fr(35f, 70f)
            val free = elves.filter { !it.busy() && it.st != St.SLEEP && it.surf < 0 }
            if (free.size >= 1 && (!night || cfg.demo)) {
                if (builds.count { !it.dying } >= 3) builds.filter { !it.dying }.minByOrNull { it.age }?.let { it.dying = true }
                val x = freeSpot()
                if (x != null) {
                    val b = Build(x, buildKind()); builds.add(b)
                    val crew = free.sortedWith(Comparator<Elf> { p, q -> abs(p.x - x).compareTo(abs(q.x - x)) }).take(if (b.kind == 1) 3 else 2)
                    for ((k, e) in crew.withIndex()) {
                        e.build = b
                        val side = if (k % 2 == 0) -1f else 1f
                        e.goTo(x + side * (11f + 5f * (k / 2)) * u, St.BUILD, 99f, run = abs(e.x - x) > 80f * u)
                    }
                }
            }
        }
        // sans lutins, les constructions poussent toutes seules
        if (elves.isEmpty()) for (b in builds) if (b.prog < 1f) b.prog = min(1f, b.prog + dt * speed / 20f)
    }

    // ---------------------------------------------------------------- lutins
    private fun tableX() = (if (cfg.showTree) min(W * 0.45f, treeX() - tableHalf() - 25f * u) else W * 0.5f).coerceAtLeast(tableHalf() + 8f * u)
    private fun tableHalf() = max(1, elves.size) * 7.5f * u + 5f * u
    private fun seatX(e: Elf): Float { val n = elves.size; return tableX() + (e.idx - (n - 1) / 2f) * 15f * u }

    private fun updateMorning(dt: Float) {
        tableA = if (morning > 0) min(1f, tableA + dt) else max(0f, tableA - dt * 0.5f)
        bedA = if (cfg.sleepAtNight && (night || morning == 1)) min(1f, bedA + dt * 0.7f) else max(0f, bedA - dt * 0.7f)
        if (morning == 0) { for (e in elves) if (e.st == St.PREP || e.st == St.SEAT) { e.set(St.IDLE, fr(1f, 3f)); e.say(0, 1.5f) }; return }
        for (e in elves) {
            if (e.st == St.PREP || e.st == St.SEAT || e.st == St.TELE || e.st == St.HOP) continue
            if (e.st == St.WALK && (e.next == St.PREP || e.next == St.SEAT)) continue
            e.partner = null; e.build = null; e.wallH = 0f
            if (e.surf >= 0) { teleport(e, -1, seatX(e) + fr(-30f, 30f) * u, if (morning == 1) St.PREP else St.SEAT, 99f); continue }
            if (morning == 1) e.set(St.PREP, 99f) else e.goTo(seatX(e), St.SEAT, 99f)
        }
    }

    private fun updateElves(dt: Float, speed: Float) {
        updateMorning(dt)
        if (morning == 0) nextFight -= dt * speed
        if (nextFight <= 0f) {
            nextFight = fr(40f, 90f)
            val free = elves.filter { !it.busy() && it.st != St.SLEEP && it.surf < 0 }
            if (free.size >= 2 && (!night || cfg.demo)) {
                val a = free[rnd.nextInt(free.size)]
                val b = free.filter { it !== a }.minByOrNull { abs(it.x - a.x) }!!
                val gap = min(W * 0.42f, 95f * u)
                val c = ((a.x + b.x) / 2).coerceIn(gap / 2 + 14f * u, W - gap / 2 - 14f * u)
                val (l, r) = if (a.x < b.x) Pair(a, b) else Pair(b, a)
                l.partner = r; r.partner = l
                l.goTo(c - gap / 2, St.WALL, 2.6f); r.goTo(c + gap / 2, St.WALL, 2.6f)
                l.say(9); r.say(9)
            }
        }
        for (e in elves) { updateElf(e, dt, speed); shiverCheck(e, dt) }
    }

    private fun updateElf(e: Elf, dt: Float, speed: Float) {
        e.tt += dt
        if (e.bubbleT > 0f) { e.bubbleT -= dt; if (e.bubbleT <= 0f) e.bubble = -1 }
        if (e.snowFace > 0f) e.snowFace -= dt * 0.6f
        if (e.wallFade > 0f) { e.wallFade -= dt; if (e.wallFade <= 0f) e.wallH = 0f }
        // saut (tapotement, fête)
        if (e.jump > 0f || e.vj != 0f) { e.vj -= 260f * u * dt; e.jump += e.vj * dt; if (e.jump <= 0f) { e.jump = 0f; e.vj = 0f; e.pose.squash = 1f } }
        if (e.pose.squash > 0f) e.pose.squash = max(0f, e.pose.squash - dt * 4f)
        if (abs(e.kb) > 0.1f) { e.x = (e.x + e.kb * dt).coerceIn(8f * u, W - 8f * u); e.kb *= max(0f, 1f - dt * 5f) }
        val p = e.pose
        p.walk = -1f; p.crouch = 0f; p.armL = 0f; p.armR = 0f; p.sit = false; p.eyesClosed = false; p.holdBall = false; p.tool = 0
        p.surprised = e.bubble == 5 && e.bubbleT > 1.2f
        p.snowFace = e.snowFace; p.dir = e.dir
        p.hatTilt = sin(t * 2f + e.idx) * 3f
        p.cup = false; p.noHat = false; p.item = 0; p.tongue = false; p.toast = 0f
        if (e.st != St.BED && e.lie > 0f) e.lie = max(0f, e.lie - dt * 1.5f)
        if (e.st != St.ANGEL && e.ang > 0f) e.ang = max(0f, e.ang - dt * 3f)
        if (e.st != St.FLIP && e.rot != 0f) e.rot = 0f

        // la nuit, tout le monde va se coucher dans son lit (sauf s'il y a quelque chose d'important)
        if (night && cfg.sleepAtNight && !e.busy() && e.st != St.WAVE) goToBed(e)

        when (e.st) {
            St.WALK -> {
                val d = e.tx - e.x
                e.dir = if (d > 0) 1 else -1
                val step = e.speed * dt * slopeFactor(e)
                if (abs(d) <= step) {
                    e.x = e.tx
                    e.set(e.next, e.nextDur)
                    onArrive(e)
                } else { e.x += step * e.dir; e.walkPh += step / (2.2f * u) }
                p.walk = e.walkPh; p.dir = e.dir
                p.armL = 0.1f + 0.1f * sin(e.walkPh); p.armR = 0.1f - 0.1f * sin(e.walkPh)
            }
            St.TELE -> {   // pouvoir : disparaît dans des étincelles et réapparaît plus loin
                if (e.tt < 0.4f) e.tsc = 1f - e.tt / 0.4f
                else { if (e.surf != e.hSurf || e.x != e.hx1) { e.surf = e.hSurf; e.x = e.hx1; sparkles(e.x, elfTop(e) - 10f * s, 14) }; e.tsc = min(1f, (e.tt - 0.4f) / 0.4f) }
                if (e.tt < 0.4f && chance(dt * 30f)) debris(e.x + fr(-5f, 5f) * u, elfTop(e) - fr(0f, 20f) * s, fr(-10f, 10f) * u, -fr(5f, 20f) * u, 0.6f, C.rgb(0xFFF1A8), 0.6f * u, 0f)
                p.armL = 0.9f; p.armR = 0.9f
                if (e.tt >= 0.8f) { e.tsc = 1f; e.set(e.next, e.nextDur) }
            }
            St.PREP -> {   // lever : on s'étire, on se lave la figure, on remet son bonnet
                val k = e.tt
                when {
                    k < 3f -> { p.armL = 1f; p.armR = 1f; p.eyesClosed = k < 2f; if (k < 0.1f) e.say(11, 2f) }
                    k < 6.5f -> { p.crouch = 0.5f; p.armL = 0.35f + 0.25f * sin(t * 9f); p.armR = 0.35f + 0.25f * sin(t * 9f + 1f)
                        if (k < 3.1f) e.snowFace = 0f
                        if (chance(dt * 6f)) debris(e.x + e.dir * 5f * u, elfTop(e) - 3f * u, fr(-25f, 25f) * u, -fr(25f, 55f) * u, 0.6f, C.rgb(0x9FDCF8), 0.6f * u, 140f * u)
                        if (k > 6f) e.snowFace = 0.5f }
                    k < 8.5f -> { if (e.dir > 0) p.armR = 0.95f else p.armL = 0.95f; p.hatTilt = sin(t * 12f) * 18f }
                    else -> { e.goTo(seatX(e), St.SEAT, 99f); e.say(0, 1.5f) }
                }
            }
            St.SEAT -> {   // à table
                e.dir = if (e.x < tableX()) 1 else -1
                if (abs(e.x - seatX(e)) > 2f * u) { e.goTo(seatX(e), St.SEAT, 99f) }
                p.crouch = 0.3f
                if (morning == 2) {
                    val cyc = (t * 0.3f + e.idx * 0.37f) % 1f
                    p.cup = true
                    if (e.dir > 0) p.armR = if (cyc < 0.25f) 0.72f else 0.25f else p.armL = if (cyc < 0.25f) 0.72f else 0.25f
                    if (cyc in 0.5f..0.6f) { if (e.dir > 0) p.armL = 0.5f else p.armR = 0.5f }
                    if (e.bubble < 0 && chance(dt * 0.15f)) e.say(intArrayOf(10, 0, 10, 2)[rnd.nextInt(4)], 1.6f)
                }
            }
            St.HOP -> {
                val f = (e.tt / e.hDur).coerceIn(0f, 1f)
                val y1 = if (e.hSurf < 0) stageTop(e.hx1) else ledges[e.hSurf].topAt(e.hx1)
                val apex = min(e.hy0, y1) - 26f * u
                val ff = smooth(f)
                e.x = e.hx0 + (e.hx1 - e.hx0) * ff
                // vol en cloche : on monte, on plane, on se pose doucement
                e.flyY = (1 - ff) * (1 - ff) * e.hy0 + 2 * (1 - ff) * ff * (2 * apex - (e.hy0 + y1) / 2) + ff * ff * y1
                e.dir = if (e.hx1 > e.hx0) 1 else -1
                p.armL = 0.75f; p.armR = 0.75f; p.crouch = if (f < 0.12f) 0.5f else 0f
                if (chance(dt * 14f)) debris(e.x + fr(-3f, 3f) * u, e.flyY - fr(0f, 12f) * u, fr(-8f, 8f) * u, fr(0f, 12f) * u, 0.7f, C.rgb(0xFFF1A8), 0.6f * u, 0f)
                if (f >= 1f) { e.surf = e.hSurf; e.x = e.hx1; e.pose.squash = 1f; e.set(St.IDLE, fr(1f, 3f)); if (chance(0.4f)) e.say(2, 1.4f) }
            }
            St.IDLE -> {
                if (e.tt > e.dur) think(e)
                if (e.tt > e.dur * 0.5f && chance(dt * 0.15f)) e.dir = -e.dir
            }
            St.CHAT -> {
                val o = e.partner
                if (o == null || o.st != St.CHAT) { e.set(St.IDLE, 1f); return }
                e.dir = if (o.x > e.x) 1 else -1
                p.armR = 0.25f + 0.2f * sin(t * 6f + e.idx)
                if (e.bubble < 0 && chance(dt * 0.9f) && o.bubble < 0) e.say(intArrayOf(0, 1, 2, 3, 4, 8, 6)[rnd.nextInt(7)], 1.8f)
                if (e.tt > e.dur) { e.set(St.IDLE, fr(1f, 3f)); o.set(St.IDLE, fr(1f, 3f)); e.partner = null; o.partner = null }
            }
            St.WALL -> {
                p.tool = 1; p.crouch = 0.4f + 0.2f * sin(t * 10f)
                val o = e.partner; if (o != null) e.dir = if (o.x > e.x) 1 else -1
                e.wallX = e.x + e.dir * 8f * u
                e.wallH = min(1f, e.tt / e.dur); e.wallFade = 0f
                if (chance(dt * 4f)) debris(e.wallX, stageTop(e.wallX) - 2f * u, fr(-20f, 20f) * u, -fr(20f, 50f) * u, 0.6f, pileColor(), 0.8f * u, 120f * u)
                if (e.tt > e.dur) { e.set(St.FIGHT, fr(13f, 18f)); e.phase = 0; e.phaseT = fr(0.5f, 1.5f) }
            }
            St.FIGHT -> {
                val o = e.partner
                if (o == null || (o.st != St.FIGHT && o.st != St.WALL)) { endFight(e); return }
                e.dir = if (o.x > e.x) 1 else -1
                e.phaseT -= dt
                when (e.phase) {
                    0 -> { p.crouch = 1f; if (e.phaseT <= 0f) { e.phase = 1; e.phaseT = fr(0.4f, 0.8f) } }   // caché derrière la muraille
                    1 -> { p.holdBall = true; p.armR = if (e.dir > 0) 0.9f else 0f; p.armL = if (e.dir < 0) 0.9f else 0f; if (e.phaseT <= 0f) { throwBall(e, o); e.phase = 2; e.phaseT = 0.35f } }
                    else -> { if (e.dir > 0) p.armR = 0.4f else p.armL = 0.4f; if (e.phaseT <= 0f) { e.phase = 0; e.phaseT = fr(0.6f, 1.6f) } }
                }
                if (e.tt > e.dur) { endFight(e); endFight(o) }
            }
            St.BUILD -> {
                val b = e.build
                if (b == null || b.dying || !builds.contains(b)) { e.build = null; e.set(St.IDLE, 1f); return }
                e.dir = if (b.x > e.x) 1 else -1
                val near = abs(b.x - e.x) < 20f * u
                if (near) {
                    p.crouch = 0.15f + 0.15f * sin(t * 7f + e.idx)
                    if (e.dir > 0) p.armR = 0.45f + 0.3f * sin(t * 8f + e.idx) else p.armL = 0.45f + 0.3f * sin(t * 8f + e.idx)
                    b.prog = min(1f, b.prog + dt * speed / 22f)
                    if (theme.id == 0) { val c = col(e.x); if (stage[c] > 1.5f * u) stage[c] -= 0.3f * u * dt }
                    if (chance(dt * 2f)) debris(b.x + fr(-4f, 4f) * u, stageTop(b.x) - fr(2f, 10f) * u, fr(-15f, 15f) * u, -fr(10f, 30f) * u, 0.5f, pileColor(), 0.7f * u, 100f * u)
                    if (b.prog >= 1f) { e.build = null; e.set(St.PARTY, 2.5f); e.say(2); e.vj = 70f * u; e.jump = 0.01f }
                }
            }
            St.PARTY -> {
                p.armL = 0.9f + 0.1f * sin(t * 12f); p.armR = 0.9f + 0.1f * sin(t * 12f + 1f)
                if (e.jump == 0f && e.tt < e.dur - 0.5f && chance(dt * 2.5f)) { e.vj = 60f * u; e.jump = 0.01f }
                if (e.tt > e.dur) e.set(St.IDLE, fr(1f, 3f))
            }
            St.DANCE -> {
                p.walk = t * 8f; p.armL = 0.5f + 0.4f * sin(t * 6f); p.armR = 0.5f + 0.4f * sin(t * 6f + 3f)
                if (chance(dt * 1.2f)) e.dir = -e.dir
                if (e.bubble < 0 && chance(dt * 0.6f)) e.say(1, 1.5f)
                if (e.jump == 0f && chance(dt * 0.8f)) { e.vj = 45f * u; e.jump = 0.01f }
                if (e.tt > e.dur) e.set(St.IDLE, fr(1f, 3f))
            }
            St.WAVE -> {
                if (e.dir > 0) p.armR = 0.95f + 0.05f * sin(t * 14f) else p.armL = 0.95f + 0.05f * sin(t * 14f)
                if (flyerOn) e.dir = if (flyerX > e.x) 1 else -1
                if (e.tt > e.dur) e.set(St.IDLE, fr(1f, 2f))
            }
            St.BED -> {
                e.dir = 1
                val k = e.tt
                if (k < 0.1f) e.say(11, 1.6f)
                if (k < 1.8f) { p.armL = 1f; p.armR = 1f; p.eyesClosed = true }
                else { p.armL = 0.1f; p.armR = 0.1f; p.eyesClosed = true }
                e.lie = smooth(((k - 1.8f) / 0.9f).coerceIn(0f, 1f))
                p.hatTilt = 0f
                if (e.lie > 0.95f && e.bubble < 0) e.say(7, 3f)
                if ((!night || !cfg.sleepAtNight) && morning == 0) e.set(St.IDLE, 1f)
            }
            St.YAWN -> {
                p.armL = 1f; p.armR = 1f; p.eyesClosed = true
                if (e.tt < 0.1f) e.say(11, 1.6f)
                if (e.tt > e.dur) e.set(St.IDLE, fr(1f, 3f))
            }
            St.ANGEL -> {   // ange de neige : on se couche sur le dos et on bat des bras et des jambes
                val k = e.tt
                e.ang = if (k < 0.7f) smooth(k / 0.7f) else if (k > e.dur - 0.7f) smooth((e.dur - k) / 0.7f) else 1f
                p.walk = t * 7f; val a = 0.25f + 0.55f * (0.5f + 0.5f * sin(t * 7f)); p.armL = a; p.armR = a; p.dir = 1
                if (k in 0.7f..(e.dur - 0.7f)) {
                    if (chance(dt * 8f)) debris(e.x + fr(-9f, 9f) * s, stageTop(e.x) - fr(0f, 2f) * u, fr(-12f, 12f) * u, -fr(8f, 26f) * u, 0.5f, pileColor(), 0.6f * u, 90f * u)
                    if (e.phase == 0) { e.phase = 1; e.say(8, 2f) }
                }
                if (k >= e.dur) {   // il se relève et laisse un creux dans la neige
                    val c = col(e.x); for (j in c - 5..c + 5) if (j in 0 until ncol) stage[j] = max(0.4f * u, stage[j] - 1.6f * u * (1f - abs(j - c) / 6f))
                    puff(e.x, stageTop(e.x), 10, pileColor()); e.set(St.IDLE, fr(1f, 2.5f))
                }
            }
            St.JUGGLE -> {
                p.armL = 0.55f + 0.35f * sin(t * 9f); p.armR = 0.55f + 0.35f * sin(t * 9f + 3.14f)
                if (e.bubble < 0 && chance(dt * 0.4f)) e.say(2, 1.4f)
                if (e.tt > e.dur) { if (chance(0.35f)) { puff(e.x, elfTop(e) - 2f * u, 6); e.say(5, 1.4f) } else e.say(8, 1.4f); e.set(St.IDLE, fr(1f, 2.5f)) }
            }
            St.STAR -> {
                p.item = 1; if (e.dir > 0) { p.armR = 0.62f; p.armL = 0.2f } else { p.armL = 0.62f; p.armR = 0.2f }
                p.hatTilt = -e.dir * 10f
                if (e.bubble < 0 && e.tt > e.dur * 0.45f && chance(dt * 0.6f)) e.say(2, 1.8f)
                if (e.tt > e.dur) e.set(St.IDLE, fr(1f, 2.5f))
            }
            St.FLIP -> {
                p.armL = 0.9f; p.armR = 0.9f
                if (e.jump > 0f) e.rot += -e.dir * 470f * dt
                else {
                    e.rot = 0f
                    if (e.tt > 0.3f) {
                        if (e.phase > 0) { e.phase--; e.vj = 100f * u; e.jump = 0.01f; e.tt = 0f }
                        else if (e.tt > 0.5f) { e.say(8, 1.4f); e.set(St.IDLE, fr(1f, 2.5f)) }
                    }
                }
            }
            St.SPIN -> {   // pirouette sur la glace
                e.spinA += dt * 13f; p.armL = 0.95f; p.armR = 0.95f
                if (chance(dt * 9f)) debris(e.x + fr(-5f, 5f) * u, stageTop(e.x) - 0.5f * u, fr(-25f, 25f) * u, -fr(5f, 20f) * u, 0.5f, pileColor(), 0.6f * u, 80f * u)
                if (e.tt > e.dur) { e.spinA = 0f; e.say(8, 1.4f); e.set(St.IDLE, fr(1f, 2.5f)) }
            }
            St.CATCH -> {   // attrape les flocons avec la langue
                p.tongue = true; p.eyesClosed = true; p.armL = 0.6f; p.armR = 0.6f; p.hatTilt = -e.dir * 14f
                if (e.tt < 0.1f) e.say(4, 1.6f)
                if (e.tt > e.dur) e.set(St.IDLE, fr(1f, 2.5f))
            }
            St.ROAST -> {   // chamallows autour du feu de camp
                val f = fire
                if (f == null) { e.set(St.IDLE, fr(1f, 2f)); e.say(8, 1.4f); return }
                e.dir = if (f.x > e.x) 1 else -1
                p.crouch = 0.55f; p.item = 2
                e.toast += dt * 0.11f; p.toast = e.toast
                if (e.dir > 0) p.armR = 0.42f else p.armL = 0.42f
                if (e.toast > 1.25f) { puff(f.x, stageTop(f.x) - 6f * u, 5, C.rgb(0x6A5A50)); e.say(5, 1.5f); e.toast = 0f }
                else if (e.toast in 0.85f..0.95f && e.bubble < 0) e.say(10, 1.6f)
                else if (e.bubble < 0 && chance(dt * 0.1f)) e.say(intArrayOf(10, 0, 8)[rnd.nextInt(3)], 1.6f)
            }
            St.HATCH -> {   // le bonnet s'est envolé : course-poursuite
                val h = hatO
                if (h == null || e.tt > 28f) { hatO = null; e.set(St.IDLE, 1f); return }
                p.noHat = true
                val d = h.x - e.x; e.dir = if (d > 0) 1 else -1
                if (!h.landed) { p.surprised = true; p.armL = 0.9f; p.armR = 0.9f }
                if (abs(d) > (if (h.landed) 4f else 7f) * u) {
                    e.x += e.dir * (if (h.landed) 52f else 40f) * u * dt; e.walkPh += 0.5f; p.walk = e.walkPh
                    if (h.landed) { p.armL = 0.3f + 0.3f * sin(e.walkPh); p.armR = 0.3f - 0.3f * sin(e.walkPh) }
                } else if (h.landed) { hatO = null; e.say(8, 1.8f); e.set(St.PARTY, 1.6f); e.vj = 60f * u; e.jump = 0.01f }
            }
            St.SLEEP -> {
                p.sit = true; p.eyesClosed = true; p.hatTilt = 14f * e.dir
                if (e.bubble < 0) e.say(7, 3f)
                if (e.tt > e.dur && !night) e.set(St.IDLE, 2f)
                if (e.tt > e.dur && night) e.tt = 0f
            }
            St.SIT -> {
                p.sit = true
                if (e.bubble < 0 && chance(dt * 0.12f)) e.say(intArrayOf(0, 1, 4)[rnd.nextInt(3)], 2f)
                if (e.tt > e.dur) e.set(St.IDLE, 1f)
            }
            St.SLIDE -> {
                // élan puis glissade, bras écartés
                if (e.tt < 0.6f) { e.slideV = min(e.slideV + 140f * u * dt, 70f * u); p.walk = e.tt * 25f } else { e.slideV *= max(0f, 1f - dt * 1.3f); p.armL = 0.55f; p.armR = 0.55f; p.crouch = 0.25f }
                e.x += e.slideV * e.dir * dt
                if (e.x < 10f * u || e.x > W - 10f * u) { e.x = e.x.coerceIn(10f * u, W - 10f * u); e.slideV = 0f }
                if (e.tt > 0.8f && chance(dt * 6f)) debris(e.x - e.dir * 3f * u, stageTop(e.x), -e.dir * fr(10f, 30f) * u, -fr(10f, 30f) * u, 0.5f, pileColor(), 0.6f * u, 100f * u)
                if (e.tt > e.dur || (e.tt > 0.8f && e.slideV < 3f * u)) { e.set(St.IDLE, fr(1f, 2f)); if (chance(0.5f)) e.say(8, 1.5f) }
            }
            St.HUG -> {
                if (vSt == Vs.OFF || vSt == Vs.OUT) { e.set(St.IDLE, 1f); return }
                e.dir = if (vX > e.x) 1 else -1
                if (abs(vX - e.x) > 16f * u) { e.goTo(vX - e.dir * 13f * u, St.HUG, 6f); return }
                p.armL = 0.6f; p.armR = 0.6f
                if (e.bubble < 0) e.say(0, 2f)
                if (e.tt > e.dur) e.set(St.IDLE, 2f)
            }
            St.OPEN -> {
                val g = e.gift
                if (g == null) { e.set(St.IDLE, 1f); return }
                e.dir = if (g.x > e.x) 1 else -1
                p.armL = 0.5f; p.armR = 0.5f
                if (e.tt > 1.0f && g.open == 0f) { g.open = 0.01f; confetti(g.x, g.y - 5f * u, 30); e.say(0) }
                if (g.open > 0f) g.open = min(1f, g.open + dt * 2f)
                if (e.tt > 1.5f && e.jump == 0f && chance(dt * 3f)) { e.vj = 60f * u; e.jump = 0.01f }
                if (e.tt > e.dur) { g.gone = 0.01f; e.gift = null; e.set(St.IDLE, 2f) }
            }
        }
    }

    private fun shiverCheck(e: Elf, dt: Float) {
        e.shiver = flurryT > 0f && theme.id == 0 && (e.st == St.IDLE || e.st == St.CHAT || e.st == St.SIT)
        if (e.shiver) {
            e.pose.armL = 0.25f; e.pose.armR = 0.25f
            if (chance(dt * 1.2f)) debris(e.x + e.dir * 3f * u, elfTop(e) - 17f * s, e.dir * fr(4f, 10f) * u, -fr(2f, 8f) * u, 0.9f, C.argb(180, 255, 255, 255), 0.9f * u, 0f)
        }
    }

    private fun goToBed(e: Elf) {
        e.partner = null; e.build = null; e.wallH = 0f
        if (e.surf >= 0) teleport(e, -1, bedX(e), St.BED, 99f) else e.goTo(bedX(e), St.BED, 99f)
    }

    private fun bedX(e: Elf): Float {
        val n = max(1, elves.size)
        val right = if (cfg.showTree) treeX() - 30f * u else W - 25f * u; val left = 24f * u
        val stride = min(31f * u, (right - left) / n)
        return left + (right - left - stride * n) / 2f + stride * (e.idx + 0.5f)
    }

    private fun onArrive(e: Elf) {
        when (e.st) {
            St.CHAT -> { val o = e.partner; if (o != null && o.st != St.CHAT) { o.set(St.CHAT, e.dur); o.partner = e } }
            St.WALL -> { /* l'autre arrive de son côté */ }
            St.SIT, St.SLEEP -> e.dir = if (chance(0.5f)) 1 else -1
        }
    }

    private fun endFight(e: Elf) {
        if (e.st == St.FIGHT || e.st == St.WALL) { e.set(St.PARTY, 2f); e.say(8, 1.8f) }
        e.partner = null; e.wallFade = 2.5f
    }

    private fun smooth(f: Float) = f * f * (3 - 2 * f)

    /** Saut magique vers une icône (ou retour sur la bande). */
    private fun sparkles(x: Float, y: Float, n: Int) {
        for (q in 0 until n) { val a = fr(0f, 6.283f); val v = fr(15f, 45f) * u; debris(x, y, cos(a) * v, sin(a) * v, fr(0.5f, 0.9f), if (q % 2 == 0) C.rgb(0xFFF1A8) else C.rgb(0xBFE8FF), 0.7f * u, 0f) }
    }

    private fun teleport(e: Elf, target: Int, x: Float, then: Int, thenDur: Float) {
        e.hx1 = if (target < 0) x.coerceIn(12f * u, W - 12f * u) else x; e.hSurf = target; e.next = then; e.nextDur = thenDur
        e.set(St.TELE, 0.8f); e.jump = 0f; e.vj = 0f
        sparkles(e.x, elfTop(e) - 10f * s, 12)
    }

    /** Place libre au-dessus d'un point d'icône (jusqu'à l'icône ou au widget du dessus). */
    private fun clearanceAt(e: Elf): Float {
        if (e.surf < 0 || e.surf >= ledges.size || !ledgesOn()) return 1e9f
        val L = ledges[e.surf]; val c = col(e.x).coerceIn(L.c0, L.c1); return L.clr[c - L.c0] - L.pile[c - L.c0]
    }

    private val FULL = 27f   // hauteur d'un lutin debout, bonnet compris (en unités s)

    private fun slopeAt(e: Elf): Float {
        if (e.surf < 0 || e.surf >= ledges.size) return 0f
        val L = ledges[e.surf]; val c = col(e.x).coerceIn(L.c0 + 1, max(L.c0 + 1, L.c1 - 1)) - L.c0
        if (c <= 0 || c >= L.top.size - 1) return 0f
        return (L.top[c + 1] - L.top[c - 1]) / (2f * cw)
    }

    /** Plus lent en montée, un peu plus vite en descente. */
    private fun slopeFactor(e: Elf): Float { val sl = slopeAt(e) * e.dir; return (1f + sl * 0.6f).coerceIn(0.45f, 1.4f) }

    private fun hop(e: Elf, target: Int) {
        // pas la place de sauter (plafond bas au départ ou à l'arrivée) : téléportation
        val tooLow = clearanceAt(e) < FULL * s || (target >= 0 && ledges[target].minClr < FULL * s)
        if (tooLow || chance(0.25f)) {
            val tx = if (target < 0) e.x + fr(-60f, 60f) * u else fr(ledges[target].wx0, ledges[target].wx1)
            teleport(e, target, tx, St.IDLE, fr(1f, 3f)); return
        }
        val tx = if (target < 0) (e.x + fr(-60f, 60f) * u).coerceIn(12f * u, W - 12f * u) else fr(ledges[target].wx0, ledges[target].wx1)
        e.hx0 = e.x; e.hy0 = elfTop(e); e.hx1 = tx; e.hSurf = target
        val y1 = if (target < 0) stageTop(tx) else ledges[target].topAt(tx)
        e.hDur = 0.9f + hypot(tx - e.x, y1 - e.hy0) / (260f * u)
        e.set(St.HOP, e.hDur); e.jump = 0f; e.vj = 0f
    }

    private fun hopTargets(e: Elf): List<Int> {
        if (!ledgesOn()) return emptyList()
        val ey = elfTop(e)
        return ledges.indices.filter { i -> val L = ledges[i]; i != e.surf && L.walkable && elves.count { it.surf == i || (it.st == St.HOP && it.hSurf == i) } < 2 &&
            hypot((L.wx0 + L.wx1) / 2 - e.x, L.topAt((L.wx0 + L.wx1) / 2) - ey) < W * 0.55f }
    }

    /** Petites animations au hasard. Sur la bande : ange de neige, pirouette, feu de camp en plus. */
    private fun activity(e: Elf, onBand: Boolean) {
        val opts = ArrayList<Int>()
        opts.add(St.JUGGLE); opts.add(St.STAR); opts.add(St.FLIP); opts.add(St.CATCH); opts.add(St.YAWN)
        if (onBand) { opts.add(St.ANGEL); opts.add(St.SPIN); opts.add(St.ROAST) }
        when (opts[rnd.nextInt(opts.size)]) {
            St.JUGGLE -> e.set(St.JUGGLE, fr(5f, 8f))
            St.STAR -> { e.set(St.STAR, fr(7f, 12f)); e.dir = if (chance(0.5f)) 1 else -1 }
            St.FLIP -> { e.set(St.FLIP, 8f); e.phase = if (chance(0.4f)) 2 else 1; e.rot = 0f }
            St.CATCH -> e.set(St.CATCH, fr(4f, 7f))
            St.YAWN -> e.set(St.YAWN, 2.2f)
            St.ANGEL -> { e.set(St.ANGEL, 5.5f); e.phase = 0 }
            St.SPIN -> { e.set(St.SPIN, 3f); e.spinA = 0f }
            else -> if (!startCampfire()) e.set(St.IDLE, 1f)
        }
    }

    private fun think(e: Elf) {
        val r = fr()
        if (e.surf >= 0) {        // sur une icône ou un widget
            val L = ledges[e.surf]
            val tg = hopTargets(e)
            if (ledgesOn() && chance(0.4f)) { activity(e, false); return }
            when {
                !ledgesOn() -> e.set(St.IDLE, 2f)
                r < 0.22f -> hop(e, if (tg.isNotEmpty() && chance(0.6f)) tg[rnd.nextInt(tg.size)] else -1)
                r < 0.42f && L.wx1 - L.wx0 > 8f * u -> e.goTo(fr(L.wx0, L.wx1), St.IDLE, fr(1f, 3f))
                r < 0.62f -> e.set(St.SIT, fr(8f, 16f))
                r < 0.72f -> e.set(St.DANCE, fr(3f, 5f))
                else -> { e.set(St.IDLE, fr(2f, 5f)); if (chance(0.5f)) e.say(intArrayOf(0, 2, 4, 1)[rnd.nextInt(4)], 1.6f) }
            }
            return
        }
        if (r < 0.14f) { val tg = hopTargets(e); if (tg.isNotEmpty() && elves.count { it.surf >= 0 || it.st == St.HOP } < max(1, (elves.size + 1) / 2 + 1)) { hop(e, tg[rnd.nextInt(tg.size)]); return } }
        if (chance(0.4f)) { activity(e, true); return }
        val others = elves.filter { it !== e && !it.busy() && it.st != St.SLEEP && it.st != St.CHAT && it.surf < 0 }
        when {
            r < 0.30f -> e.goTo(fr(0.05f, 0.95f) * W, St.IDLE, fr(1f, 4f))
            r < 0.50f && others.isNotEmpty() -> {
                val o = others.minByOrNull { abs(it.x - e.x) }!!
                o.set(St.IDLE, 6f)
                e.partner = o; o.partner = e
                val side = if (o.x > e.x) -1 else 1
                e.goTo(o.x + side * 13f * u, St.CHAT, fr(5f, 9f))
            }
            r < 0.62f -> e.goTo(fr(0.05f, 0.95f) * W, St.SIT, fr(7f, 15f))
            r < 0.74f -> { e.set(St.SLIDE, 3f); e.slideV = 0f; e.dir = if (e.x < W / 2) 1 else -1 }
            r < 0.84f -> e.set(St.DANCE, fr(3f, 6f))
            r < 0.90f && vSt != Vs.OFF && vSt != Vs.OUT -> { e.set(St.HUG, 6f) }
            else -> { e.set(St.IDLE, fr(1.5f, 4f)); if (chance(0.4f)) e.say(intArrayOf(4, 2, 6)[rnd.nextInt(3)], 1.6f) }
        }
    }

    private fun throwBall(from: Elf, to: Elf) {
        val hx = from.x + from.dir * 5f * s; val hy = stageTop(from.x) - 16f * s
        val txh = to.x; val tyh = stageTop(to.x) - 15f * s
        val T = 0.9f; val g = 200f * u
        val vx = (txh - hx) / T; val vy = (tyh - hy - 0.5f * g * T * T) / T
        balls.add(Ball(hx, hy, vx, vy, from, to))
    }

    private fun updateBalls(dt: Float) {
        val g = 200f * u
        val it = balls.iterator()
        while (it.hasNext()) {
            val b = it.next()
            val ox = b.x
            b.vy += g * dt; b.x += b.vx * dt; b.y += b.vy * dt
            val tg = b.target
            var hit = false
            if (tg != null) {
                // muraille de la cible
                if (tg.wallH > 0.2f) {
                    val wx = tg.wallX; val top = stageTop(wx) - 9f * u * tg.wallH
                    if ((ox - wx) * (b.x - wx) <= 0f && b.y > top) { hit = true; puff(wx, b.y, 8); tg.wallH = max(0.25f, tg.wallH - 0.15f) }
                }
                if (!hit && (tg.st == St.FIGHT || tg.st == St.WALL || b.yeti)) {
                    val hy = stageTop(tg.x) - (if (tg.pose.crouch > 0.5f) 9f else 15f) * s - tg.jump
                    if (abs(b.x - tg.x) < 4.5f * s && abs(b.y - hy) < 5f * s && tg.pose.crouch < 0.5f) {
                        hit = true; puff(b.x, b.y, 10)
                        if (chance(0.35f) || b.yeti) { tg.snowFace = 1.6f; tg.kb = sign(b.vx) * 40f * u; tg.say(5, 1.4f) } else tg.say(6, 1.2f)
                    }
                }
            }
            if (!hit && b.y >= stageTop(b.x)) { hit = true; puff(b.x, stageTop(b.x), 6); deposit(stage, b.x, 0.4f * u, stageMax) }
            if (hit || b.x < -20f * u || b.x > W + 20f * u || b.y > H) it.remove()
        }
    }

    // ---------------------------------------------------------------- visiteur
    private fun startVisitor() {
        if (vSt != Vs.OFF) return
        vX = fr(0.15f, 0.7f) * W
        vPose.dir = if (chance(0.5f)) 1 else -1
        if (theme.id == 0 || theme.id == 1) { vSt = Vs.IN; vT = 0f; vPose.emerge = 0f }
        else { vSt = Vs.WALK; vX = if (vPose.dir > 0) -20f * u else W + 20f * u; vTx = fr(0.2f, 0.7f) * W; vPose.emerge = 1f }
        vLife = fr(35f, 55f)
    }

    private fun updateVisitor(dt: Float) {
        if (vSt == Vs.OFF) return
        vT += dt; vLife -= dt
        vPose.wave = 0f; vPose.joy = 0f; vPose.walk = -1f; vPose.sneeze = 0f
        when (vSt) {
            Vs.IN -> { vPose.emerge = min(1f, vT / 1.6f); if (chance(dt * 8f)) debris(vX + fr(-10f, 10f) * u, stageTop(vX), fr(-30f, 30f) * u, -fr(30f, 70f) * u, 0.8f, pileColor(), u, 120f * u); if (vT > 1.6f) nextV() }
            Vs.WALK -> {
                val d = vTx - vX; vPose.dir = if (d > 0) 1 else -1
                val step = 20f * u * dt
                if (abs(d) <= step) { vX = vTx; nextV() } else { vX += step * vPose.dir; vWalkPh += step / (2.5f * u); vPose.walk = vWalkPh }
            }
            Vs.WAVE -> { vPose.wave = 1f; if (vT > vDur) nextV() }
            Vs.JOY -> { vPose.joy = 1f; if (vT > vDur) nextV() }
            Vs.SIT -> { if (vT > vDur) nextV() }
            Vs.SNEEZE -> {
                vPose.sneeze = if (vT < 0.8f) 1f else 0f
                if (vT > 0.8f && vT - dt <= 0.8f) for (q in 0 until 30) debris(vX + vPose.dir * 8f * s, stageTop(vX) - 13f * s, vPose.dir * fr(30f, 120f) * u, -fr(0f, 60f) * u, fr(0.8f, 1.4f), Art.SNOW, fr(0.6f, 1.4f) * u, 60f * u)
                if (vT > vDur) nextV()
            }
            Vs.OUT -> {
                if (theme.id == 0 || theme.id == 1) { vPose.emerge = 1f - vT / 1.4f; if (vT > 1.4f) vSt = Vs.OFF }
                else { vPose.walk = vWalkPh; vWalkPh += dt * 8f; vX += vPose.dir * 26f * u * dt; if (vX < -30f * u || vX > W + 30f * u) vSt = Vs.OFF }
            }
        }
    }

    private fun nextV() {
        vT = 0f
        if (vLife <= 0f) {
            vSt = Vs.OUT
            if (theme.id >= 2) vPose.dir = if (vX > W / 2) 1 else -1
            return
        }
        val r = fr()
        when {
            r < 0.3f -> { vSt = Vs.WALK; vTx = fr(0.1f, 0.9f) * W }
            r < 0.5f -> { vSt = Vs.WAVE; vDur = 2.5f; for (e in elves) if (!e.busy() && e.st != St.SLEEP && e.surf < 0 && chance(0.6f)) e.set(St.HUG, fr(4f, 7f)) }
            r < 0.65f -> { vSt = Vs.JOY; vDur = 2f }
            r < 0.8f && theme.id == 0 -> { vSt = Vs.SNEEZE; vDur = 2f }
            r < 0.9f && theme.id == 0 -> { // le yeti lance une boule à un lutin
                vSt = Vs.WAVE; vDur = 1.2f
                elves.filter { it.st != St.SLEEP && it.surf < 0 }.minByOrNull { abs(it.x - vX) }?.let { tg ->
                    val hx = vX; val hy = stageTop(vX) - 22f * s; val T = 0.8f; val g = 200f * u
                    balls.add(Ball(hx, hy, (tg.x - hx) / T, (stageTop(tg.x) - 15f * s - hy - 0.5f * g * T * T) / T, null, tg, yeti = true))
                }
            }
            else -> { vSt = Vs.SIT; vDur = 3f }
        }
    }

    // ---------------------------------------------------------------- toucher
    fun tap(x: Float, y: Float) {
        if (W == 0) return
        val e = elves.filter { elfVisible(it) }.minByOrNull { hypot(it.x - x, elfTop(it) - 12f * s - it.jump - y) }
        if (e != null && e.st != St.HOP && hypot(e.x - x, elfTop(e) - 12f * s - e.jump - y) < 22f * u) {
            if (e.jump == 0f) { e.vj = 85f * u; e.jump = 0.01f }
            if (e.st == St.BED) { e.say(6, 2f) } else e.say(if (chance(0.5f)) 5 else 0, 1.8f)
            return
        }
        if (vSt != Vs.OFF && hypot(vX - x, stageTop(vX) - 12f * s - y) < 26f * u) { vSt = Vs.JOY; vT = 0f; vDur = 2f; return }
        for (b in builds) if (abs(b.x - x) < 12f * u && y < stageTop(b.x) + 4f * u && y > stageTop(b.x) - 30f * u) { b.wave = 2f; puff(b.x, stageTop(b.x) - 10f * u, 6); return }
        // ailleurs : les flocons s'écartent et une petite poudreuse s'envole
        val r = 60f * u
        for (i in 0 until np) {
            val ddx = px[i] - x; val ddy = py[i] - y; val d = hypot(ddx, ddy)
            if (d < r && d > 0.1f) pvx[i] += ddx / d * (r - d) * 3f
        }
        for (q in 0 until 12) { val a = q * 6.283f / 12f; debris(x, y, cos(a) * 40f * u, sin(a) * 40f * u, 0.6f, C.argb(220, 255, 255, 255), 0.8f * u, 0f) }
        if (abs(y - stageTop(x)) < 14f * u) {
            val c = col(x); for (k in -3..3) { val j = c + k; if (j in 0 until ncol) stage[j] = max(1f * u, stage[j] - 1.5f * u) }
            puff(x, stageTop(x), 14, pileColor())
        }
    }

    // ================================================================= dessin
    private fun buildLayers(g: Gfx) {
        layersDirty = false
        val ph = photo
        if (cfg.usePhoto && ph != null) {
            sky = null; mountains = null
            return
        }
        val sw = W + par.toInt() * 2
        if (cfg.scenery) {
            sky = backdrop.buildSky(g, theme, sw, H, u)
            mountains = backdrop.buildFar(g, theme, W + par.toInt() * 4, H, u)
            return
        }
        val l = g.newLayer(sw, H); val q = l.gfx
        val th = theme
        q.linear(0f, 0f, 0f, H * 0.55f, th.skyTop, th.skyMid); q.rect(0f, 0f, sw.toFloat(), H * 0.55f + 1f)
        q.linear(0f, H * 0.55f, 0f, H.toFloat(), th.skyMid, th.skyBot); q.rect(0f, H * 0.55f, sw.toFloat(), H.toFloat())
        val r = Random(7)
        for (i in 0 until (sw * H / 9000)) {
            val y = r.nextFloat().pow(1.6f) * H * 0.85f
            q.color(C.argb(60 + r.nextInt(150), 255, 255, 255)); q.circle(r.nextFloat() * sw, y, (0.3f + r.nextFloat() * 0.6f) * u)
        }
        // lune
        val mx = sw * 0.24f; val my = max(H * 0.12f, 50f * u)
        Art.glow(q, mx, my, 45f * u, th.moon, 0.25f)
        q.radial(mx - 4f * u, my - 4f * u, 18f * u, C.mix(th.moon, -1, 0.5f), th.moon); q.circle(mx, my, 14f * u)
        q.color(C.alpha(C.mix(th.moon, C.rgb(0x8080A0), 0.4f), 0.35f)); q.circle(mx + 4f * u, my - 3f * u, 2.6f * u); q.circle(mx - 5f * u, my + 4f * u, 1.8f * u); q.circle(mx + 3f * u, my + 6f * u, 1.3f * u)
        sky = l
        // montagnes (calque transparent, défile un peu plus vite)
        val mw = W + par.toInt() * 4
        val m = g.newLayer(mw, H); val mq = m.gfx
        mq.clear(0)
        fun range(base: Float, amp: Float, col: Int, seed: Int, caps: Boolean) {
            val rr = Random(seed.toLong())
            mq.color(col); mq.beginPath(); mq.moveTo(0f, H.toFloat())
            var x = 0f; val pts = ArrayList<FloatArray>()
            while (x <= mw + 40f * u) { val y = base - rr.nextFloat() * amp; pts.add(floatArrayOf(x, y)); x += (30f + rr.nextFloat() * 50f) * u }
            mq.lineTo(0f, pts[0][1]); for (p in pts) mq.lineTo(p[0], p[1]); mq.lineTo(mw.toFloat(), H.toFloat()); mq.closePath(); mq.fillPath()
            if (caps && th.id == 0) {
                mq.color(C.argb(200, 235, 240, 255))
                for (k in 1 until pts.size - 1) {
                    val p = pts[k]; if (p[1] > pts[k - 1][1] || p[1] > pts[k + 1][1]) continue
                    val a = pts[k - 1]; val b = pts[k + 1]; val f = 0.22f
                    mq.beginPath(); mq.moveTo(p[0], p[1]); mq.lineTo(p[0] + (b[0] - p[0]) * f, p[1] + (b[1] - p[1]) * f)
                    mq.lineTo(p[0] + (b[0] - p[0]) * f * 0.5f, p[1] + (b[1] - p[1]) * f * 0.7f); mq.lineTo(p[0], p[1] + (b[1] - p[1]) * f * 0.5f)
                    mq.lineTo(p[0] + (a[0] - p[0]) * f * 0.5f, p[1] + (a[1] - p[1]) * f * 0.7f); mq.lineTo(p[0] + (a[0] - p[0]) * f, p[1] + (a[1] - p[1]) * f); mq.closePath(); mq.fillPath()
                }
            }
        }
        range(H * 0.72f, H * 0.12f, th.mount1, 3, false)
        range(H * 0.84f, H * 0.08f, th.mount2, 5, false)
        mountains = m
    }

    fun draw(g: Gfx) {
        if (W == 0) return
        if (calibMode) { g.color(Calib.PINK); g.rect(-2f, -2f, W + 2f, H + 2f); return }
        if (layersDirty) buildLayers(g)
        val ph = photo
        // 1. fond
        if (cfg.usePhoto && ph != null) {
            g.drawLayer(ph, 0f, 0f)
            if (cfg.veil > 0) {
                val v = cfg.veil / 100f
                g.linear(0f, 0f, 0f, H.toFloat(), C.argb((255 * v * 1.3f).toInt().coerceAtMost(255), 8, 12, 40), C.argb((255 * v * 0.6f).toInt(), 8, 12, 40))
                g.rect(0f, 0f, W.toFloat(), H.toFloat())
            }
        } else {
            sky?.let { g.drawLayer(it, -offset * par * 2f, 0f) }
            if (cfg.scenery) backdrop.drawBack(g, theme, t, W, H, u)
            // étoiles qui scintillent
            val r = Random(11)
            if (!cfg.scenery) for (i in 0 until 26) {
                val x = r.nextFloat() * W; val y = r.nextFloat().pow(1.5f) * H * 0.6f
                val a = 0.5f + 0.5f * sin(t * (1f + r.nextFloat() * 2f) + i)
                g.color(C.argb((200 * a).toInt(), 255, 255, 240)); Art.crystal(g, x, y, (1.2f + r.nextFloat()) * u * a, 0f, 0.35f * u)
            }
        }
        // 2. spectacle dans le ciel
        if (showT > 0f) drawShow(g)
        if (!(cfg.usePhoto && ph != null)) {
            mountains?.let { g.drawLayer(it, -offset * par * 4f, 0f) }
            if (cfg.scenery) backdrop.drawMid(g, theme, t, H, u, -offset * par * 4f)
        }
        if (cfg.iconDecor && ledgesOn() && boxes.isNotEmpty()) backdrop.drawExtras(g, theme, t, boxes, W, H, u)

        // 3. flocons lointains
        drawParticles(g, false)
        // 4. étoile filante et voyageur
        if (starOn) {
            val a = 1f - starT / 1.4f
            g.linear(starX, starY, starX + 70f * u, starY - 30f * u, C.argb((255 * a).toInt(), 255, 255, 230), C.argb(0, 255, 255, 230))
            g.line(starX, starY, starX + 70f * u, starY - 30f * u, 1.4f * u)
            Art.glow(g, starX, starY, 6f * u, C.rgb(0xFFFFE0), a)
        }
        if (flyerOn) drawFlyer(g)

        // 5. la scène des lutins
        if (cfg.showTree) {
            val tx = treeX(); val ty = stageTop(tx) + 1.5f * u
            when (theme.id) { 0 -> Art.xmasTree(g, tx, ty, s, t); 1 -> Art.autumnTree(g, tx, ty, s, t); 2 -> Art.palm(g, tx, ty, s, t); else -> Art.cherryTree(g, tx, ty, s, t) }
        }
        for (b in builds) drawBuild(g, b)
        if (vSt != Vs.OFF) Art.yeti(g, vX, stageTop(vX) + 1f * u, s, vPose, t, theme.id)
        for (gf in gifts) { val a = if (gf.gone > 3f) (6f - gf.gone) / 3f else 1f; if (a > 0f) { g.save(); Art.gift(g, gf.x, gf.y + 0.5f * u, s, C.alpha(gf.col, a), gf.open); g.restore() } }
        drawPile(g, stage, stageY, stageY + 2.4f * u, true)
        for (e in elves) if (e.wallH > 0f) drawWall(g, e)
        if (ledgesOn()) drawLedges(g)
        if (tableA > 0f && morning == 1) for (e in elves) if (e.st == St.PREP && e.tt in 3f..6.5f) Art.washBowl(g, e.x + e.dir * 6f * u, stageTop(e.x) + 0.5f * u, s, t)
        if (bedA > 0f) for (e in elves) {
            val bx = bedX(e); val fy = stageTop(bx) + 0.6f * u; val coat = theme.coats[e.idx % theme.coats.size]
            Art.bed(g, bx, fy, s, C.rgb(0x8B5A35), C.mix(coat, -1, 0.6f), bedA)
            Art.nightLamp(g, bx - 15.6f * s, fy - 12f * s, s, if (night) 1f else 0f, bedA)
        }
        fire?.let { f -> Art.campfire(g, f.x, stageTop(f.x) + 0.5f * u, s * 1.5f, t, min(1f, min(f.age, f.life / 3f)).coerceAtLeast(0f)) }
        for (e in elves) if (elfVisible(e)) drawElf(g, e)
        if (bedA > 0f) for (e in elves) {
            val bx = bedX(e); val fy = stageTop(bx) + 0.6f * u
            Art.blanket(g, bx, fy, s, theme.hats[e.idx % theme.hats.size], e.lie, 0.35f * sin(t * 1.6f + e.idx) * e.lie, bedA)
        }
        hatO?.let { h -> val o = h.owner; Art.hatOnly(g, h.x, h.y - 0.5f * u, s, o.dir.toFloat(), h.rot, theme.hats[o.idx % theme.hats.size], theme.id) }
        if (tableA > 0f) {
            val tx = tableX(); val ty = stageTop(tx) + 0.8f * u
            Art.table(g, tx, ty, s, tableHalf(), tableA)
            if (tableA >= 1f) for (e in elves) { val sx = seatX(e); val top = ty - 11f * s
                Art.croissant(g, sx + 3.5f * s, top, s * 1.1f)
                if (!(e.st == St.SEAT && e.pose.cup)) Art.mug(g, sx - 3f * s, top, s * 1.1f, t + e.idx, C.rgb(0xE84A5F), true) }
        }
        for (b in balls) Art.ball(g, b.x, b.y, 1.5f * u, Art.SNOW, Art.SNOW_SHADE)
        for (e in elves) if (e.bubble >= 0 && elfVisible(e)) {
            val a = min(1f, e.bubbleT * 3f)
            Art.bubble(g, e.x, (if (e.st == St.HOP) e.flyY else elfTop(e)) - (if (e.lie > 0.5f) 19f else 29f) * s - e.jump, s, e.bubble, a)
        }
        if (vSt != Vs.OFF && vSt == Vs.JOY) Art.bubble(g, vX, stageTop(vX) - 30f * s, s, 0, 1f)

        // 6. neige du bas
        if (cfg.bottomSnow) drawPile(g, ground, groundY, H + 2f, false)
        // 7. flocons proches, éclats
        drawParticles(g, true)
        for (i in 0 until nd) {
            val a = (dlife[i] / dmax[i]).coerceIn(0f, 1f)
            g.color(C.alpha(dcol[i], a)); g.circle(dx[i], dy[i], dsz[i])
        }
    }

    private fun drawParticles(g: Gfx, near: Boolean) {
        val photoBg = cfg.usePhoto && photo != null
        for (i in 0 until np) {
            val d = pd[i]
            if ((d > 0.5f) != near) continue
            var a = 0.45f + 0.55f * d
            if (pland[i] == 0 && pkind[i] != 4) { val rem = pend[i] + 25f * u - py[i]; if (rem < 25f * u) a *= (rem / (25f * u)).coerceIn(0f, 1f) }
            val x = px[i]; val y = py[i]; val r = pr[i]
            when (pkind[i]) {
                1 -> { // feuille
                    g.save(); g.translate(x, y); g.rotate(prot[i]); g.scale(1f, 0.45f + 0.55f * abs(sin(t * 2f + pph[i])))
                    g.color(C.alpha(pcol[i], a)); g.beginPath(); g.moveTo(-r * 1.4f, 0f); g.quadTo(0f, -r * 1.1f, r * 1.4f, 0f); g.quadTo(0f, r * 1.1f, -r * 1.4f, 0f); g.closePath(); g.fillPath()
                    g.color(C.alpha(C.rgb(0x6B3A1A), a * 0.6f)); g.line(-r * 1.2f, 0f, r * 1.2f, 0f, 0.25f * u)
                    g.restore()
                }
                3 -> { // pétale
                    g.save(); g.translate(x, y); g.rotate(prot[i]); g.scale(1f, 0.5f + 0.5f * abs(sin(t * 2.2f + pph[i])))
                    g.color(C.alpha(pcol[i], a)); g.oval(-r, -r * 0.6f, r, r * 0.6f)
                    g.restore()
                }
                4 -> { // bulle de savon
                    g.color(C.argb((90 * a).toInt(), 200, 230, 255)); g.circle(x, y, r)
                    g.color(C.argb((200 * a).toInt(), 255, 255, 255)); g.arc(x, y, r * 0.75f, 200f, 70f, 0.35f * u)
                }
                2 -> { g.color(C.alpha(pcol[i], a)); g.circle(x, y, r) }
                else -> {
                    if (photoBg) { g.color(C.argb((70 * a).toInt(), 20, 40, 80)); g.circle(x, y + 0.25f * u, r + 0.45f * u) }
                    if (r > 2.0f * u) {
                        g.color(C.argb((235 * a).toInt(), 255, 255, 255)); Art.crystal(g, x, y, r * 1.25f, prot[i] + t * 20f, 0.38f * u)
                        g.circle(x, y, r * 0.35f)
                    } else { g.color(C.argb((235 * a).toInt(), 255, 255, 255)); g.circle(x, y, r) }
                }
            }
        }
    }

    private fun drawPile(g: Gfx, a: FloatArray, base: Float, bottom: Float, ledge: Boolean) {
        val top = theme.pileTop; val shade = theme.pileShade
        if (ledge) { // ombre douce sous l'étagère
            g.linear(0f, bottom, 0f, bottom + 6f * u, C.argb(55, 10, 20, 45), C.argb(0, 10, 20, 45)); g.rect(0f, bottom, W.toFloat(), bottom + 6f * u)
        }
        var minY = base
        for (i in 0 until ncol) minY = min(minY, base - a[i])
        g.linear(0f, minY, 0f, bottom, top, shade)
        g.beginPath(); g.moveTo(-2f, bottom)
        g.lineTo(-2f, base - a[0])
        var i = 0
        while (i < ncol - 1) {
            val x0 = i * cw + cw / 2; val y0 = base - a[i]; val x1 = (i + 1) * cw + cw / 2; val y1 = base - a[i + 1]
            g.quadTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2)
            i++
        }
        g.lineTo(W + 2f, base - a[ncol - 1]); g.lineTo(W + 2f, bottom)
        if (ledge) { g.quadTo(W / 2f, bottom + 1.2f * u, -2f, bottom) }
        g.closePath(); g.fillPath()
        // reflet sur le dessus
        g.color(C.argb(120, 255, 255, 255))
        g.beginPath(); g.moveTo(0f, base - a[0] + 0.6f * u)
        i = 0
        while (i < ncol - 1) { g.lineTo(i * cw + cw / 2, base - a[i] + 0.6f * u); i += 2 }
        g.strokePath(0.6f * u)
        // petites taches (feuilles, pétales, coquillages)
        if (theme.pileDots.isNotEmpty()) {
            var k = 3
            while (k < ncol) { val h = a[k]; if (h > 1.5f * u) { g.color(theme.pileDots[(k * 7) % theme.pileDots.size]); g.circle(k * cw, base - h * ((k * 13 % 7) / 10f + 0.2f), 0.8f * u) }; k += 5 }
        }
    }

    private fun drawLedges(g: Gfx) {
        for (L in ledges) {
            val n = L.pile.size
            if (ghostIcons) {   // aperçu : silhouette de l'icône
                g.color(C.argb(70, 255, 255, 255)); g.beginPath()
                for (k in 0 until n) { val x = (L.c0 + k) * cw + cw / 2; if (k == 0) g.moveTo(x, L.top[k]) else g.lineTo(x, L.top[k]) }
                for (k in n - 1 downTo 0) g.lineTo((L.c0 + k) * cw + cw / 2, L.bot[k])
                g.closePath(); g.fillPath()
            }
            var any = false; var mn = Float.MAX_VALUE
            for (k in 0 until n) { if (L.pile[k] > 0.35f * u) any = true; mn = min(mn, L.top[k] - L.pile[k]) }
            if (!any) continue
            g.linear(0f, mn, 0f, mn + 6f * u, theme.pileTop, theme.pileShade)
            g.beginPath()
            var k0 = 0; while (k0 < n - 1 && L.pile[k0] < 0.2f * u) k0++
            var k1 = n - 1; while (k1 > k0 && L.pile[k1] < 0.2f * u) k1--
            g.moveTo((L.c0 + k0) * cw + cw / 2, L.top[k0] + 0.8f * u)
            for (k in k0..k1) { val x = (L.c0 + k) * cw + cw / 2; g.lineTo(x, L.top[k] - L.pile[k]) }
            for (k in k1 downTo k0) g.lineTo((L.c0 + k) * cw + cw / 2, L.top[k] + 0.8f * u)
            g.closePath(); g.fillPath()
        }
    }

    private fun drawWall(g: Gfx, e: Elf) {
        val a = if (e.wallFade > 0f) (e.wallFade / 2.5f) else 1f
        val x = e.wallX; val y = stageTop(x) + 0.5f * u; val h = 9f * u * e.wallH
        val c = pileColor(); val cd = if (theme.id == 0) C.rgb(0xB8D0EA) else theme.pileShade
        g.linear(x, y - h, x, y, C.alpha(c, a), C.alpha(cd, a))
        g.rrect(x - 3f * u, y - h, x + 3f * u, y, 1.6f * u)
        g.color(C.argb((70 * a).toInt(), 120, 150, 190))
        var yy = y - 3f * u; while (yy > y - h + 1f * u) { g.line(x - 2.6f * u, yy, x + 2.6f * u, yy, 0.3f * u); yy -= 3f * u }
    }

    private fun slopeDeg(e: Elf) = Math.toDegrees(atan(slopeAt(e).toDouble())).toFloat()

    private fun drawElf(g: Gfx, e: Elf) {
        val th = theme
        val coat = th.coats[e.idx % th.coats.size]; val hat = th.hats[e.idx % th.hats.size]
        val k = e.tsc
        if (k < 0.03f) return
        val ss = s * k
        val y = (if (e.st == St.HOP) e.flyY else elfTop(e)) + 0.6f * u - e.jump
        // assis : posé sur le bord, jambes dans le vide
        val yy = if (e.pose.sit) elfTop(e) + 1.8f * u else y
        g.save()
        when {
            e.lie > 0.001f -> {          // couché dans son lit, la tête sur l'oreiller (à gauche)
                g.translate(e.x + 12f * ss * e.lie, y - 11f * ss * e.lie); g.rotate(-90f * e.lie)
                Art.elf(g, 0f, 0f, ss, coat, hat, th.id, e.pose, t + e.idx)
            }
            e.ang > 0.001f -> {          // ange de neige
                g.translate(e.x + 8f * ss * e.ang, y - 3.4f * ss * e.ang); g.rotate(-90f * e.ang)
                Art.elf(g, 0f, 0f, ss, coat, hat, th.id, e.pose, t + e.idx)
            }
            else -> {
                val free = !e.pose.sit && e.st != St.HOP && e.st != St.TELE
                val lean = if (free) (wind / (260f * u) * 12f).coerceIn(-12f, 12f) else 0f
                val a = (if (free) slopeDeg(e) * 0.7f else 0f) + lean
                if (a != 0f) { g.translate(e.x, yy); g.rotate(a); g.translate(-e.x, -yy) }
                if (e.rot != 0f) { val cy = yy - 12f * ss; g.translate(e.x, cy); g.rotate(e.rot); g.translate(-e.x, -cy) }
                if (e.st == St.SPIN) { val sx = cos(e.spinA); g.translate(e.x, 0f); g.scale(if (abs(sx) < 0.08f) 0.08f else sx, 1f); g.translate(-e.x, 0f) }
                val jx = if (e.shiver) sin(t * 45f + e.idx) * 0.35f * u else 0f
                Art.elf(g, e.x + jx, yy, ss, coat, hat, th.id, e.pose, t + e.idx)
            }
        }
        g.restore()
        if (e.st == St.JUGGLE) for (q in 0 until 3) {
            val ph = ((t * 1.7f + q / 3f) % 1f) * 6.2832f
            Art.ball(g, e.x + sin(ph) * 6f * s, yy - 18f * s + cos(ph) * 6.5f * s, 2.2f * s, Art.SNOW, Art.SNOW_SHADE)
        }
    }

    private fun drawBuild(g: Gfx, b: Build) {
        val y = stageTop(b.x) + 1.2f * u
        g.save()
        if (b.dying) { g.translate(b.x, y); g.scale(1f, b.fade.coerceIn(0.05f, 1f)); g.translate(-b.x, -y) }
        when (b.kind) {
            0 -> Art.snowman(g, b.x, y, s, b.prog, t, if (b.wave > 0f) 1f else 0f)
            1 -> Art.igloo(g, b.x, y, s, b.prog, if (night || hour >= 17 || hour < 8) 0.8f + 0.2f * sin(t * 3f) else 0.25f)
            2 -> Art.pumpkin(g, b.x, y, s, b.prog, t)
            3 -> Art.sandcastle(g, b.x, y, s, b.prog)
            else -> Art.egg(g, b.x, y, s, b.prog, b.hue)
        }
        g.restore()
    }

    private fun drawFlyer(g: Gfx) {
        val y = flyerY + sin(t * 1.5f) * 4f * u
        when (theme.id) {
            0 -> {
                for (k in 1..8) { val tx = flyerX - flyerDir * k * 7f * u; g.color(C.argb(180 - k * 20, 255, 240, 180)); Art.crystal(g, tx, y + 2f * u + sin(t * 9f + k) * 2f * u, (1.6f - k * 0.12f) * u, t * 90f, 0.35f * u) }
                Art.sleigh(g, flyerX, y, s * 0.9f, flyerDir, t)
            }
            1 -> Art.witch(g, flyerX, y, s, flyerDir, t)
            2 -> for (k in 0 until 3) Art.gull(g, flyerX - flyerDir * k * 16f * u, y + (k % 2) * 8f * u + sin(t * 2f + k) * 3f * u, s, flyerDir, t + k)
            else -> { Art.bell(g, flyerX, y, s, t); Art.bell(g, flyerX - flyerDir * 18f * u, y + 6f * u, s * 0.85f, t + 1f) }
        }
    }

    private fun drawShow(g: Gfx) {
        val f = min(1f, min(showDur - showT, showT) / 3f).coerceIn(0f, 1f)
        when (theme.id) {
            0 -> { // aurore boréale
                val top = H * 0.04f; val bot = stageY * 0.95f
                val cols = intArrayOf(C.rgb(0x6CFFB0), C.rgb(0x7AE0FF), C.rgb(0xC08CFF))
                for (k in 0 until 3) {
                    val c = cols[k]
                    g.linear(0f, top, 0f, bot, C.alpha(c, 0f), C.alpha(c, 0.32f * f))
                    g.beginPath()
                    val n = 10
                    for (q in 0..n) {
                        val x = q * W / n.toFloat(); val y = top + (bot - top) * (0.35f + 0.2f * sin(q * 0.8f + t * 0.4f + k * 2f) + 0.1f * k)
                        if (q == 0) g.moveTo(x, y) else g.lineTo(x, y)
                    }
                    for (q in n downTo 0) {
                        val x = q * W / n.toFloat(); val y = top + (bot - top) * (0.75f + 0.15f * sin(q * 0.6f + t * 0.5f + k))
                        g.lineTo(x, y)
                    }
                    g.closePath(); g.fillPath()
                }
            }
            1 -> { // chauves-souris
                for (k in 0 until 6) {
                    val x = ((t * 40f * u + k * W / 5f) % (W + 40f * u)) - 20f * u; val y = stageY * (0.25f + 0.1f * k % 0.5f) + sin(t * 3f + k) * 10f * u
                    val fl = sin(t * 14f + k) * 3f * u
                    g.color(C.argb((220 * f).toInt(), 30, 20, 40))
                    g.oval(x - 1.6f * u, y - 1.2f * u, x + 1.6f * u, y + 1.4f * u)
                    g.beginPath(); g.moveTo(x, y); g.quadTo(x - 3f * u, y - 3f * u - fl, x - 7f * u, y - fl); g.quadTo(x - 4f * u, y + 0f, x, y + 1f * u); g.closePath(); g.fillPath()
                    g.beginPath(); g.moveTo(x, y); g.quadTo(x + 3f * u, y - 3f * u - fl, x + 7f * u, y - fl); g.quadTo(x + 4f * u, y + 0f, x, y + 1f * u); g.closePath(); g.fillPath()
                }
            }
            2 -> { /* feux d'artifice : les éclats sont dans les débris */ }
            else -> { // arc-en-ciel
                val cols = intArrayOf(C.rgb(0xFF6B6B), C.rgb(0xFFB86B), C.rgb(0xFFF06B), C.rgb(0x7BE07B), C.rgb(0x6BB8FF), C.rgb(0xB08CFF))
                val cx = W * 0.5f; val cy = stageY + 10f * u; val r0 = min(W * 0.55f, stageY * 0.9f)
                for (k in cols.indices) { g.color(C.alpha(cols[k], 0.35f * f)); g.arc(cx, cy, r0 - k * 3.2f * u, 180f, 180f, 3.4f * u) }
            }
        }
    }

    // ---------------------------------------------------------------- pour les aperçus
    fun debugPrime(seconds: Float, step: Float = 1f / 24f) { var k = 0f; while (k < seconds) { update(step); k += step } }
    fun debugFill(stageAmount: Float, groundAmount: Float) { for (i in 0 until ncol) { stage[i] = stageAmount * u * (0.8f + 0.4f * fr()); ground[i] = groundAmount * u * (0.8f + 0.4f * fr()) } }
    fun debugBuild(x: Float, kind: Int, prog: Float) { val b = Build(x * W, kind); b.prog = prog; builds.add(b) }
    fun debugElf(i: Int, x: Float, state: String) {
        val e = elves.getOrNull(i) ?: return
        e.x = x * W
        when (state) {
            "sit" -> e.set(St.SIT, 999f); "sleep" -> { e.set(St.BED, 999f); e.dir = 1 }; "wave" -> e.set(St.WAVE, 999f); "dance" -> e.set(St.DANCE, 999f)
            "party" -> e.set(St.PARTY, 999f); "walk" -> e.goTo(e.x + 200f * u, St.IDLE, 2f)
        }
    }
    fun debugFight(a: Int, b: Int) {
        val l = elves[a]; val r = elves[b]; l.partner = r; r.partner = l
        l.dir = 1; r.dir = -1; l.set(St.FIGHT, 999f); r.set(St.FIGHT, 999f); l.wallH = 1f; r.wallH = 1f
        l.wallX = l.x + 8f * u; r.wallX = r.x - 8f * u; l.phase = 1; l.phaseT = 99f; r.phase = 0; r.phaseT = 99f
        balls.add(Ball(l.x + 30f * u, stageTop(l.x) - 30f * u, 0f, 0f, l, r))
    }
    fun debugSay(i: Int, k: Int) { elves.getOrNull(i)?.say(k, 99f) }
    fun debugFlyer(x: Float) { startFlyer(); flyerX = x * W; flyerDir = 1 }
    fun debugShow() { showDur = 30f; showT = 15f }
    fun debugVisitor(x: Float, mode: Int) { startVisitor(); vX = x * W; vSt = if (mode == 1) Vs.WAVE else Vs.WALK; vTx = vX; vDur = 999f; vLife = 999f; vPose.emerge = 1f }
    fun debugLedgeFill(amount: Float) { for (L in ledges) for (k in L.pile.indices) L.pile[k] = min(L.cap[k], amount * u) }
    fun debugElfOnLedge(i: Int, li: Int, state: String) { val e = elves.getOrNull(i) ?: return; if (li >= ledges.size) return; e.surf = li; e.x = (ledges[li].wx0 + ledges[li].wx1) / 2; debugElf(i, e.x / W, state) }
    fun debugHop(i: Int, li: Int, f: Float) { val e = elves.getOrNull(i) ?: return; hop(e, li); e.tt = e.hDur * f }
    fun ledgeCount() = ledges.size
    fun debugDump(): String = elves.joinToString("\n") { e -> "elf ${e.idx} st=${e.st} surf=${e.surf} x=${e.x.toInt()} lie=${"%.2f".format(e.lie)}" }
    fun debugAct(i: Int, name: String, x: Float) {
        val e = elves.getOrNull(i) ?: return; e.x = x * W; e.partner = null
        when (name) {
            "angel" -> { e.set(St.ANGEL, 999f); e.phase = 0; e.tt = 1.5f }
            "juggle" -> e.set(St.JUGGLE, 999f); "star" -> { e.set(St.STAR, 999f); e.dir = 1 }
            "flip" -> { e.set(St.FLIP, 999f); e.phase = 9; e.tt = 0.31f }
            "spin" -> e.set(St.SPIN, 999f); "catch" -> e.set(St.CATCH, 999f); "yawn" -> e.set(St.YAWN, 999f)
            "bed" -> { e.x = bedX(e); e.set(St.BED, 999f); e.tt = 3f; e.lie = 1f }
        }
    }
    fun debugCampfire(x: Float) { if (fire == null) { fire = Fire(x * W); fire!!.age = 5f } ; val f = fire!!; var k = 0
        for (e in elves) { if (k >= 3) break; e.partner = null; e.x = f.x + (if (k % 2 == 0) -1 else 1) * (15f + 9f * (k / 2)) * u; e.set(St.ROAST, 999f); e.toast = 0.3f * k; k++ } }
    fun debugHat(i: Int) { gust = 150f * u; startHatChase() }
    fun debugNoEvents() { nextEvent = 1e9f; nextFight = 1e9f; nextBuild = 1e9f }
}
