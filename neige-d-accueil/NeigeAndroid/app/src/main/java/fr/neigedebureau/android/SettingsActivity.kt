package fr.neigedebureau.android

import android.app.Activity
import android.app.WallpaperManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.os.SystemClock
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.*

/** Écran de l'appli : aperçu animé, bouton « Activer », et réglages. */
class SettingsActivity : Activity() {
    private lateinit var preview: PreviewView
    private val REQ_PHOTO = 7
    private val ACCENT = Color.rgb(0x7A, 0xD7, 0xB0)

    private fun dp(v: Float) = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, resources.displayMetrics).toInt()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = Color.rgb(0x0E, 0x14, 0x33)
        window.navigationBarColor = Color.rgb(0x0E, 0x14, 0x33)
        Crash.install(this)
        build()
        syncIcon()
        Crash.showIfAny(this)
        checkUpdate(false)
    }

    private fun build() {
        val cfg = Prefs.load(this)
        val root = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(18f), dp(14f), dp(18f), dp(24f)) }
        val scroll = ScrollView(this).apply { setBackgroundColor(Color.rgb(0x14, 0x1A, 0x3D)); addView(root) }

        root.addView(TextView(this).apply { text = "Neige d'accueil"; textSize = 26f; setTextColor(Color.WHITE); typeface = android.graphics.Typeface.DEFAULT_BOLD })
        root.addView(note("La neige, les lutins et le sapin de NeigeDeBureau, en fond d'écran animé. Tapote un lutin pour le faire sauter. (version " + Updater.installed(this) + ")"))

        // aperçu animé, aux proportions de l'écran
        val dm = resources.displayMetrics
        val pw = (dm.widthPixels * 0.62f).toInt(); val ph = (pw * dm.heightPixels.toFloat() / dm.widthPixels).toInt()
        preview = PreviewView(this)
        val frame = FrameLayout(this).apply {
            background = GradientDrawable().apply { setColor(Color.BLACK); setCornerRadius(dp(18f).toFloat()) }
            setPadding(dp(4f), dp(4f), dp(4f), dp(4f)); clipToOutline = true
            addView(preview, FrameLayout.LayoutParams(pw, ph))
        }
        root.addView(frame, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { gravity = Gravity.CENTER_HORIZONTAL; topMargin = dp(12f); bottomMargin = dp(12f) })

        root.addView(bigButton("❄  Activer le fond d'écran") { activate() })

        updateBox = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        root.addView(updateBox)
        section(root, "Mise à jour")
        updateInfo = note("Version installée : " + Updater.installed(this))
        root.addView(updateInfo)
        root.addView(button("Vérifier les mises à jour") { checkUpdate(true) })

        section(root, "Fond")
        val mode0 = if (cfg.usePhoto) 1 else if (cfg.scenery) 0 else 2
        val bg = radios(root, listOf("Image thématique animée (une par saison)", "Ma photo", "Ciel de nuit simple"), mode0) { i ->
            if (i == 1 && !Photo.file(this).exists()) pickPhoto() else save { Prefs.putBool(this, "usePhoto", i == 1); Prefs.putBool(this, "scenery", i == 0) }
        }
        root.addView(note("L'image thématique est dessinée par l'appli et change avec la saison : village sous l'aurore en hiver, maison hantée et moulin en automne, phare et voilier en été, collines fleuries et cerf-volant au printemps."))
        root.addView(button("Choisir ma photo…") { pickPhoto() })
        slider(root, "Voile sombre sur la photo (la neige ressort mieux)", 0, 60, cfg.veil, "%") { save { Prefs.putInt(this, "veil", it) } }
        bgGroup = bg
        toggle(root, "Décors autour de mes icônes : fenêtres, guirlandes, toboggans (demande le repérage des icônes ci-dessous)", cfg.iconDecor) { save { Prefs.putBool(this, "iconDecor", it) } }

        section(root, "Scène des lutins")
        slider(root, "Hauteur de la scène sur l'écran (place-la dans un espace vide, au-dessus de tes widgets)", 6, 85, cfg.stagePct, "%") { save { Prefs.putInt(this, "stagePct", it) } }
        slider(root, "Nombre de lutins", 0, 6, cfg.elves, "") { save { Prefs.putInt(this, "elves", it) } }
        toggle(root, "Sapin de Noël (ou arbre de saison)", cfg.showTree) { save { Prefs.putBool(this, "showTree", it) } }
        toggle(root, "Lits : les lutins dorment la nuit (22 h – 7 h) et déjeunent à 7 h 30", cfg.sleepAtNight) { save { Prefs.putBool(this, "sleepAtNight", it) } }

        section(root, "Neige et lutins sur mes icônes")
        root.addView(note("Le fond d'écran ne sait pas où sont tes icônes : on le lui montre une fois avec une capture d'écran. Ensuite la neige se pose sur le haut des icônes et des widgets, et les lutins sautent de l'une à l'autre. À refaire si tu déplaces tes icônes. Ça ne vaut que pour la page d'accueil où tu as pris la capture."))
        root.addView(button("1. Passer le fond en rose (2 min) et aller sur l'accueil") { startCalib() })
        root.addView(note("Sur l'écran d'accueil (tout rose), fais une capture d'écran (Marche + Volume bas), puis reviens ici."))
        root.addView(button("2. Choisir cette capture d'écran") { pickShot() })
        ledgeInfo = note(ledgeText()); root.addView(ledgeInfo)
        root.addView(button("Oublier mes icônes") { Photo.ledgeFile(this).delete(); Prefs.sp(this).edit().putLong("ledgesVersion", System.currentTimeMillis()).apply(); preview.reloadLedges(); ledgeInfo?.text = ledgeText() })

        section(root, "Thème")
        radios(root, listOf("Hiver / Noël", "Automne / Halloween", "Été / Plage", "Printemps / Pâques", "Automatique (selon la saison)"),
            if (cfg.theme == 0) 4 else cfg.theme - 1) { i -> save { Prefs.putInt(this, "theme", if (i == 4) 0 else i + 1) } }

        section(root, "Neige")
        radios(root, listOf("Légère", "Normale", "Forte"), cfg.density) { i -> save { Prefs.putInt(this, "density", i) } }
        toggle(root, "La neige s'entasse aussi en bas de l'écran", cfg.bottomSnow) { save { Prefs.putBool(this, "bottomSnow", it) } }
        toggle(root, "Événements (père Noël, yeti, aurore, étoile filante…)", cfg.events) { save { Prefs.putBool(this, "events", it) } }

        section(root, "Widget de gestion")
        root.addView(note("Ajoute le widget « Neige d'accueil » à ton écran d'accueil (appui long sur un espace vide > Widgets) : il montre la batterie, ce que consomme l'appli et donne des boutons pause, éco, images/s, saison et surprise."))

        section(root, "Batterie")
        val fpsList = listOf(15, 24, 30)
        radios(root, listOf("Économe (15 images/s)", "Équilibré (24 images/s)", "Fluide (30 images/s)"), fpsList.indexOf(cfg.fps).coerceAtLeast(0)) { i -> save { Prefs.putInt(this, "fps", fpsList[i]) } }
        root.addView(note("L'animation s'arrête complètement quand l'écran est éteint ou qu'une appli est ouverte, et ralentit en mode économie d'énergie."))

        section(root, "Déclencher maintenant")
        val names = listOf("Père Noël" to 0, "Étoile filante" to 1, "Rafale" to 2, "Tempête" to 3, "Aurore" to 4, "Yeti" to 5, "Feu de camp" to 7, "Bonnet envolé" to 8)
        for (r in 0 until 3) {
            val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
            for (k in r * 3 until minOf(names.size, r * 3 + 3)) {
                val pair = names[k]
                row.addView(button(pair.first) { trigger(pair.second) }, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f).apply { marginEnd = dp(6f) })
            }
            root.addView(row)
        }
        toggle(root, "Mode démo (tout va 4× plus vite)", cfg.demo) { save { Prefs.putBool(this, "demo", it) } }

        setContentView(scroll)
    }

    override fun onResume() { super.onResume(); Updater.host = this; Updater.status = { m -> updateInfo?.text = m } }
    override fun onPause() { super.onPause(); if (Updater.host === this) { Updater.host = null } }

    private var updateBox: LinearLayout? = null
    private var updateInfo: TextView? = null

    /** Cherche une version plus récente sur GitHub (en silence au lancement, avec message si on a appuyé sur le bouton). */
    private fun checkUpdate(manual: Boolean) {
        if (manual) updateInfo?.text = "Recherche en cours…"
        Updater.check(this) { info, err ->
            val cur = Updater.installed(this)
            updateBox?.removeAllViews()
            if (info != null) {
                updateInfo?.text = "Version installée : $cur · la " + info.version + " est disponible."
                updateBox?.addView(note("Nouvelle version " + info.version + " disponible." + (if (info.notes.isNotBlank()) "\n" + info.notes.take(300) else "")))
                updateBox?.addView(bigButton("⬇  Mettre à jour vers la " + info.version) { startInstall(info) })
            } else if (err != null) { if (manual) updateInfo?.text = "Version installée : $cur · $err" }
            else updateInfo?.text = "Version installée : $cur · à jour ✓"
        }
    }

    private fun canInstall(): Boolean = try { packageManager.javaClass.getMethod("canRequestPackageInstalls").invoke(packageManager) as Boolean } catch (e: Throwable) { true }

    private fun startInstall(info: UpdateInfo) {
        if (android.os.Build.VERSION.SDK_INT >= 26 && !canInstall()) {
            Toast.makeText(this, "Autorise d'abord l'appli à installer des applis, puis reviens et réessaie", Toast.LENGTH_LONG).show()
            try { startActivity(Intent("android.settings.MANAGE_UNKNOWN_APP_SOURCES", android.net.Uri.parse("package:" + packageName))) } catch (e: Exception) {}
            return
        }
        Updater.install(this, info, { p -> updateInfo?.text = "Téléchargement… $p %" }, { m -> updateInfo?.text = m })
    }

    private var bgGroup: RadioGroup? = null
    private var ledgeInfo: TextView? = null
    private val REQ_SHOT = 8

    private fun ledgeText(): String {
        val n = Photo.loadLedges(this).first.size
        return if (n == 0) "Aucune icône repérée pour l'instant." else "✓ $n icônes et widgets repérés."
    }

    private fun startCalib() {
        Prefs.sp(this).edit().putLong("calibUntil", System.currentTimeMillis() + 120_000L).apply()
        Toast.makeText(this, "Fais une capture d'écran de l'accueil rose, puis reviens ici", Toast.LENGTH_LONG).show()
        try { startActivity(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (e: Exception) {}
    }

    private fun pickShot() {
        val i = Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*")
        try { startActivityForResult(i, REQ_SHOT) } catch (e: Exception) { startActivityForResult(Intent(Intent.ACTION_GET_CONTENT).setType("image/*"), REQ_SHOT) }
    }

    private fun save(f: () -> Unit) { f(); preview.reload(); syncIcon() }

    /** Le logo de l'appli suit la saison choisie (ou le mois en mode automatique). */
    private fun syncIcon() { val c = Prefs.load(this); IconSwitcher.apply(this, Theme.pick(c.theme, java.util.Calendar.getInstance().get(java.util.Calendar.MONTH)).id) }

    private fun trigger(kind: Int) {
        preview.scene.randomEvent(kind)
        val sp = Prefs.sp(this)
        sp.edit().putInt("triggerKind", kind).putLong("trigger", SystemClock.elapsedRealtime()).apply()
    }

    private fun activate() {
        val i = Intent(WallpaperManager.ACTION_CHANGE_LIVE_WALLPAPER)
            .putExtra(WallpaperManager.EXTRA_LIVE_WALLPAPER_COMPONENT, ComponentName(this, NeigeService::class.java))
        try { startActivity(i) } catch (e: Exception) {
            try { startActivity(Intent(WallpaperManager.ACTION_LIVE_WALLPAPER_CHOOSER)) } catch (e2: Exception) {
                Toast.makeText(this, "Ouvre Paramètres > Fond d'écran > Fonds d'écran animés", Toast.LENGTH_LONG).show()
            }
        }
    }

    private fun pickPhoto() {
        val i = Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*")
        try { startActivityForResult(i, REQ_PHOTO) } catch (e: Exception) {
            startActivityForResult(Intent(Intent.ACTION_GET_CONTENT).setType("image/*"), REQ_PHOTO)
        }
    }

    @Deprecated("API Activity simple")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQ_SHOT) {
            val uri = data?.data
            if (resultCode != RESULT_OK || uri == null) return
            val sp = Prefs.sp(this)
            val n = Photo.importShot(this, uri, sp.getFloat("calibOffset", 0.5f))
            when {
                n > 0 -> {
                    sp.edit().putLong("calibUntil", 0L).putLong("ledgesVersion", System.currentTimeMillis()).apply()
                    Toast.makeText(this, "$n icônes et widgets repérés !", Toast.LENGTH_LONG).show()
                }
                n == 0 -> Toast.makeText(this, "Je ne vois pas le fond rose sur cette image : refais l'étape 1 puis une capture.", Toast.LENGTH_LONG).show()
                else -> Toast.makeText(this, "Impossible de lire cette image.", Toast.LENGTH_LONG).show()
            }
            preview.reloadLedges(); ledgeInfo?.text = ledgeText()
            return
        }
        if (requestCode != REQ_PHOTO) return
        val uri = data?.data
        if (resultCode == RESULT_OK && uri != null && Photo.import(this, uri)) {
            val sp = Prefs.sp(this)
            sp.edit().putBoolean("usePhoto", true).putLong("photoVersion", System.currentTimeMillis()).apply()
            bgGroup?.check(1001)
            preview.reloadPhoto(); preview.reload()
            Toast.makeText(this, "Photo enregistrée", Toast.LENGTH_SHORT).show()
        } else if (!Photo.file(this).exists()) {
            bgGroup?.check(1000)
        }
    }

    // --------------------------------------------------------------- petits composants
    private fun note(s: String) = TextView(this).apply { text = s; textSize = 13.5f; setTextColor(Color.rgb(0xB8, 0xC4, 0xE8)); setPadding(0, dp(4f), 0, dp(4f)) }

    private fun section(root: LinearLayout, s: String) {
        root.addView(TextView(this).apply { text = s.uppercase(); textSize = 13f; letterSpacing = 0.08f; setTextColor(ACCENT); typeface = android.graphics.Typeface.DEFAULT_BOLD; setPadding(0, dp(20f), 0, dp(4f)) })
    }

    private fun bigButton(s: String, f: () -> Unit) = Button(this).apply {
        text = s; textSize = 17f; setAllCaps(false); setTextColor(Color.rgb(0x10, 0x20, 0x30))
        background = GradientDrawable().apply { setColor(ACCENT); setCornerRadius(dp(26f).toFloat()) }
        setPadding(dp(16f), dp(14f), dp(16f), dp(14f)); setOnClickListener { f() }
    }

    private fun button(s: String, f: () -> Unit) = Button(this).apply {
        text = s; setAllCaps(false); textSize = 13.5f; setTextColor(Color.WHITE)
        background = GradientDrawable().apply { setColor(Color.rgb(0x2A, 0x33, 0x66)); setCornerRadius(dp(14f).toFloat()) }
        setOnClickListener { f() }
    }

    private fun radios(root: LinearLayout, items: List<String>, sel: Int, f: (Int) -> Unit): RadioGroup {
        val g = RadioGroup(this)
        for ((i, s) in items.withIndex()) g.addView(RadioButton(this).apply { id = 1000 + i; text = s; textSize = 15f; setTextColor(Color.WHITE); buttonTintList = android.content.res.ColorStateList.valueOf(ACCENT) })
        g.check(1000 + sel)
        g.setOnCheckedChangeListener { _, id -> f(id - 1000) }
        root.addView(g)
        return g
    }

    private fun toggle(root: LinearLayout, s: String, on: Boolean, f: (Boolean) -> Unit) {
        root.addView(Switch(this).apply {
            text = s; textSize = 15f; setTextColor(Color.WHITE); isChecked = on; setPadding(0, dp(8f), 0, dp(8f))
            thumbTintList = android.content.res.ColorStateList.valueOf(ACCENT)
            setOnCheckedChangeListener { _, b -> f(b) }
        })
    }

    private fun slider(root: LinearLayout, label: String, min: Int, max: Int, v: Int, unit: String, f: (Int) -> Unit) {
        val tv = TextView(this).apply { textSize = 15f; setTextColor(Color.WHITE); setPadding(0, dp(8f), 0, 0) }
        fun upd(x: Int) { tv.text = "$label : $x$unit" }
        upd(v)
        val sb = SeekBar(this).apply {
            this.max = max - min; progress = v - min
            progressTintList = android.content.res.ColorStateList.valueOf(ACCENT); thumbTintList = progressTintList
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(s: SeekBar?, p: Int, fromUser: Boolean) { upd(p + min); if (fromUser) f(p + min) }
                override fun onStartTrackingTouch(s: SeekBar?) {}
                override fun onStopTrackingTouch(s: SeekBar?) {}
            })
        }
        root.addView(tv); root.addView(sb)
    }
}

