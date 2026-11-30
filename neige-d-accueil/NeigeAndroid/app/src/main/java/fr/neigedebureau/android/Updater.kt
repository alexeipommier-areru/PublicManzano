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
                val pi = app.packageManager.packageInstaller
                val s = pi.createSession(PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL))
                val sess = pi.openSession(s)
                f.inputStream().use { ins -> sess.openWrite("maj", 0, f.length()).use { o -> ins.copyTo(o); sess.fsync(o) } }
                val flags = PendingIntent.FLAG_UPDATE_CURRENT or 0x02000000   // FLAG_MUTABLE : Android doit y ajouter son intention
                val pend = PendingIntent.getBroadcast(app, 77, Intent(ACTION).setPackage(app.packageName), flags)
                main.post { status?.invoke("Téléchargé. Installation demandée à Android…") }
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
        val msg = i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE) ?: ""
        if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            @Suppress("DEPRECATION") val confirm = i.getParcelableExtra<Intent>(Intent.EXTRA_INTENT)
            if (confirm == null) { Toast.makeText(c, "Android n'a pas donné d'écran de confirmation", Toast.LENGTH_LONG).show(); return }
            val a = Updater.host
            try {
                if (a != null) a.startActivity(confirm) else c.startActivity(confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                Updater.status?.invoke("Confirme l'installation dans la fenêtre d'Android.")
            } catch (e: Throwable) { Toast.makeText(c, "Impossible d'ouvrir l'installation : " + e.message, Toast.LENGTH_LONG).show(); Updater.status?.invoke("Impossible d'ouvrir l'installation : " + e.message) }
        } else if (st != PackageInstaller.STATUS_SUCCESS) {
            val t = "Installation refusée (code $st) : " + msg
            Toast.makeText(c, t, Toast.LENGTH_LONG).show(); Updater.status?.invoke(t)
        }
    }
}
