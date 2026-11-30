package fr.neigedebureau.android

import android.content.Context
import android.graphics.*
import android.net.Uri
import java.io.File

/** Ta photo de fond : copiée et réduite une fois dans le stockage privé de l'appli, puis recadrée à l'écran. */
object Photo {
    fun file(c: Context) = File(c.filesDir, Prefs.PHOTO_FILE)

    /** Copie l'image choisie (réduite à ~1440 px de large) dans le stockage de l'appli. */
    fun import(c: Context, uri: Uri): Boolean {
        return try {
            val o = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            c.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, o) }
            if (o.outWidth <= 0) return false
            var sample = 1
            while (o.outWidth / (sample * 2) >= 1440 && o.outHeight / (sample * 2) >= 1440) sample *= 2
            val bmp = c.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = sample }) } ?: return false
            val rot = exifRotation(c, uri)
            val fixed = if (rot != 0) Bitmap.createBitmap(bmp, 0, 0, bmp.width, bmp.height, Matrix().apply { postRotate(rot.toFloat()) }, true) else bmp
            file(c).outputStream().use { fixed.compress(Bitmap.CompressFormat.JPEG, 92, it) }
            true
        } catch (e: Exception) { false }
    }

    private fun exifRotation(c: Context, uri: Uri): Int = try {
        c.contentResolver.openInputStream(uri)?.use {
            // ExifInterface(InputStream) existe depuis Android 7 ; appel par réflexion pour rester compilable partout
            val exif = android.media.ExifInterface::class.java.getConstructor(java.io.InputStream::class.java).newInstance(it)
            when (exif.getAttributeInt(android.media.ExifInterface.TAG_ORIENTATION, 1)) {
                6 -> 90; 3 -> 180; 8 -> 270; else -> 0
            }
        } ?: 0
    } catch (e: Exception) { 0 }

    /** Calque à la taille de l'écran, photo recadrée pour le remplir (comme un fond d'écran normal). */
    fun layer(c: Context, w: Int, h: Int): AndroidLayer? {
        val f = file(c); if (!f.exists() || w <= 0 || h <= 0) return null
        return try {
            val o = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            BitmapFactory.decodeFile(f.path, o)
            var sample = 1
            while (o.outWidth / (sample * 2) >= w && o.outHeight / (sample * 2) >= h) sample *= 2
            val src = BitmapFactory.decodeFile(f.path, BitmapFactory.Options().apply { inSampleSize = sample }) ?: return null
            val l = AndroidLayer(w, h)
            val sc = maxOf(w.toFloat() / src.width, h.toFloat() / src.height)
            val dw = src.width * sc; val dh = src.height * sc
            Canvas(l.bitmap).drawBitmap(src, null, RectF((w - dw) / 2, (h - dh) / 2, (w + dw) / 2, (h + dh) / 2), Paint(Paint.FILTER_BITMAP_FLAG))
            src.recycle()
            l
        } catch (e: Throwable) { null }
    }

    // ------------------------------------------------------------ icônes (calibrage)
    fun ledgeFile(c: Context) = File(c.filesDir, "icones.txt")

    /** Analyse une capture d'écran prise sur fond rose. Renvoie le nombre d'icônes/widgets trouvés (0 = pas de fond rose). */
    fun importShot(c: Context, uri: Uri, pageOffset: Float): Int {
        return try {
            val bmp = c.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it) } ?: return -1
            val w = bmp.width; val h = bmp.height
            val px = IntArray(w * h); bmp.getPixels(px, 0, w, 0, 0, w, h); bmp.recycle()
            val list = Calib.analyze(px, w, h)
            if (list.isEmpty()) return 0
            ledgeFile(c).writeText(Calib.toText(list, pageOffset))
            list.size
        } catch (e: Throwable) { -1 }
    }

    fun loadLedges(c: Context): Pair<List<LedgeSpec>, Float> {
        val f = ledgeFile(c)
        return if (f.exists()) try { Calib.fromText(f.readText()) } catch (e: Throwable) { Pair(emptyList(), 0.5f) } else Pair(emptyList(), 0.5f)
    }
}