/** Aperçu animé dans l'écran de réglages (même scène que le fond d'écran). */
class PreviewView(c: Context) : View(c) {
    val scene = Scene(Prefs.load(c))
    private val gfx = AndroidGfx()
    private var last = 0L
    private var photo: AndroidLayer? = null
    private var reported = false

    init {
        setOnTouchListener { _, e -> if (e.action == android.view.MotionEvent.ACTION_DOWN) scene.tap(e.x, e.y); true }
    }

    fun reload() { scene.applyConfig(Prefs.load(context)) }
    fun reloadLedges() { val (l, o) = Photo.loadLedges(context); scene.setLedges(l, o); scene.setOffset(o) }
    fun reloadPhoto() { photo?.recycle(); photo = if (width > 0) Photo.layer(context, width, height) else null; scene.setPhoto(photo) }

    override fun onSizeChanged(w: Int, h: Int, ow: Int, oh: Int) { scene.resize(w, h); scene.ghostIcons = true; reloadPhoto(); reloadLedges() }

    override fun onDraw(canvas: android.graphics.Canvas) {
        val now = SystemClock.elapsedRealtime()
        val dt = if (last == 0L) 0.016f else ((now - last).coerceIn(0, 100)) / 1000f
        last = now
        try {
            scene.update(dt)
            gfx.canvas = canvas; scene.draw(gfx)
        } catch (e: Throwable) {
            if (!reported) { reported = true; Crash.save(context, e) }
        } finally { gfx.canvas = null }
        postInvalidateOnAnimation()
    }

