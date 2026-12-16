plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "fr.alexei.gestephoto"
    compileSdk = 35
    defaultConfig {
        applicationId = "fr.alexei.gestephoto"
        minSdk = 29
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
    }
    signingConfigs {
        // Clé fixe : chaque nouvelle version s'installe par-dessus l'ancienne.
        create("perso") {
            storeFile = rootProject.file("cle/geste-photo.keystore")
            storePassword = "gestephoto"
            keyAlias = "gestephoto"
            keyPassword = "gestephoto"
        }
    }
    buildTypes {
        debug { signingConfig = signingConfigs.getByName("perso") }
        release { isMinifyEnabled = false; signingConfig = signingConfigs.getByName("perso") }
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    implementation("com.google.android.gms:play-services-nearby:19.3.0")
}
