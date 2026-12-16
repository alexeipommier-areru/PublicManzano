package fr.alexei.gestephoto

import android.Manifest
import android.animation.ObjectAnimator
import android.animation.ValueAnimator
import android.app.Activity
import android.content.ContentValues
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.ImageDecoder
import android.graphics.Paint
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.ParcelFileDescriptor
import android.os.VibrationEffect
import android.os.Vibrator
import android.provider.MediaStore
import android.provider.OpenableColumns
import android.util.TypedValue
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.view.animation.AccelerateInterpolator
import android.view.animation.OvershootInterpolator
import android.widget.Button
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import com.google.android.gms.nearby.Nearby
import com.google.android.gms.nearby.connection.AdvertisingOptions
import com.google.android.gms.nearby.connection.ConnectionInfo
import com.google.android.gms.nearby.connection.ConnectionLifecycleCallback
import com.google.android.gms.nearby.connection.ConnectionResolution
import com.google.android.gms.nearby.connection.ConnectionsClient
import com.google.android.gms.nearby.connection.ConnectionsStatusCodes
import com.google.android.gms.nearby.connection.DiscoveredEndpointInfo
import com.google.android.gms.nearby.connection.DiscoveryOptions
import com.google.android.gms.nearby.connection.EndpointDiscoveryCallback
import com.google.android.gms.nearby.connection.Payload
import com.google.android.gms.nearby.connection.PayloadCallback
import com.google.android.gms.nearby.connection.PayloadTransferUpdate
import com.google.android.gms.nearby.connection.Strategy
import com.google.android.gms.common.api.ApiException
import java.io.FileInputStream
import java.io.InputStream
import kotlin.math.hypot
import kotlin.math.sin

/**
 * Geste Photo : sur un téléphone, on « attrape » une photo en pinçant à 3 doigts (vers l'intérieur),
 * sur l'autre on l'« ouvre » en écartant 3 doigts (vers l'extérieur) : la photo passe d'un téléphone à l'autre.
 *
 * Transport : Google Nearby Connections (Bluetooth pour se trouver, puis Wi-Fi direct pour la photo).
 * Pas besoin d'être sur le même Wi-Fi, ni d'internet, ni d'appairage Bluetooth.
 */
class MainActivity : Activity() {

    private enum class Mode { RIEN, ENVOI, RECEPTION }

    companion object {
        private const val SERVICE_ID = "fr.alexei.gestephoto"
        private const val PREFIXE_NOM = "GestePhoto:"
        private const val REQ_PHOTO = 1
        private const val REQ_PERMS = 2
        private const val ATTENTE_MAX_MS = 90_000L
        private const val CYAN = 0xFF4FD8FF.toInt()
    }

    private val client: ConnectionsClient by lazy { Nearby.getConnectionsClient(this) }
    private val handler = Handler(Looper.getMainLooper())

    private var mode = Mode.RIEN
    private var photoUri: Uri? = null
    private var photoNom = "photo.jpg"
    private var photoType = "image/jpeg"
    private var actionApresPermissions: (() -> Unit)? = null

    // Envoi
    private var idFichierEnvoye = 0L
    private var pfdEnvoi: ParcelFileDescriptor? = null
    // Réception
    private val fichiersRecus = HashMap<Long, Payload>()
    private val infosRecues = HashMap<Long, Pair<String, String>>()
    private var connexionDemandee = false
    private var pairConnecte: String? = null

    // Vues
    private lateinit var image: ImageView
    private lateinit var halo: HaloView
    private lateinit var statut: TextView
    private lateinit var aide: TextView
    private lateinit var boutonAnnuler: Button

    // Geste à 3 doigts
    private var ecartDepart = 0f
    private var gesteFait = false

    private val delaiAttente = Runnable {
        if (mode != Mode.RIEN) { arreterTout(); montrerStatut("Personne n'a répondu. Réessaie.") }
    }

    // ---------------------------------------------------------------- interface

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(construireInterface())
        traiterIntent(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        traiterIntent(intent)
    }

