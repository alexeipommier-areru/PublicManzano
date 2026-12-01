package java.util

/** Même générateur que java.util.Random : les décors tirés au sort sont identiques à ceux du téléphone. */
open class Random(seed: Long) {
    constructor() : this((kotlin.random.Random.nextDouble() * 281474976710656.0).toLong())
    private var s = (seed xor 0x5DEECE66DL) and MASK
    private fun next(bits: Int): Int {
        s = (s * 0x5DEECE66DL + 0xBL) and MASK
        return (s ushr (48 - bits)).toInt()
    }
    fun nextInt(): Int = next(32)
    fun nextInt(bound: Int): Int {
        if (bound <= 0) throw IllegalArgumentException("bound")
        if (bound and -bound == bound) return ((bound.toLong() * next(31).toLong()) shr 31).toInt()
        var bits: Int; var v: Int
        do { bits = next(31); v = bits % bound } while (bits - v + (bound - 1) < 0)
        return v
    }
    fun nextFloat(): Float = next(24) / 16777216f
    fun nextDouble(): Double = ((next(26).toLong() shl 27) + next(27)) * (1.0 / (1L shl 53).toDouble())
    fun nextBoolean(): Boolean = next(1) != 0
    private companion object { const val MASK = (1L shl 48) - 1 }
}

/** Comme Iterable.shuffled(java.util.Random) de Kotlin sur la JVM. */
fun <T> Iterable<T>.shuffled(random: Random): List<T> {
    val l = toMutableList()
    for (i in l.size - 1 downTo 1) { val j = random.nextInt(i + 1); val x = l[i]; l[i] = l[j]; l[j] = x }
    return l
}
