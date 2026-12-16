# Geste Photo

Petite appli Android perso pour passer une photo d'un téléphone à l'autre d'un geste, façon Iron Man :

- sur le téléphone qui **envoie** : la photo à l'écran, on **pince à 3 doigts** (les doigts se rapprochent) : la photo est « aspirée » ;
- sur le téléphone qui **reçoit** : on **écarte 3 doigts** sur l'écran : la photo apparaît et elle est rangée dans la Galerie (album **Geste Photo**).

Pas besoin d'être sur le même Wi-Fi, ni d'internet, ni d'appairer les téléphones en Bluetooth. L'appli utilise *Nearby Connections* de Google : les deux téléphones se trouvent par Bluetooth, puis la photo passe par une liaison Wi-Fi directe entre eux (rapide, même pour une photo de 10 Mo). Il faut juste que les deux téléphones soient à quelques mètres l'un de l'autre.

Fichier à installer : [`apk/GestePhoto.apk`](apk/GestePhoto.apk) (Android 10 ou plus récent, avec les services Google Play).

## Installer (sur chacun des deux téléphones)

1. Mets `GestePhoto.apk` sur le téléphone (par exemple, envoie-le-toi par mail ou par Google Drive, ou télécharge-le depuis la page GitHub avec le bouton *Download raw file*).
2. Ouvre le fichier. Android demande d'autoriser l'installation depuis cette source (Chrome, Drive, Fichiers…) : accepte, puis *Installer*.
3. Si Google Play Protect affiche « appli inconnue » : *Plus de détails* > *Installer quand même*. C'est normal pour une appli faite maison.

**Téléphone pro** : s'il est géré par ton entreprise (profil professionnel, Intune, etc.), l'installation d'applis hors Play Store peut être bloquée. Dans ce cas, installe l'appli dans le profil **personnel** du téléphone si tu en as un, sinon il faudra demander à ton service informatique.

## Première utilisation

Au premier geste, l'appli demande l'autorisation **« Appareils à proximité »** (sur Android 10 et 11 : la **position**). Accepte : c'est ce qui lui permet de trouver l'autre téléphone. Le **Bluetooth** doit être allumé sur les deux téléphones (le Wi-Fi aussi, même s'il n'est connecté à aucun réseau).

## Envoyer une photo

1. Sur le téléphone qui envoie, ouvre Geste Photo et touche **Photo** pour choisir une photo. Autre façon : dans la Galerie, *Partager* > **Geste Photo**.
2. Pose 3 doigts écartés sur la photo et **rapproche-les** : la photo est aspirée, un cercle lumineux pulse.
3. Sur l'autre téléphone, ouvre Geste Photo et **écarte 3 doigts** sur l'écran.
4. Quelques secondes plus tard, la photo apparaît sur le téléphone qui reçoit. Elle est enregistrée dans la Galerie, album **Geste Photo**.

L'ordre n'a pas d'importance : tu peux aussi écarter les doigts sur le téléphone qui reçoit en premier. Chacun attend 90 secondes, puis abandonne. Les boutons **Envoyer** et **Recevoir** font la même chose que les gestes, et **Annuler** arrête l'attente.

## Si ça ne marche pas

- **Le geste ne fait rien, ou fait une capture d'écran** : certains téléphones (Xiaomi, OnePlus, Oppo, Samsung selon les réglages) utilisent le glissement à 3 doigts pour la capture d'écran. Désactive-le dans *Paramètres* > *Fonctionnalités avancées* / *Gestes* > *Capture d'écran à 3 doigts*, ou utilise les boutons Envoyer / Recevoir.
- **« Bluetooth éteint »** : allume le Bluetooth sur les deux téléphones.
- **Les téléphones ne se trouvent pas** : vérifie que l'autorisation « Appareils à proximité » est accordée (*Paramètres* > *Applis* > *Geste Photo* > *Autorisations*), rapproche les téléphones, puis réessaie sur les deux.

## Pour les curieux

- Le code est dans `GestePhoto/` (Kotlin, un seul écran : `MainActivity.kt`).
- L'APK est compilé automatiquement par GitHub (fichier `.github/workflows/geste-photo.yml`) à chaque modification du code, et rangé dans `apk/`. Le journal de la dernière compilation est dans `build.log`.
- La clé de signature est dans `GestePhoto/cle/` : grâce à elle, chaque nouvelle version s'installe par-dessus l'ancienne. Elle ne protège rien d'important : c'est une appli perso, hors Play Store.