    override fun onDetachedFromWindow() { super.onDetachedFromWindow(); photo?.recycle(); photo = null }
}

/** Si l'appli plante, l'erreur est gardée et affichée à la prochaine ouverture (pour pouvoir me l'envoyer). */
object Crash {
    private fun file(c: Context) = java.io.File(c.filesDir, "erreur.txt")
    fun save(c: Context, e: Throwable) {
        try {
            val sw = java.io.StringWriter(); e.printStackTrace(java.io.PrintWriter(sw))
            file(c).writeText("Android " + android.os.Build.VERSION.RELEASE + " / " + android.os.Build.MANUFACTURER + " " + android.os.Build.MODEL + "\n" + sw.toString())
        } catch (x: Throwable) {}
    }
    fun install(c: Context) {
        val app = c.applicationContext
        val prev = Thread.getDefaultUncaughtExceptionHandler()
        Thread.setDefaultUncaughtExceptionHandler { t, e -> save(app, e); prev?.uncaughtException(t, e) }
    }
    fun showIfAny(a: Activity) {
        val f = file(a); if (!f.exists()) return
        val txt = try { f.readText() } catch (e: Throwable) { return }
        f.delete()
        val tv = TextView(a).apply { text = txt; textSize = 11f; setTextIsSelectable(true); setPadding(30, 20, 30, 20) }
        android.app.AlertDialog.Builder(a)
            .setTitle("L'appli a rencontré une erreur")
            .setView(ScrollView(a).apply { addView(tv) })
            .setPositiveButton("Copier") { _, _ ->
                (a.getSystemService(Context.CLIPBOARD_SERVICE) as android.content.ClipboardManager).setPrimaryClip(android.content.ClipData.newPlainText("erreur", txt))
                Toast.makeText(a, "Copié : colle-le dans la discussion", Toast.LENGTH_LONG).show()
            }
            .setNegativeButton("Fermer", null).show()
    }
}
