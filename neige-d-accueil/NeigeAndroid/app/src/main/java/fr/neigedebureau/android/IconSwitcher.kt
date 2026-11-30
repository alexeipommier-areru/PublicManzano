package fr.neigedebureau.android

import android.content.ComponentName
import android.content.Context
import android.content.pm.PackageManager

/**
 * Change le logo de l'appli dans le tiroir d'applis selon la saison choisie.
 * Android ne permet pas de remplacer une icône à chaud : on active l'« alias » de la saison et on désactive les autres.
 * Le téléphone peut mettre quelques secondes à rafraîchir l'icône (selon le lanceur).
 */
object IconSwitcher {
    private val NAMES = arrayOf("IconHiver", "IconAutomne", "IconEte", "IconPrintemps")   // = ids de thème 0..3

    private fun cn(c: Context, i: Int) = ComponentName(c, "fr.neigedebureau.android." + NAMES[i])

    fun apply(c: Context, themeId: Int) {
        try {
            val pm = c.packageManager
            val want = themeId.coerceIn(0, NAMES.size - 1)
            fun isOn(i: Int): Boolean {
                val st = pm.getComponentEnabledSetting(cn(c, i))
                return st == PackageManager.COMPONENT_ENABLED_STATE_ENABLED || (st == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT && i == 0)
            }
            if (!isOn(want)) pm.setComponentEnabledSetting(cn(c, want), PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP)
            for (i in NAMES.indices) if (i != want && isOn(i))
                pm.setComponentEnabledSetting(cn(c, i), PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP)
        } catch (e: Throwable) { }
    }
}
