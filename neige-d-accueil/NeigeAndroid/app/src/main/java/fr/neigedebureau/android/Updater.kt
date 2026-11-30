package fr.neigedebureau.android

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.os.Handler
import android.os.Looper
import android.widget.Toast
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/** Une version plus récente trouvée sur GitHub. */
class UpdateInfo(val version: String, val apkUrl: String, val notes: String)

/**
 * Mise à jour depuis GitHub : on lit la dernière « release » du dépôt (publique), on compare avec la version installée,
 * et si elle est plus récente on télécharge l'APK et on laisse Android l'installer (par-dessus, réglages gardés).
 */
object Updater {
    /** Dépôt GitHub public où sont publiées les versions (fichier NeigeDAccueil.apk attaché à chaque release). */
    const val REPO = "alexeipommier-areru/PublicManzano"
    /** Le dépôt peut contenir d'autres projets : nos releases ont un tag « neige-v1.7 ». */
    const val TAG_PREFIX = "neige-v"
    const val ACTION = "fr.neigedebureau.android.INSTALL_RESULT"
    private val main = Handler(Looper.getMainLooper())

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
                val cn = open("https://api.github.com/repos/$REPO/releases?per_page=30")
                if (cn.responseCode != 200) err = if (cn.responseCode == 404) "Aucune version publiée (dépôt introuvable ou privé)." else "GitHub a répondu " + cn.responseCode
                else {
                    val arr = org.json.JSONArray(cn.inputStream.bufferedReader().readText())
                    var j: JSONObject? = null
                    for (k in 0 until arr.length()) { val r = arr.getJSONObject(k); if (!r.optBoolean("draft") && !r.optBoolean("prerelease") && r.optString("tag_name").startsWith(TAG_PREFIX)) { j = r; break } }
                    val tag = j?.optString("tag_name", "")?.removePrefix(TAG_PREFIX) ?: ""
                    val assets = j?.optJSONArray("assets"); var url = ""
                    if (assets != null) for (i in 0 until assets.length()) { val a = assets.getJSONObject(i); if (a.optString("name").endsWith(".apk")) url = a.optString("browser_download_url") }
                    if (tag.isNotEmpty() && url.isNotEmpty() && newer(tag, installed(app))) info = UpdateInfo(tag, url, j?.optString("body", "") ?: "")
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
                val pi = app.packageManager.packageInstaller
                val s = pi.createSession(PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL))
                val sess = pi.openSession(s)
                f.inputStream().use { ins -> sess.openWrite("maj", 0, f.length()).use { o -> ins.copyTo(o); sess.fsync(o) } }
                val flags = PendingIntent.FLAG_UPDATE_CURRENT or 0x02000000   // FLAG_MUTABLE : Android doit y ajouter son intention
                val pend = PendingIntent.getBroadcast(app, 77, Intent(ACTION).setPackage(app.packageName), flags)
                sess.commit(pend.intentSender)
                sess.close()
            } catch (e: Throwable) { main.post { fail("Échec du téléchargement : " + (e.message ?: e.javaClass.simpleName)) } }
        }.start()
    }
}

/** Reçoit la réponse du programme d'installation d'Android (demande de confirmation, réussite, échec). */
class UpdateReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        val st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, -99)
        if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            @Suppress("DEPRECATION") val confirm = i.getParcelableExtra<Intent>(Intent.EXTRA_INTENT)
            if (confirm != null) try { c.startActivity(confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (e: Exception) {}
        } else if (st != PackageInstaller.STATUS_SUCCESS) {
            Toast.makeText(c, "Installation impossible : " + (i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE) ?: "autorisation refusée ?"), Toast.LENGTH_LONG).show()
        }
    }
}
