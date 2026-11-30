package fr.neigedebureau.android

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Color
import android.os.BatteryManager
import android.os.SystemClock
import android.widget.RemoteViews
import java.util.Calendar

/** Compteurs du jour (temps visible, images dessinées, temps de calcul), gardés à part des réglages. */
object Stats {
    private fun sp(c: Context) = c.getSharedPreferences("neige_stats", Context.MODE_PRIVATE)
    private fun today(): Int { val c = Calendar.getInstance(); return c.get(Calendar.YEAR) * 400 + c.get(Calendar.DAY_OF_YEAR) }

    fun add(c: Context, frames: Long, drawMs: Long, visMs: Long) {
        val p = sp(c); val e = p.edit()
        if (p.getInt("day", 0) != today()) { e.putInt("day", today()).putLong("frames", 0).putLong("draw", 0).putLong("vis", 0).putLong("flakes", 0) }
        val d = p.getInt("day", 0) == today()
        e.putLong("frames", (if (d) p.getLong("frames", 0) else 0) + frames)
        e.putLong("draw", (if (d) p.getLong("draw", 0) else 0) + drawMs)
        e.putLong("vis", (if (d) p.getLong("vis", 0) else 0) + visMs)
        e.putInt("day", today()).apply()
    }

    fun refresh(c: Context) {
        try {
            val m = AppWidgetManager.getInstance(c)
            val ids = m.getAppWidgetIds(ComponentName(c, NeigeWidget::class.java))
            if (ids.isEmpty()) return
            val v = NeigeWidget.views(c)
            for (id in ids) m.updateAppWidget(id, v)
        } catch (e: Throwable) {}
    }

    fun summary(c: Context): Triple<Long, Long, Long> {
        val p = sp(c)
        if (p.getInt("day", 0) != today()) return Triple(0L, 0L, 0L)
        return Triple(p.getLong("frames", 0), p.getLong("draw", 0), p.getLong("vis", 0))
    }
}

