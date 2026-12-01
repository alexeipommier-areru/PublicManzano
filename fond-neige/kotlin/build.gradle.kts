// Compile en JavaScript la scène de l'appli Android (Scene.kt, Art.kt, Backdrop.kt...) pour la page d'accueil.
// Les sources Kotlin de l'appli sont copiées (et légèrement adaptées) dans build/app-src par ../build.sh.
plugins { kotlin("multiplatform") version "1.9.24" }
repositories { mavenCentral() }
kotlin {
    js(IR) {
        moduleName = "neige"
        browser { webpackTask { enabled = false }; testTask { enabled = false } }
        binaries.executable()
    }
    sourceSets["jsMain"].kotlin.srcDirs("src/web", "src/shims", "build/app-src")
}
