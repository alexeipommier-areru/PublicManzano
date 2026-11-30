package fr.neigedebureau.android

import android.app.WallpaperManager
import android.content.Context
import android.content.SharedPreferences
import android.graphics.Canvas
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import android.service.wallpaper.WallpaperService
import android.view.SurfaceHolder

/**
 * Le fond d'écran animé. Android le garde après un redémarrage : rien à lancer au démarrage.
 * Il ne dessine que quand l'écran d'accueil est visible (écran éteint ou appli ouverte = 0 calcul).
 */
class NeigeService : WallpaperService() {
    override fun onCreateEngine(): Engine = NeigeEngine()

    inner class NeigeEngine : Engine(), SharedPreferences.OnSharedPreferenceChangeListener {
        private val handler = Handler(Looper.getMainLooper())
        private val scene = Scene(Prefs.load(this@NeigeService))
        private val gfx = AndroidGfx()
        private var visible = false
        private var last = 0L
        private var photo: AndroidLayer? = null
        private var w = 0; private var h = 0
        private var reported = false
        private var iconTheme = -1
        private val frame = Runnable { drawFrame() }
        private val power = getSystemService(Context.POWER_SERVICE) as PowerManager
        private val keyguard = getSystemService(Context.KEYGUARD_SERVICE) as android.app.KeyguardManager
        private var offset = 0.5f
        private var calibUntil = 0L
        private var calibSaved = false
        private var stFrames = 0L; private var stDraw = 0L; private var stVis = 0L; private var stFlush = 0L; private var stWidget = 0L

        private fun flushStats() {
            if (isPreview) return
            if (stFrames > 0 || stVis > 0) Stats.add(this@NeigeService, stFrames, stDraw, stVis)
            stFrames = 0; stDraw = 0; stVis = 0
            Stats.refresh(this@NeigeService)
        }

        override fun onCreate(holder: SurfaceHolder) {
            super.onCreate(holder)
            Crash.install(this@NeigeService)
            setTouchEventsEnabled(false)   // les tapotements arrivent par onCommand (TAP), c'est plus léger
            setOffsetNotificationsEnabled(true)
            Prefs.sp(this@NeigeService).registerOnSharedPreferenceChangeListener(this)
            calibUntil = Prefs.sp(this@NeigeService).getLong("calibUntil", 0L)
        }

        override fun onDestroy() {
            handler.removeCallbacks(frame)
            Prefs.sp(this@NeigeService).unregisterOnSharedPreferenceChangeListener(this)
            photo?.recycle(); photo = null
            super.onDestroy()
        }

        override fun onSurfaceChanged(holder: SurfaceHolder, format: Int, width: Int, height: Int) {
            super.onSurfaceChanged(holder, format, width, height)
            if (width != w || height != h) { w = width; h = height; scene.resize(w, h); reloadPhoto(); reloadLedges() }
            schedule(0)
        }

        override fun onSurfaceDestroyed(holder: SurfaceHolder) { visible = false; handler.removeCallbacks(frame); super.onSurfaceDestroyed(holder) }

        override fun onVisibilityChanged(v: Boolean) {
            visible = v
            if (v) { last = SystemClock.elapsedRealtime(); stFlush = last; schedule(0); if (!isPreview) Stats.refresh(this@NeigeService) } else { handler.removeCallbacks(frame); flushStats() }
        }

        override fun onOffsetsChanged(xOffset: Float, yOffset: Float, xStep: Float, yStep: Float, xPixels: Int, yPixels: Int) {
            offset = xOffset; scene.setOffset(xOffset)
        }

        override fun onCommand(action: String?, x: Int, y: Int, z: Int, extras: Bundle?, resultRequested: Boolean): Bundle? {
            if (action == WallpaperManager.COMMAND_TAP) scene.tap(x.toFloat(), y.toFloat())
            return null
        }

        override fun onSharedPreferenceChanged(p: SharedPreferences, key: String?) {
            when (key) {
                "photoVersion" -> reloadPhoto()
                "ledgesVersion" -> reloadLedges()
                "calibUntil" -> { calibUntil = p.getLong("calibUntil", 0L); calibSaved = false; schedule(0) }
                "calibOffset" -> {}
                "trigger" -> scene.randomEvent(p.getInt("triggerKind", -1))
                else -> scene.applyConfig(Prefs.load(this@NeigeService))
            }
        }

        private fun reloadLedges() {
            val (list, off) = Photo.loadLedges(this@NeigeService)
            scene.setLedges(list, off)
        }

        private fun reloadPhoto() {
            photo?.recycle(); photo = null
            if (w > 0) photo = Photo.layer(this@NeigeService, w, h)
            scene.setPhoto(photo)
        }

        private fun schedule(delay: Long) {
            handler.removeCallbacks(frame)
            if (visible) handler.postDelayed(frame, delay)
        }

        private fun drawFrame() {
            if (!visible) return
            val start = SystemClock.elapsedRealtime()
            val paused = scene.cfg.paused
            val dt = if (paused) 0f else ((start - last).coerceIn(0, 250)) / 1000f
            val last0 = last
            last = start
            scene.locked = keyguard.isKeyguardLocked
            if (scene.theme.id != iconTheme) { iconTheme = scene.theme.id; IconSwitcher.apply(this@NeigeService, iconTheme) }
            scene.calibMode = System.currentTimeMillis() < calibUntil && !isPreview
            if (scene.calibMode && !calibSaved && !scene.locked) { calibSaved = true; Prefs.sp(this@NeigeService).edit().putFloat("calibOffset", offset).apply() }
            try { if (!paused) scene.update(dt) } catch (e: Throwable) { if (!reported) { reported = true; Crash.save(this@NeigeService, e) } }
            val holder = surfaceHolder
            var c: Canvas? = null
            var hw = false
            try {
                c = try { hw = true; holder.surface.lockHardwareCanvas() } catch (e: Exception) { hw = false; holder.lockCanvas() }
                if (c != null) { gfx.canvas = c; scene.draw(gfx) }
            } catch (e: Throwable) {
                if (!reported) { reported = true; Crash.save(this@NeigeService, e) }
            } finally {
                if (c != null) try { if (hw) holder.surface.unlockCanvasAndPost(c) else holder.unlockCanvasAndPost(c) } catch (e: Exception) {}
                gfx.canvas = null
            }
            if (!paused) { stFrames++; stDraw += SystemClock.elapsedRealtime() - start; stVis += (start - last0).coerceIn(0, 250) }
            if (start - stFlush > 30_000L) { stFlush = start; flushStats() }
            var fps = if (paused) 2 else scene.cfg.fps.coerceIn(5, 60)
            if (scene.cfg.eco) fps = minOf(fps, 12)
            if (power.isPowerSaveMode) fps = minOf(fps, 12)   // économiseur de batterie : on ralentit
            val wait = (1000L / fps) - (SystemClock.elapsedRealtime() - start)
            schedule(wait.coerceAtLeast(4))
        }
    }
}