/** Le widget de gestion : batterie, consommation de l'appli, et commandes (pause, éco, images/s, saison, surprise). */
class NeigeWidget : AppWidgetProvider() {
    companion object {
        const val A_PAUSE = "fr.neigedebureau.android.PAUSE"
        const val A_ECO = "fr.neigedebureau.android.ECO"
        const val A_FPS = "fr.neigedebureau.android.FPS"
        const val A_SEASON = "fr.neigedebureau.android.SEASON"
        const val A_SURPRISE = "fr.neigedebureau.android.SURPRISE"
        private val SEASONS = arrayOf("auto", "hiver", "automne", "été", "printemps")

        private fun id(c: Context, n: String) = c.resources.getIdentifier(n, "id", c.packageName)
        private fun pi(c: Context, action: String, req: Int): PendingIntent =
            PendingIntent.getBroadcast(c, req, Intent(c, NeigeWidget::class.java).setAction(action), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)

        fun views(c: Context): RemoteViews {
            val cfg = Prefs.load(c)
            val v = RemoteViews(c.packageName, c.resources.getIdentifier("widget", "layout", c.packageName))
            // batterie
            val b = c.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
            val lvl = b?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1; val sc = b?.getIntExtra(BatteryManager.EXTRA_SCALE, 100) ?: 100
            val pct = if (lvl >= 0 && sc > 0) lvl * 100 / sc else 0
            val temp = (b?.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) ?: 0) / 10f
            val plugged = (b?.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) ?: 0) != 0
            var ma = 0
            try { val bm = c.getSystemService(Context.BATTERY_SERVICE) as BatteryManager; val raw = Math.abs(bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CURRENT_NOW)); ma = if (raw > 20000) raw / 1000 else raw } catch (e: Throwable) {}
            v.setProgressBar(id(c, "w_bat"), 100, pct, false)
            val line1 = "Batterie $pct %" + (if (plugged) " ⚡ en charge" else "") + " · " + String.format("%.0f", temp) + " °C" + (if (ma > 0) " · $ma mA" else "")
            v.setTextViewText(id(c, "w_bat_txt"), line1)
            // l'appli
            val (frames, drawMs, visMs) = Stats.summary(c)
            val mins = (visMs / 60000).toInt()
            val vis = if (mins >= 60) (mins / 60).toString() + " h " + String.format("%02d", mins % 60) else "$mins min"
            val cpu = if (visMs > 0) drawMs * 100f / visMs else 0f
            val ms = if (frames > 0) drawMs.toFloat() / frames else 0f
            val rt = Runtime.getRuntime(); val ram = (rt.totalMemory() - rt.freeMemory()) / (1024 * 1024)
            v.setTextViewText(id(c, "w_stats"), "Aujourd'hui : visible $vis · calcul " + String.format("%.1f", cpu) + " % du temps · " + String.format("%.1f", ms) + " ms/image")
            val fps = if (cfg.eco) 12 else cfg.fps
            val mode = if (cfg.paused) "⏸ en pause" else if (cfg.eco) "🍃 éco" else "$fps images/s"
            v.setTextViewText(id(c, "w_mode"), mode)
            v.setTextViewText(id(c, "w_info"), "Saison : " + SEASONS[cfg.theme.coerceIn(0, 4)] + " · mémoire " + ram + " Mo · " + cfg.elves + " lutins")
            // boutons
            v.setTextViewText(id(c, "w_b_pause"), if (cfg.paused) "▶ Reprendre" else "⏸ Pause")
            v.setTextViewText(id(c, "w_b_eco"), if (cfg.eco) "🍃 Éco : oui" else "🍃 Éco : non")
            v.setTextViewText(id(c, "w_b_fps"), "⏱ " + cfg.fps + " i/s")
            v.setTextViewText(id(c, "w_b_season"), "🎨 " + SEASONS[cfg.theme.coerceIn(0, 4)])
            v.setTextViewText(id(c, "w_b_gift"), "🎁 Surprise")
            v.setTextColor(id(c, "w_b_eco"), if (cfg.eco) Color.rgb(0x7A, 0xD7, 0xB0) else Color.WHITE)
            v.setTextColor(id(c, "w_b_pause"), if (cfg.paused) Color.rgb(0xF2, 0xC1, 0x4E) else Color.WHITE)
            v.setOnClickPendingIntent(id(c, "w_b_pause"), pi(c, A_PAUSE, 1))
            v.setOnClickPendingIntent(id(c, "w_b_eco"), pi(c, A_ECO, 2))
            v.setOnClickPendingIntent(id(c, "w_b_fps"), pi(c, A_FPS, 3))
            v.setOnClickPendingIntent(id(c, "w_b_season"), pi(c, A_SEASON, 4))
            v.setOnClickPendingIntent(id(c, "w_b_gift"), pi(c, A_SURPRISE, 5))
            val open = PendingIntent.getActivity(c, 6, Intent(c, SettingsActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            v.setOnClickPendingIntent(id(c, "w_title"), open)
            return v
        }
    }

    override fun onUpdate(context: Context, m: AppWidgetManager, ids: IntArray) {
        val v = views(context)
        for (i in ids) m.updateAppWidget(i, v)
    }

    override fun onReceive(c: Context, i: Intent) {
        val sp = Prefs.sp(c)
        when (i.action) {
            A_PAUSE -> sp.edit().putBoolean("paused", !sp.getBoolean("paused", false)).apply()
            A_ECO -> sp.edit().putBoolean("eco", !sp.getBoolean("eco", false)).apply()
            A_FPS -> { val l = intArrayOf(15, 24, 30); val k = l.indexOf(sp.getInt("fps", 24)); sp.edit().putInt("fps", l[(k + 1) % 3]).apply() }
            A_SEASON -> sp.edit().putInt("theme", (sp.getInt("theme", 1) + 1) % 5).apply()
            A_SURPRISE -> { val k = intArrayOf(0, 1, 3, 4, 5, 7)[(Math.random() * 6).toInt()]; sp.edit().putInt("triggerKind", k).putLong("trigger", SystemClock.elapsedRealtime()).putBoolean("paused", false).apply() }
            else -> { super.onReceive(c, i); return }
        }
        Stats.refresh(c)
    }
}
