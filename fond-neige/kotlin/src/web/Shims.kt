package fr.neigedebureau.android

/** java.lang.Math n'existe pas en JavaScript : seulement ce que la scène utilise. */
object Math {
    fun toDegrees(a: Double): Double = a * 180.0 / kotlin.math.PI
}
