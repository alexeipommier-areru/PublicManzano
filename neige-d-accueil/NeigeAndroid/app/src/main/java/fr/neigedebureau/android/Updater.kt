package fr.neigedebureau.android

import android.content.Context
import android.content.Intent
import android.os.Handler
import android.os.Looper
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/** Une version plus récente trouvée sur GitHub. */
class UpdateInfo(val version: String, val apkUrl: String, val notes: String)

/**
 * Mise à jour depuis GitHub : on lit le fichier version.txt du dépôt (public), on compare avec la version installée,
 * et si elle est plus récente on télécharge l'APK et on laisse Android l'installer (par-dessus, réglages gardés).
 */
object Updater {
    /** Dépôt GitHub public où sont publiées les versions (fichier NeigeDAccueil.apk attaché à chaque release). */
    const val REPO = "alexeipommier-areru/PublicManzano"
    /** Dossier du dépôt où se trouvent version.txt (1re ligne = version, le reste = nouveautés) et NeigeDAccueil.apk. */
    const val BASE = "https://raw.githubusercontent.com/$REPO/main/neige-d-accueil/update/"
    const val ACTION = "fr.neigedebureau.android.INSTALL_RESULT"
    private val main = Handler(Looper.getMainLooper())
    /** Écran de réglages ouvert (pour lancer la confirmation d'Android depuis un écran visible) et son zone de message. */
    var host: android.app.Activity? = null
    var status: ((String) -> Unit)? = null

    fun installed(c: Context): String = try { c.packageManager.getPackageInfo(c.packageName, 0).versionName ?: "0" } catch (e: Exception) { "0" }

    /** true si a est plus récente que b (comparaison 1.10 > 1.9). */
    fun newer(a: String, b: String): Boolean {
        val x = a.trim().trimStart('v', 'V').split('.', '-'); val y = b.trim().trimStart('v', 'V').split('.', '-')
        for (i in 0 until maxOf(x.size, y.size)) {
            val p = x.getOrNull(i)?.toIntOrNull() ?: 0; val q = y.getOrNull(i)?.toIntOrNull() ?: 0
            if (p != q) return p > q
        }
        return false
    }

    private fun open(url: String): HttpURLConnection {
        val cn = URL(url).openConnection() as HttpURLConnection
        cn.connectTimeout = 8000; cn.readTimeout = 15000; cn.instanceFollowRedirects = true
        cn.setRequestProperty("Accept", "application/vnd.github+json"); cn.setRequestProperty("User-Agent", "NeigeDAccueil")
        return cn
    }

    /** Cherche la dernière version. cb(null, erreur?) : erreur == null → à jour ; sinon info = la nouvelle version. Appelé sur le fil principal. */
    fun check(c: Context, cb: (UpdateInfo?, String?) -> Unit) {
        val app = c.applicationContext
        Thread {
            var info: UpdateInfo? = null; var err: String? = null
            try {
                val cn = open(BASE + "version.txt")
                if (cn.responseCode != 200) err = if (cn.responseCode == 404) "Aucune version publiée pour l'instant." else "GitHub a répondu " + cn.responseCode
                else {
                    val txt = cn.inputStream.bufferedReader().readText().trim()
                    val tag = txt.lineSequence().first().trim()
                    if (tag.isNotEmpty() && newer(tag, installed(app))) info = UpdateInfo(tag, BASE + "NeigeDAccueil.apk", txt.substringAfter('\n', "").trim())
                }
            } catch (e: Throwable) { err = "Pas de connexion ?" }
            val i2 = info; val e2 = err
            main.post { cb(i2, e2) }
        }.start()
    }

    /** Télécharge l'APK puis demande à Android de l'installer. progress(0..100) sur le fil principal. */
    fun install(c: Context, info: UpdateInfo, progress: (Int) -> Unit, fail: (String) -> Unit) {
        val app = c.applicationContext
        Thread {
            try {
                val f = File(app.cacheDir, "maj.apk")
                val cn = open(info.apkUrl); cn.setRequestProperty("Accept", "application/octet-stream")
                val total = cn.contentLength.toLong(); var done = 0L
                cn.inputStream.use { ins -> f.outputStream().use { o -> val buf = ByteArray(32768); var n = ins.read(buf); var lastP = -1
                    while (n > 0) { o.write(buf, 0, n); done += n; if (total > 0) { val p = (done * 100 / total).toInt(); if (p != lastP) { lastP = p; main.post { progress(p) } } }; n = ins.read(buf) } } }
                main.post {
                    status?.invoke("Téléchargé. Ouverture de l'installation…")
                    try {
                        val v = Intent(Intent.ACTION_VIEW).setDataAndType(android.net.Uri.parse("content://" + UpdateProvider.AUTH + "/maj.apk"), "application/vnd.android.package-archive")
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
                        val a = host
                        if (a != null) a.startActivity(v) else app.startActivity(v)
                    } catch (e: Throwable) { fail("Impossible d'ouvrir l'installation : " + (e.message ?: e.javaClass.simpleName)) }
                }
            } catch (e: Throwable) { main.post { fail("Échec du téléchargement : " + (e.message ?: e.javaClass.simpleName)) } }
        }.start()
    }
}

/** Donne au programme d'installation d'Android le droit de lire l'APK téléchargé (dans le cache de l'appli). */
class UpdateProvider : android.content.ContentProvider() {
    companion object { const val AUTH = "fr.neigedebureau.android.maj" }
    override fun onCreate() = true
    override fun getType(uri: android.net.Uri) = "application/vnd.android.package-archive"
    override fun openFile(uri: android.net.Uri, mode: String): android.os.ParcelFileDescriptor =
        android.os.ParcelFileDescriptor.open(File(context!!.cacheDir, "maj.apk"), android.os.ParcelFileDescriptor.MODE_READ_ONLY)
    override fun query(uri: android.net.Uri, p: Array<String>?, s: String?, a: Array<String>?, o: String?): android.database.Cursor {
        val c = android.database.MatrixCursor(arrayOf(android.provider.OpenableColumns.DISPLAY_NAME, android.provider.OpenableColumns.SIZE))
        c.addRow(arrayOf<Any>("NeigeDAccueil.apk", File(context!!.cacheDir, "maj.apk").length()))
        return c
    }
    override fun insert(uri: android.net.Uri, v: android.content.ContentValues?): android.net.Uri? = null
    override fun delete(uri: android.net.Uri, s: String?, a: Array<String>?) = 0
    override fun update(uri: android.net.Uri, v: android.content.ContentValues?, s: String?, a: Array<String>?) = 0
}
