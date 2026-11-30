plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "fr.neigedebureau.android"
    compileSdk = 34
    defaultConfig {
        applicationId = "fr.neigedebureau.android"
        minSdk = 26
        targetSdk = 34
        versionCode = 10
        versionName = "1.6.3"
    }
    buildTypes {
        release { isMinifyEnabled = true; proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt")) }
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_1_8; targetCompatibility = JavaVersion.VERSION_1_8 }
    kotlinOptions { jvmTarget = "1.8" }
}

dependencies { }
