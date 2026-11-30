package fr.neigedebureau.android

import android.content.Context
import android.content.SharedPreferences

object Prefs {
    const val NAME = "neige"
    const val PHOTO_FILE = "fond.jpg"
    fun sp(c: Context): SharedPreferences = c.getSharedPreferences(NAME, Context.MODE_PRIVATE)

    fun load(c: Context): Config {
        val p = sp(c); val d = Config()
        return Config().apply {
            theme = p.getInt("theme", d.theme); density = p.getInt("density", d.density); fps = p.getInt("fps", d.fps)
            elves = p.getInt("elves", d.elves); stagePct = p.getInt("stagePct", d.stagePct); veil = p.getInt("veil", d.veil)
            usePhoto = p.getBoolean("usePhoto", d.usePhoto); events = p.getBoolean("events", d.events)
            bottomSnow = p.getBoolean("bottomSnow", d.bottomSnow); sleepAtNight = p.getBoolean("sleepAtNight", d.sleepAtNight)
            showTree = p.getBoolean("showTree", d.showTree); scenery = p.getBoolean("scenery", d.scenery); iconDecor = p.getBoolean("iconDecor", d.iconDecor)
            paused = p.getBoolean("paused", d.paused); eco = p.getBoolean("eco", d.eco); demo = p.getBoolean("demo", d.demo)
        }
    }

    fun putInt(c: Context, k: String, v: Int) = sp(c).edit().putInt(k, v).apply()
    fun putBool(c: Context, k: String, v: Boolean) = sp(c).edit().putBoolean(k, v).apply()
}
