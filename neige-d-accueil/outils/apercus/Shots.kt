import fr.neigedebureau.android.*
import java.awt.image.BufferedImage
import java.io.File
import javax.imageio.ImageIO

const val W = 1080; const val H = 2400
val out = File(System.getProperty("shots.dir", "/home/claude/shots")).also { it.mkdirs() }

fun photoLayer(path: String): Layer {
    val src = ImageIO.read(File(path))
    val l = AwtLayer(W, H)
    val sc = maxOf(W.toDouble() / src.width, H.toDouble() / src.height)
    val dw = (src.width * sc).toInt(); val dh = (src.height * sc).toInt()
    val g = l.img.createGraphics(); g.setRenderingHint(java.awt.RenderingHints.KEY_INTERPOLATION, java.awt.RenderingHints.VALUE_INTERPOLATION_BICUBIC)
    g.drawImage(src, (W - dw) / 2, (H - dh) / 2, dw, dh, null); g.dispose()
    return l
}

fun render(name: String, scene: Scene, crop: java.awt.Rectangle? = null, overlay: BufferedImage? = null) {
    val img = BufferedImage(W, H, BufferedImage.TYPE_INT_ARGB)
    val gg = img.createGraphics()
    scene.draw(AwtGfx(gg))
    if (overlay != null) gg.drawImage(overlay, 0, 0, W, H, null)
    gg.dispose()
    val o = if (crop != null) img.getSubimage(crop.x, crop.y, crop.width, crop.height) else img
    ImageIO.write(o, "png", File(out, "$name.png")); println("wrote $name")
}

fun mk(cfg: Config.() -> Unit = {}): Scene { val c = Config().apply(cfg); val s = Scene(c); s.resize(W, H); s.debugNoEvents(); return s }