    private fun dp(v: Float) = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, resources.displayMetrics)

    private fun construireInterface(): View {
        val racine = FrameLayout(this)
        racine.setBackgroundColor(0xFF050B14.toInt())

        halo = HaloView(this)
        racine.addView(halo, FrameLayout.LayoutParams(-1, -1))

        image = ImageView(this).apply {
            scaleType = ImageView.ScaleType.FIT_CENTER
            adjustViewBounds = false
        }
        racine.addView(image, FrameLayout.LayoutParams(-1, -1).apply {
            topMargin = dp(90f).toInt(); bottomMargin = dp(170f).toInt()
            leftMargin = dp(16f).toInt(); rightMargin = dp(16f).toInt()
        })

        val titre = TextView(this).apply {
            text = "GESTE PHOTO"
            setTextColor(CYAN)
            letterSpacing = 0.3f
            textSize = 20f
            gravity = Gravity.CENTER
        }
        racine.addView(titre, FrameLayout.LayoutParams(-1, -2, Gravity.TOP).apply { topMargin = dp(36f).toInt() })

        aide = TextView(this).apply {
            setTextColor(0xFF9FB8CC.toInt())
            textSize = 15f
            gravity = Gravity.CENTER
            text = "Choisis une photo, puis pince-la à 3 doigts pour l'envoyer.\n\nPour recevoir : écarte 3 doigts sur l'écran."
            setPadding(dp(32f).toInt(), 0, dp(32f).toInt(), 0)
        }
        racine.addView(aide, FrameLayout.LayoutParams(-1, -2, Gravity.CENTER))

        val bas = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
        }
        statut = TextView(this).apply {
            setTextColor(Color.WHITE)
            textSize = 16f
            gravity = Gravity.CENTER
            setPadding(dp(16f).toInt(), 0, dp(16f).toInt(), dp(12f).toInt())
        }
        bas.addView(statut, LinearLayout.LayoutParams(-1, -2))

        val ligne = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER }
        fun bouton(t: String, action: () -> Unit) = Button(this).apply {
            text = t
            isAllCaps = false
            setTextColor(CYAN)
            background = GradientDrawable().apply {
                cornerRadius = dp(22f); setStroke(dp(1.5f).toInt(), CYAN); setColor(0x2014A0D0)
            }
            setOnClickListener { action() }
        }
        val lp = { LinearLayout.LayoutParams(0, dp(46f).toInt(), 1f).apply { setMargins(dp(5f).toInt(), 0, dp(5f).toInt(), 0) } }
        ligne.addView(bouton("Photo") { choisirPhoto() }, lp())
        ligne.addView(bouton("Envoyer") { lancerEnvoi() }, lp())
        ligne.addView(bouton("Recevoir") { lancerReception() }, lp())
        bas.addView(ligne, LinearLayout.LayoutParams(-1, -2).apply { setMargins(dp(12f).toInt(), 0, dp(12f).toInt(), dp(8f).toInt()) })

        boutonAnnuler = bouton("Annuler") { arreterTout(); montrerStatut("Annulé.") }.apply { visibility = View.GONE }
        bas.addView(boutonAnnuler, LinearLayout.LayoutParams(dp(160f).toInt(), dp(42f).toInt()))

        racine.addView(bas, FrameLayout.LayoutParams(-1, -2, Gravity.BOTTOM).apply { bottomMargin = dp(28f).toInt() })
        return racine
    }

    private fun montrerStatut(t: String) = runOnUiThread { statut.text = t }

    private fun vibrer(ms: Long) {
        try {
            val v = getSystemService(Vibrator::class.java) ?: return
            v.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE))
        } catch (_: Exception) { }
    }

    // ---------------------------------------------------------------- photo choisie

    private fun traiterIntent(i: Intent?) {
        if (i?.action == Intent.ACTION_SEND) {
            @Suppress("DEPRECATION")
            val uri = if (Build.VERSION.SDK_INT >= 33) i.getParcelableExtra(Intent.EXTRA_STREAM, Uri::class.java)
                      else i.getParcelableExtra(Intent.EXTRA_STREAM) as? Uri
            if (uri != null) chargerPhoto(uri)
        }
    }

    private fun choisirPhoto() {
        val i = if (Build.VERSION.SDK_INT >= 33) Intent(MediaStore.ACTION_PICK_IMAGES)
                else Intent(Intent.ACTION_GET_CONTENT).apply { type = "image/*"; addCategory(Intent.CATEGORY_OPENABLE) }
        try { startActivityForResult(i, REQ_PHOTO) }
        catch (_: Exception) {
            startActivityForResult(Intent(Intent.ACTION_GET_CONTENT).apply { type = "image/*" }, REQ_PHOTO)
        }
    }

    @Deprecated("API Activity simple")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQ_PHOTO && resultCode == RESULT_OK) data?.data?.let { chargerPhoto(it) }
    }

    private fun chargerPhoto(uri: Uri) {
        photoUri = uri
        photoType = contentResolver.getType(uri) ?: "image/jpeg"
        photoNom = "photo.jpg"
        try {
            contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { c ->
                if (c.moveToFirst()) c.getString(0)?.let { photoNom = it }
            }
        } catch (_: Exception) { }
        afficher(uri)
        image.alpha = 1f; image.scaleX = 1f; image.scaleY = 1f; image.translationY = 0f
        aide.visibility = View.GONE
        montrerStatut("Pince la photo à 3 doigts pour l'envoyer.")
    }

    private fun afficher(uri: Uri) {
        try {
            val bmp = ImageDecoder.decodeBitmap(ImageDecoder.createSource(contentResolver, uri)) { dec, info, _ ->
                val m = maxOf(info.size.width, info.size.height)
                if (m > 2048) dec.setTargetSampleSize((m / 2048).coerceAtLeast(1))
                dec.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
            }
            image.setImageBitmap(bmp)
        } catch (e: Exception) {
            image.setImageURI(uri)
        }
    }

    // ---------------------------------------------------------------- geste à 3 doigts

    private fun ecart(ev: MotionEvent): Float {
        val n = minOf(ev.pointerCount, 3)
        var cx = 0f; var cy = 0f
        for (i in 0 until n) { cx += ev.getX(i); cy += ev.getY(i) }
        cx /= n; cy /= n
        var d = 0f
        for (i in 0 until n) d += hypot(ev.getX(i) - cx, ev.getY(i) - cy)
        return d / n
    }

    override fun dispatchTouchEvent(ev: MotionEvent): Boolean {
        when (ev.actionMasked) {
            MotionEvent.ACTION_DOWN -> { ecartDepart = 0f; gesteFait = false }
            MotionEvent.ACTION_POINTER_DOWN -> if (ev.pointerCount == 3) {
                ecartDepart = ecart(ev); gesteFait = false
                // 3 doigts posés : on annule l'appui sur un éventuel bouton
                val annule = MotionEvent.obtain(ev).apply { action = MotionEvent.ACTION_CANCEL }
                super.dispatchTouchEvent(annule); annule.recycle()
            }
            MotionEvent.ACTION_MOVE -> if (ev.pointerCount >= 3 && ecartDepart > 0f && !gesteFait) {
                val r = ecart(ev) / ecartDepart
                if (mode == Mode.RIEN && photoUri != null) {
                    // Retour visuel en direct : la photo suit les doigts
                    val s = r.coerceIn(0.3f, 1.3f)
                    image.scaleX = s; image.scaleY = s
                }
                if (r < 0.6f) { gesteFait = true; vibrer(40); lancerEnvoi() }
                else if (r > 1.6f) { gesteFait = true; vibrer(40); lancerReception() }
                return true
            }
            MotionEvent.ACTION_POINTER_UP, MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                if (ecartDepart > 0f && !gesteFait && mode == Mode.RIEN) {
                    image.animate().scaleX(1f).scaleY(1f).setDuration(200).start()
                }
                if (ev.actionMasked != MotionEvent.ACTION_POINTER_UP || ev.pointerCount <= 3) ecartDepart = 0f
                if (ev.pointerCount >= 3) return true
            }
        }
        if (ecartDepart > 0f) return true
        return super.dispatchTouchEvent(ev)
    }

    // ---------------------------------------------------------------- permissions

    private fun permissionsNecessaires(): List<String> {
        val l = ArrayList<String>()
        if (Build.VERSION.SDK_INT >= 31) {
            l += Manifest.permission.BLUETOOTH_SCAN
            l += Manifest.permission.BLUETOOTH_ADVERTISE
            l += Manifest.permission.BLUETOOTH_CONNECT
        }
        if (Build.VERSION.SDK_INT >= 33) l += Manifest.permission.NEARBY_WIFI_DEVICES
        if (Build.VERSION.SDK_INT <= 32) l += Manifest.permission.ACCESS_FINE_LOCATION
        return l.filter { checkSelfPermission(it) != PackageManager.PERMISSION_GRANTED }
    }

    private fun avecPermissions(action: () -> Unit) {
        val manquantes = permissionsNecessaires()
        if (manquantes.isEmpty()) { action(); return }
        actionApresPermissions = action
        requestPermissions(manquantes.toTypedArray(), REQ_PERMS)
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode != REQ_PERMS) return
        val action = actionApresPermissions; actionApresPermissions = null
        if (permissionsNecessaires().isEmpty()) action?.invoke()
        else montrerStatut("Il faut autoriser « Appareils à proximité » (et la position sur les vieux Android) pour trouver l'autre téléphone.")
    }

    // ---------------------------------------------------------------- envoi

    private fun lancerEnvoi() {
        if (photoUri == null) { montrerStatut("Choisis d'abord une photo (bouton « Photo »)."); image.animate().scaleX(1f).scaleY(1f).start(); return }
        avecPermissions {
            arreterTout()
            mode = Mode.ENVOI
            animationAspiration()
            client.startAdvertising(
                PREFIXE_NOM + Build.MODEL, SERVICE_ID, cycleConnexion,
                AdvertisingOptions.Builder().setStrategy(Strategy.P2P_POINT_TO_POINT).build()
            ).addOnSuccessListener {
                montrerStatut("Photo en l'air ✦ Sur l'autre téléphone, écarte 3 doigts pour l'attraper.")
                attendre()
            }.addOnFailureListener { erreur("Impossible de lancer la photo", it) }
        }
    }

    private fun envoyerPhotoA(endpoint: String) {
        val uri = photoUri ?: return
        try {
            val pfd = contentResolver.openFileDescriptor(uri, "r") ?: throw IllegalStateException("photo illisible")
            pfdEnvoi = pfd
            val fichier = Payload.fromFile(pfd)
            idFichierEnvoye = fichier.id
            val info = "INFO\n${fichier.id}\n${photoNom.replace("\n", " ")}\n$photoType"
            client.sendPayload(endpoint, Payload.fromBytes(info.toByteArray(Charsets.UTF_8)))
            client.sendPayload(endpoint, fichier)
            montrerStatut("Envoi en cours…")
        } catch (e: Exception) { erreur("Impossible de lire la photo", e) }
    }

    // ---------------------------------------------------------------- réception

    private fun lancerReception() {
        avecPermissions {
            arreterTout()
            mode = Mode.RECEPTION
            connexionDemandee = false
            aide.visibility = View.GONE
            image.animate().alpha(0.2f).setDuration(300).start()
            halo.demarrer()
            client.startDiscovery(
                SERVICE_ID, decouverte,
                DiscoveryOptions.Builder().setStrategy(Strategy.P2P_POINT_TO_POINT).build()
            ).addOnSuccessListener {
                montrerStatut("Je cherche la photo lancée par l'autre téléphone…")
                attendre()
            }.addOnFailureListener { erreur("Impossible de chercher", it) }
        }
    }

    private val decouverte = object : EndpointDiscoveryCallback() {
        override fun onEndpointFound(endpointId: String, info: DiscoveredEndpointInfo) {
            if (mode != Mode.RECEPTION || connexionDemandee || info.serviceId != SERVICE_ID) return
            connexionDemandee = true
            montrerStatut("Trouvé : ${info.endpointName.removePrefix(PREFIXE_NOM)}. Connexion…")
            client.requestConnection(PREFIXE_NOM + Build.MODEL, endpointId, cycleConnexion)
                .addOnFailureListener {
                    connexionDemandee = false
                    montrerStatut("Connexion ratée, je réessaie…")
                }
        }
        override fun onEndpointLost(endpointId: String) { }
    }

    private fun enregistrerPhotoRecue(p: Payload) {
        val (nom, type) = infosRecues[p.id] ?: ("photo.jpg" to "image/jpeg")
        Thread {
            try {
                val f = p.asFile() ?: throw IllegalStateException("fichier vide")
                val entree: InputStream = f.asUri()?.let { contentResolver.openInputStream(it) }
                    ?: FileInputStream(f.asParcelFileDescriptor().fileDescriptor)
                val valeurs = ContentValues().apply {
                    put(MediaStore.Images.Media.DISPLAY_NAME, nom)
                    put(MediaStore.Images.Media.MIME_TYPE, type)
                    put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Geste Photo")
                    put(MediaStore.Images.Media.IS_PENDING, 1)
                }
                val dest = contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, valeurs)
                    ?: throw IllegalStateException("galerie inaccessible")
                entree.use { e -> contentResolver.openOutputStream(dest)!!.use { s -> e.copyTo(s) } }
                valeurs.clear(); valeurs.put(MediaStore.Images.Media.IS_PENDING, 0)
                contentResolver.update(dest, valeurs, null, null)
                // Le fichier temporaire de Nearby n'est plus utile
                try { f.asUri()?.let { contentResolver.delete(it, null, null) } } catch (_: Exception) { }
                runOnUiThread {
                    arreterTout(garderStatut = true)
                    photoUri = dest; photoNom = nom; photoType = type
                    aide.visibility = View.GONE
                    afficher(dest)
                    animationApparition()
                    vibrer(80)
                    montrerStatut("Photo reçue ✓  Rangée dans Galerie › Geste Photo.")
                }
            } catch (e: Exception) { erreur("Photo reçue mais pas enregistrée", e) }
        }.start()
    }

    // ---------------------------------------------------------------- Nearby (commun)

    private val cycleConnexion = object : ConnectionLifecycleCallback() {
        override fun onConnectionInitiated(endpointId: String, info: ConnectionInfo) {
            // Seuls les téléphones qui ont Geste Photo s'annoncent ainsi : on accepte directement.
            if (mode == Mode.RIEN || !info.endpointName.startsWith(PREFIXE_NOM)) { client.rejectConnection(endpointId); return }
            client.acceptConnection(endpointId, reception)
        }

        override fun onConnectionResult(endpointId: String, res: ConnectionResolution) {
            if (res.status.statusCode == ConnectionsStatusCodes.STATUS_OK) {
                pairConnecte = endpointId
                when (mode) {
                    Mode.ENVOI -> { client.stopAdvertising(); envoyerPhotoA(endpointId) }
                    Mode.RECEPTION -> { client.stopDiscovery(); montrerStatut("Connecté, la photo arrive…") }
                    Mode.RIEN -> client.disconnectFromEndpoint(endpointId)
                }
            } else if (mode == Mode.RECEPTION) {
                connexionDemandee = false
                montrerStatut("Connexion refusée, je réessaie…")
            }
        }

        override fun onDisconnected(endpointId: String) {
            if (pairConnecte == endpointId) pairConnecte = null
        }
    }

    private val reception = object : PayloadCallback() {
        override fun onPayloadReceived(endpointId: String, p: Payload) {
            when (p.type) {
                Payload.Type.BYTES -> {
                    val l = String(p.asBytes() ?: return, Charsets.UTF_8).split("\n")
                    if (l.size >= 4 && l[0] == "INFO") l[1].toLongOrNull()?.let { infosRecues[it] = l[2] to l[3] }
                }
                Payload.Type.FILE -> fichiersRecus[p.id] = p
                else -> { }
            }
        }

        override fun onPayloadTransferUpdate(endpointId: String, u: PayloadTransferUpdate) {
            val estFichierRecu = fichiersRecus.containsKey(u.payloadId)
            val estFichierEnvoye = mode == Mode.ENVOI && u.payloadId == idFichierEnvoye
            if (!estFichierRecu && !estFichierEnvoye) return
            when (u.status) {
                PayloadTransferUpdate.Status.IN_PROGRESS -> if (u.totalBytes > 0) {
                    val pc = (100 * u.bytesTransferred / u.totalBytes).toInt()
                    montrerStatut((if (estFichierEnvoye) "Envoi" else "Réception") + "… $pc %")
                    halo.progression = pc / 100f
                }
                PayloadTransferUpdate.Status.SUCCESS -> {
                    if (estFichierRecu) fichiersRecus.remove(u.payloadId)?.let { enregistrerPhotoRecue(it) }
                    else {
                        vibrer(80)
                        montrerStatut("Photo envoyée ✓")
                        handler.postDelayed({ arreterTout(garderStatut = true); remettreImage() }, 1200)
                    }
                }
                PayloadTransferUpdate.Status.FAILURE, PayloadTransferUpdate.Status.CANCELED -> {
                    montrerStatut("Le transfert a échoué. Rapproche les téléphones et réessaie.")
                    arreterTout(garderStatut = true); remettreImage()
                }
            }
        }
    }

    private fun attendre() {
        handler.removeCallbacks(delaiAttente)
        handler.postDelayed(delaiAttente, ATTENTE_MAX_MS)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        boutonAnnuler.visibility = View.VISIBLE
    }

    private fun arreterTout(garderStatut: Boolean = false) {
        handler.removeCallbacks(delaiAttente)
        try {
            client.stopAdvertising(); client.stopDiscovery(); client.stopAllEndpoints()
        } catch (_: Exception) { }
        try { pfdEnvoi?.close() } catch (_: Exception) { }
        pfdEnvoi = null
        if (mode == Mode.ENVOI && !garderStatut) remettreImage()
        if (mode == Mode.RECEPTION) image.animate().alpha(1f).setDuration(200).start()
        mode = Mode.RIEN
        pairConnecte = null
        connexionDemandee = false
        fichiersRecus.clear()
        halo.arreter()
        window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        boutonAnnuler.visibility = View.GONE
        if (photoUri == null) aide.visibility = View.VISIBLE
    }

    private fun erreur(quoi: String, e: Exception) {
        val detail = when (e) {
            is ApiException -> when (e.statusCode) {
                ConnectionsStatusCodes.STATUS_BLUETOOTH_ERROR -> "Bluetooth éteint ou en erreur : allume-le."
                ConnectionsStatusCodes.MISSING_PERMISSION_ACCESS_COARSE_LOCATION,
                ConnectionsStatusCodes.MISSING_PERMISSION_ACCESS_FINE_LOCATION -> "Autorise la position (et active-la)."
                ConnectionsStatusCodes.STATUS_ALREADY_ADVERTISING,
                ConnectionsStatusCodes.STATUS_ALREADY_DISCOVERING -> "Déjà en cours."
                else -> "code ${e.statusCode}"
            }
            else -> e.message ?: e.javaClass.simpleName
        }
        runOnUiThread {
            arreterTout(garderStatut = true); remettreImage()
            montrerStatut("$quoi : $detail")
        }
    }

    // ---------------------------------------------------------------- animations

    private fun animationAspiration() {
        aide.visibility = View.GONE
        image.animate().cancel()
        image.animate().scaleX(0.05f).scaleY(0.05f).alpha(0f).rotation(25f)
            .setInterpolator(AccelerateInterpolator(1.6f)).setDuration(450)
            .withEndAction { halo.demarrer() }.start()
    }

    private fun remettreImage() {
        image.animate().cancel()
        image.rotation = 0f
        image.animate().scaleX(1f).scaleY(1f).alpha(1f).setDuration(300).start()
    }

    private fun animationApparition() {
        image.animate().cancel()
        image.rotation = -20f; image.scaleX = 0.05f; image.scaleY = 0.05f; image.alpha = 0f
        image.animate().scaleX(1f).scaleY(1f).alpha(1f).rotation(0f)
            .setInterpolator(OvershootInterpolator(1.4f)).setDuration(650).start()
    }

    override fun onDestroy() {
        arreterTout(garderStatut = true)
        super.onDestroy()
    }

    /** Le cercle lumineux qui pulse pendant l'attente (façon réacteur). */
    private class HaloView(ctx: Activity) : View(ctx) {
        private val trait = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; color = CYAN }
        private val plein = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL; color = CYAN }
        private var t = 0f
        var progression = 0f
        private var anim: ValueAnimator? = null

        fun demarrer() {
            progression = 0f
            anim?.cancel()
            anim = ValueAnimator.ofFloat(0f, 1000f).apply {
                duration = 1_000_000L; repeatCount = ObjectAnimator.INFINITE
                addUpdateListener { t = it.animatedValue as Float; invalidate() }
                start()
            }
            visibility = VISIBLE
        }

        fun arreter() { anim?.cancel(); anim = null; visibility = INVISIBLE }

        override fun onDraw(c: Canvas) {
            if (anim == null) return
            val cx = width / 2f; val cy = height / 2f
            val base = minOf(width, height) * 0.18f
            for (k in 0 until 3) {
                val phase = ((t * 0.9f + k / 3f) % 1f)
                trait.strokeWidth = 6f * (1f - phase) + 1f
                trait.alpha = (220 * (1f - phase)).toInt()
                c.drawCircle(cx, cy, base * (0.6f + phase * 1.6f), trait)
            }
            plein.alpha = (120 + 80 * sin(t * 12f)).toInt().coerceIn(0, 255)
            c.drawCircle(cx, cy, base * 0.35f, plein)
            if (progression > 0f) {
                trait.alpha = 255; trait.strokeWidth = 10f
                c.drawArc(cx - base, cy - base, cx + base, cy + base, -90f, 360f * progression, false, trait)
            }
        }
    }
}
