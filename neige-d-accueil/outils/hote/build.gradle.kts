// Compile le code Kotlin de l'appli contre android.jar (API 23) sans Android Studio.
plugins { kotlin("jvm") version "1.9.24" }
repositories { mavenCentral() }
sourceSets["main"].kotlin.srcDir("../../NeigeAndroid/app/src/main/java")
dependencies { compileOnly(files("/usr/lib/android-sdk/platforms/android-23/android.jar")) }
kotlin { jvmToolchain(21) }
tasks.withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompile>().configureEach {
    compilerOptions {
        jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_1_8)
        // Android (dx) ne sait pas exécuter les invokedynamic/LambdaMetafactory : lambdas et SAM en vraies classes
        freeCompilerArgs.addAll("-Xsam-conversions=class", "-Xlambdas=class", "-Xstring-concat=inline")
    }
}
tasks.withType<JavaCompile>().configureEach { options.release.set(8) }