fun main(args: Array<String>) {
    val which = args.firstOrNull() ?: "all"
    if (which == "stress") { Stress.run(); return }
    if (which == "icones") {
        val photo = System.getProperty("photo")
        val pink = fakeCalibScreenshot()
        ImageIO.write(pink, "png", File(out, "calib-rose.png"))
        val px = pink.getRGB(0, 0, pink.width, pink.height, null, 0, pink.width)
        val specs = Calib.analyze(px, pink.width, pink.height)
        println("objets trouvés : " + specs.size)
        val back = Calib.fromText(Calib.toText(specs, 0.5f)).first
        val s = mk { usePhoto = photo != null; elves = 5 }
        if (photo != null) s.setPhoto(photoLayer(photo))
        s.setLedges(back, 0.5f)
        println("rebords : " + s.ledgeCount())
        s.debugPrime(30f); s.debugLedgeFill(5f); s.debugFill(4f, 6f)
        s.debugElfOnLedge(0, 2, "sit"); s.debugElfOnLedge(1, 4, "wave"); s.debugElfOnLedge(2, 8, "sleep"); s.debugElfOnLedge(3, 0, "dance")
        s.debugHop(4, 6, 0.5f)
        s.debugPrime(0.4f)
        render("icones", s)
        render("icones-zoom", s, java.awt.Rectangle(0, 450, 1080, 1000))
        // simulation libre
        val s2 = mk { usePhoto = photo != null; elves = 4 }
        if (photo != null) s2.setPhoto(photoLayer(photo))
        s2.setLedges(back, 0.5f); s2.debugNoEvents()
        for (k in 1..3) { s2.debugPrime(150f); render("icones-libre-$k", s2, java.awt.Rectangle(0, 0, 1080, 2400)) }
        val s3 = mk { usePhoto = false; elves = 4 }; s3.ghostIcons = true; s3.setLedges(back, 0.5f); s3.debugPrime(60f); s3.debugLedgeFill(4f)
        render("icones-apercu", s3)
        return
    }
    if (which == "matin") {
        val photo = System.getProperty("photo")
        val pink = fakeCalibScreenshot()
        val specs = Calib.analyze(pink.getRGB(0, 0, 1080, 2400, null, 0, 1080), 1080, 2400)
        for ((name, clock) in listOf("lever" to (7 * 60 + 30), "petit-dej" to (7 * 60 + 40))) {
            val s = mk { usePhoto = photo != null; elves = 4 }
            if (photo != null) s.setPhoto(photoLayer(photo))
            s.setLedges(specs, 0.5f); s.debugNoEvents(); s.debugFill(4f, 6f)
            s.debugClock = clock
            s.debugPrime(if (clock == 450) 5f else 40f)
            render("matin-$name", s, java.awt.Rectangle(0, 250, 1080, 300))
        }
        // plafonds bas : lutins posés sur les icônes, on les laisse vivre
        val s = mk { usePhoto = photo != null; elves = 6 }
        if (photo != null) s.setPhoto(photoLayer(photo))
        s.setLedges(specs, 0.5f); s.debugNoEvents(); s.debugLedgeFill(3f)
        s.debugClock = 15 * 60
        for (i in 0 until 6) s.debugElfOnLedge(i, intArrayOf(0, 2, 5, 8, 10, 14)[i], "walk")
        for (k in 1..3) { s.debugPrime(4f); println(s.debugDump()); render("plafond-$k", s, java.awt.Rectangle(0, 450, 1080, 1200)) }
        return
    }
    if (which == "v15") {
        val photo = System.getProperty("photo")
        val pink = fakeCalibScreenshot()
        val specs = Calib.analyze(pink.getRGB(0, 0, 1080, 2400, null, 0, 1080), 1080, 2400)
        val names = listOf("hiver", "automne", "ete", "printemps")
        for (k in 0 until 4) {
            val s = mk { theme = k + 1; elves = 3; scenery = true }
            s.setLedges(specs, 0.5f); s.debugNoEvents(); s.ghostIcons = true
            s.debugPrime(3f + k * 1.7f); s.debugLedgeFill(3f)
            render("v15-" + names[k], s)
        }
        if (photo != null) {
            val s = mk { theme = 1; elves = 3; usePhoto = true; iconDecor = true }
            s.setPhoto(photoLayer(photo)); s.setLedges(specs, 0.5f); s.debugNoEvents(); s.debugPrime(5f); s.debugLedgeFill(3f)
            render("v15-photo-decors", s)
        }
        return
    }
    if (which == "v14") {
        val photo = System.getProperty("photo")
        val pink = fakeCalibScreenshot()
        val specs = Calib.analyze(pink.getRGB(0, 0, 1080, 2400, null, 0, 1080), 1080, 2400)
        // lits, la nuit
        run {
            val s = mk { usePhoto = photo != null; elves = 5 }
            if (photo != null) s.setPhoto(photoLayer(photo))
            s.setLedges(specs, 0.5f); s.debugNoEvents(); s.debugFill(4f, 6f); s.debugClock = 23 * 60
            s.debugPrime(1f)
            for (i in 0 until 5) s.debugAct(i, if (i == 2) "yawn" else "bed", 0.2f)
            s.debugPrime(1f)
            render("v14-lits", s, java.awt.Rectangle(0, 250, 1080, 330))
        }
        // animations
        run {
            val s = mk { usePhoto = photo != null; elves = 6 }
            if (photo != null) s.setPhoto(photoLayer(photo))
            s.setLedges(specs, 0.5f); s.debugNoEvents(); s.debugFill(4f, 6f); s.debugClock = 14 * 60
            s.debugAct(0, "angel", 0.10f); s.debugAct(1, "juggle", 0.24f); s.debugAct(2, "star", 0.38f); s.debugAct(3, "flip", 0.52f); s.debugAct(4, "spin", 0.66f); s.debugAct(5, "catch", 0.78f)
            s.debugPrime(0.6f)
            render("v14-anims", s, java.awt.Rectangle(0, 250, 1080, 330))
        }
        run {
            val s = mk { usePhoto = photo != null; elves = 4 }
            if (photo != null) s.setPhoto(photoLayer(photo))
            s.setLedges(specs, 0.5f); s.debugNoEvents(); s.debugFill(4f, 6f); s.debugClock = 17 * 60
            s.debugCampfire(0.4f); s.debugElf(3, 0.8f, "wave"); s.debugPrime(1.5f); s.debugPrime(0.0f)
            render("v14-feu", s, java.awt.Rectangle(0, 250, 1080, 330))
        }
        run {
            val s = mk { usePhoto = photo != null; elves = 3 }
            if (photo != null) s.setPhoto(photoLayer(photo))
            s.setLedges(specs, 0.5f); s.debugNoEvents(); s.debugFill(4f, 6f); s.debugClock = 14 * 60
            s.debugHat(0); s.debugPrime(1.2f)
            render("v14-bonnet", s, java.awt.Rectangle(0, 250, 1080, 330))
        }
        return
    }
    if (which == "naturel") {
        val photo = System.getProperty("photo"); val c = Config().apply { usePhoto = photo != null }
        val s = Scene(c); s.resize(W, H); if (photo != null) s.setPhoto(photoLayer(photo))
        for (k in 1..4) { s.debugPrime(120f); render("naturel-$k", s, java.awt.Rectangle(0, 0, 1080, 760)) }
        return
    }
    val photo = System.getProperty("photo")
    if (which == "all" || which == "nuit") {
        val s = mk(); s.debugPrime(20f); s.debugFill(5f, 7f)
        s.debugBuild(0.12f, 0, 1f); s.debugBuild(0.55f, 1, 1f)
        s.debugElf(0, 0.30f, "wave"); s.debugElf(1, 0.42f, "sit"); s.debugElf(2, 0.68f, "dance"); s.debugSay(1, 0)
        s.debugFlyer(0.45f); s.debugShow(); s.debugPrime(0.5f)
        render("nuit", s)
        render("nuit-zoom", s, java.awt.Rectangle(0, 0, 1080, 760))
    }
    if (which == "all" || which == "bataille") {
        val s = mk { elves = 4 }; s.debugPrime(5f); s.debugFill(4f, 6f)
        s.debugElf(0, 0.2f, ""); s.debugElf(1, 0.55f, ""); s.debugFight(0, 1); s.debugElf(2, 0.38f, "sleep"); s.debugElf(3, 0.7f, "party")
        s.debugVisitor(0.5f, 1); s.debugBuild(0.06f, 0, 0.6f)
        s.debugPrime(0.3f)
        render("bataille-zoom", s, java.awt.Rectangle(0, 250, 1080, 400))
    }
    if (photo != null && (which == "all" || which == "photo")) {
        val s = mk { usePhoto = true; veil = 15 }; s.setPhoto(photoLayer(photo)); s.debugPrime(20f); s.debugFill(5f, 7f)
        s.debugBuild(0.15f, 0, 1f); s.debugElf(0, 0.35f, "wave"); s.debugElf(1, 0.5f, "sit"); s.debugElf(2, 0.62f, "walk"); s.debugSay(0, 2)
        s.debugFlyer(0.55f); s.debugPrime(0.5f)
        render("photo", s)
        render("photo-zoom", s, java.awt.Rectangle(0, 0, 1080, 760))
    }
    if (which == "all" || which == "themes") {
        for ((k, n) in listOf(2 to "automne", 3 to "ete", 4 to "printemps", 1 to "hiver")) {
            val s = mk { theme = k }; s.debugPrime(20f); s.debugFill(4f, 6f)
            s.debugBuild(0.15f, if (k == 2) 2 else if (k == 3) 3 else if (k == 4) 4 else 1, 1f)
            s.debugElf(0, 0.35f, "wave"); s.debugElf(1, 0.5f, "sit"); s.debugElf(2, 0.62f, "dance")
            s.debugVisitor(0.68f, 1); s.debugFlyer(0.4f); s.debugShow(); s.debugPrime(1.2f)
            render("theme-$n", s, java.awt.Rectangle(0, 0, 1080, 760))
        }
    }
}

