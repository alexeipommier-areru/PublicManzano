package fr.neigedebureau.android

/** Réglages (lus depuis les préférences Android par Prefs.kt). */
class Config {
    var theme = 1          // 0 automatique, 1 hiver, 2 automne, 3 été, 4 printemps
    var density = 1        // 0 léger, 1 normal, 2 fort
    var fps = 24           // images par seconde
    var elves = 3          // nombre de lutins (0..6)
    var stagePct = 22      // hauteur de la scène des lutins, en % de l'écran
    var veil = 15          // voile sombre sur la photo, en %
    var usePhoto = false   // true : ta photo en fond ; false : ciel de nuit dessiné
    var events = true      // père Noël, étoiles filantes, yeti, aurores...
    var bottomSnow = true  // neige qui s'entasse en bas de l'écran
    var sleepAtNight = true
    var showTree = true
    var scenery = true     // fond « image thématique animée » (une par saison) quand ce n'est pas la photo
    var iconDecor = true   // fenêtres, guirlandes et toboggans autour des icônes repérées
    var paused = false     // mis en pause depuis le widget
    var eco = false        // mode éco (widget) : 12 images/s, moitié moins de flocons
    var demo = false       // tout va plus vite (pour voir tout de suite)
}

/** Habillage d'une saison. */
class Theme(
    val id: Int,                 // 0 hiver, 1 automne, 2 été, 3 printemps
    val skyTop: Int, val skyMid: Int, val skyBot: Int,
    val moon: Int, val mount1: Int, val mount2: Int,
    val pileTop: Int, val pileShade: Int, val pileDots: IntArray,
    val coats: IntArray, val hats: IntArray
) {
    companion object {
        val WINTER = Theme(0, C.rgb(0x0E1433), C.rgb(0x272A5C), C.rgb(0x4A3F78), C.rgb(0xF4EFD8), C.rgb(0x2E2C5E), C.rgb(0x1E1F45),
            C.rgb(0xFFFFFF), C.rgb(0xCADBF0), intArrayOf(),
            intArrayOf(C.rgb(0x2E9E5B), C.rgb(0xD83A3A), C.rgb(0x2E7BC4), C.rgb(0x8E5AC8), C.rgb(0x2E9E5B), C.rgb(0xD83A3A)),
            intArrayOf(C.rgb(0xD83A3A), C.rgb(0x2E9E5B), C.rgb(0xD83A3A), C.rgb(0xF2C14E), C.rgb(0x5AA9E6), C.rgb(0x2E9E5B)))
        val AUTUMN = Theme(1, C.rgb(0x1A1030), C.rgb(0x3E2246), C.rgb(0x8A4A3A), C.rgb(0xFFC27A), C.rgb(0x3A1F2E), C.rgb(0x26152A),
            C.rgb(0xD9782E), C.rgb(0x9A4A20), intArrayOf(C.rgb(0xF2B33D), C.rgb(0xC0392B), C.rgb(0x8E5A2A)),
            intArrayOf(C.rgb(0x6B3FA0), C.rgb(0xE07B24), C.rgb(0x3A7D44), C.rgb(0x8E2E4A), C.rgb(0x6B3FA0), C.rgb(0xE07B24)),
            intArrayOf(C.rgb(0x2B2B33), C.rgb(0x6B3FA0), C.rgb(0x2B2B33), C.rgb(0xE07B24), C.rgb(0x3A7D44), C.rgb(0x6B3FA0)))
        val SUMMER = Theme(2, C.rgb(0x2B3A7A), C.rgb(0x6A5AA8), C.rgb(0xF2A07A), C.rgb(0xFFF1C8), C.rgb(0x4A4A8A), C.rgb(0x2E3A6A),
            C.rgb(0xF0D6A0), C.rgb(0xCFA868), intArrayOf(C.rgb(0xFFFFFF), C.rgb(0xF7A9C4)),
            intArrayOf(C.rgb(0x2EB8C4), C.rgb(0xF2725A), C.rgb(0xF2C14E), C.rgb(0x7A5AF2), C.rgb(0x2EB8C4), C.rgb(0xF2725A)),
            intArrayOf(C.rgb(0xF2725A), C.rgb(0x2EB8C4), C.rgb(0x7A5AF2), C.rgb(0xF2725A), C.rgb(0x2EB8C4), C.rgb(0xF2C14E)))
        val SPRING = Theme(3, C.rgb(0x1E2A5A), C.rgb(0x5A5AA0), C.rgb(0xC98AB8), C.rgb(0xFFF6E0), C.rgb(0x3A4A7A), C.rgb(0x2A3460),
            C.rgb(0xF9D4E2), C.rgb(0xE59ABA), intArrayOf(C.rgb(0xFFFFFF), C.rgb(0xF7A9C4), C.rgb(0xFFE08A)),
            intArrayOf(C.rgb(0x7AC47A), C.rgb(0xF29AB8), C.rgb(0x8AB8F2), C.rgb(0xF2D06A), C.rgb(0x7AC47A), C.rgb(0xF29AB8)),
            intArrayOf(C.rgb(0xF29AB8), C.rgb(0x7AC47A), C.rgb(0xF2D06A), C.rgb(0x8AB8F2), C.rgb(0xF29AB8), C.rgb(0x7AC47A)))

        /** Thème selon le réglage et le mois (0 = janvier). Hiver déc.–fév., printemps mars–mai, été juin–août, automne sept.–nov. */
        fun pick(setting: Int, month: Int): Theme = when (setting) {
            1 -> WINTER; 2 -> AUTUMN; 3 -> SUMMER; 4 -> SPRING
            else -> when (month) { 11, 0, 1 -> WINTER; 2, 3, 4 -> SPRING; 5, 6, 7 -> SUMMER; else -> AUTUMN }
        }
    }
}
