package java.util

/** Juste ce que la scène lit : le mois, l'heure et la minute de l'horloge du navigateur. */
class Calendar private constructor() {
    private val d = kotlin.js.Date()
    fun get(field: Int): Int = when (field) {
        MONTH -> d.getMonth()
        HOUR_OF_DAY -> d.getHours()
        MINUTE -> d.getMinutes()
        else -> 0
    }
    companion object {
        const val MONTH = 2
        const val HOUR_OF_DAY = 11
        const val MINUTE = 12
        fun getInstance() = Calendar()
    }
}