object Stress {
    @JvmStatic fun run() {
        for (th in 0..4) for (dens in 0..2) {
            val c = Config().apply { theme = th; density = dens; demo = true; elves = 6; sleepAtNight = false }
            val s = Scene(c); s.resize(1080, 2400)
            run { val pink = fakeCalibScreenshot(); s.setLedges(Calib.analyze(pink.getRGB(0, 0, 1080, 2400, null, 0, 1080), 1080, 2400), 0.5f) }
            val img = java.awt.image.BufferedImage(1080, 2400, java.awt.image.BufferedImage.TYPE_INT_ARGB)
            val g = AwtGfx(img.createGraphics())
            val r = java.util.Random(th * 10L + dens)
            var t = 0f; var frames = 0
            while (t < 600f) {
                s.update(1f / 24f); t += 1f / 24f
                if (r.nextInt(200) == 0) s.tap(r.nextFloat() * 1080, r.nextFloat() * 2400)
                if (r.nextInt(400) == 0) s.randomEvent(r.nextInt(9))
                if (r.nextInt(60) == 0) s.debugClock = r.nextInt(24 * 60)
                if (r.nextInt(500) == 0) s.locked = !s.locked
                if (r.nextInt(700) == 0) s.setOffset(if (r.nextBoolean()) 0.5f else 0f)
                if (r.nextInt(5000) == 0) s.resize(1080, 2400)
                if (r.nextInt(3000) == 0) s.applyConfig(Config().apply { theme = th; demo = true; elves = r.nextInt(7); stagePct = 10 + r.nextInt(70) })
                if (frames++ % 48 == 0) s.draw(g)
            }
            println("stress ok theme=$th density=$dens")
        }
        run {
            val s = Scene(Config().apply { elves = 6 }); s.resize(1080, 2400)
            val pink = fakeCalibScreenshot(); s.setLedges(Calib.analyze(pink.getRGB(0, 0, 1080, 2400, null, 0, 1080), 1080, 2400), 0.5f)
            val img = java.awt.image.BufferedImage(1080, 2400, java.awt.image.BufferedImage.TYPE_INT_ARGB); val g = AwtGfx(img.createGraphics())
            var m = 7 * 60 + 20f
            while (m < 8 * 60 + 5) { s.debugClock = m.toInt(); s.update(1f / 24f); m += 1f / 24f / 6f; if ((m * 100).toInt() % 50 == 0) s.draw(g) }
            println("matin ok")
        }
        // nuit
        val s = Scene(Config().apply { demo = true }); s.resize(720, 1600); s.debugPrime(300f); println("ok petit écran")
    }
}

fun fakeCalibScreenshot(): BufferedImage {
    val k = 1080.0 / 896.0
    val img = BufferedImage(1080, 2400, BufferedImage.TYPE_INT_RGB)
    val g = img.createGraphics()
    g.setRenderingHint(java.awt.RenderingHints.KEY_ANTIALIASING, java.awt.RenderingHints.VALUE_ANTIALIAS_ON)
    g.color = java.awt.Color(255, 0, 255); g.fillRect(0, 0, 1080, 2400)
    // voile du lanceur en haut et en bas
    g.paint = java.awt.GradientPaint(0f, 0f, java.awt.Color(0, 0, 0, 90), 0f, 260f, java.awt.Color(0, 0, 0, 0)); g.fillRect(0, 0, 1080, 260)
    g.paint = java.awt.GradientPaint(0f, 2000f, java.awt.Color(0, 0, 0, 0), 0f, 2400f, java.awt.Color(0, 0, 0, 110)); g.fillRect(0, 2000, 1080, 400)
    fun r(x0: Int, y0: Int, x1: Int, y1: Int, rad: Int, c: java.awt.Color) { g.color = c; g.fill(java.awt.geom.RoundRectangle2D.Double(x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, 2 * rad * k, 2 * rad * k)) }
    fun c(cx: Int, cy: Int, rr: Int, col: java.awt.Color) { g.color = col; g.fill(java.awt.geom.Ellipse2D.Double((cx - rr) * k, (cy - rr) * k, 2 * rr * k, 2 * rr * k)) }
    val w = java.awt.Color(240, 240, 240); val d = java.awt.Color(40, 36, 30)
    g.color = java.awt.Color.WHITE; g.font = java.awt.Font("DejaVu Sans", java.awt.Font.PLAIN, 40); g.drawString("10:26", 80, 70); g.drawString("5G 75", 820, 70)
    r(50, 485, 680, 615, 65, java.awt.Color(180, 160, 120)); c(782, 550, 66, d)
    r(50, 652, 680, 783, 65, java.awt.Color(60, 60, 60))
    for (x in listOf(115, 282, 449, 616, 782)) { c(x, 885, 66, w); c(x, 1668, 66, w) }
    for (x in listOf(115, 282, 616, 782)) c(x, 1052, 66, w)
    c(115, 1220, 66, w); c(449, 1220, 66, w); r(550, 1155, 848, 1453, 40, d)
    c(115, 1388, 66, w); c(282, 1388, 66, w); c(449, 1388, 66, w)
    r(44, 1785, 852, 1887, 51, java.awt.Color(60, 60, 60))
    g.color = java.awt.Color(250, 250, 250); g.fillRoundRect((330 * k).toInt(), (1965 * k).toInt(), (236 * k).toInt(), 8, 8, 8)
    g.dispose(); return img
}
