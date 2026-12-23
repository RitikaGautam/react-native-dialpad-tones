package com.dialpadtones

import android.media.AudioManager
import android.media.ToneGenerator
import android.util.Log
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.ReactApplicationContext
import kotlin.math.roundToInt

class DialpadTonesModule(reactContext: ReactApplicationContext) :
  NativeDialpadTonesSpec(reactContext), LifecycleEventListener {

  // Guarded by `this`: JS calls and lifecycle events arrive on different threads.
  private var generator: ToneGenerator? = null
  private var generatorVolume = -1

  init {
    reactContext.addLifecycleEventListener(this)
  }

  @Synchronized
  override fun startTone(key: String, durationMs: Double, volume: Double) {
    val tone = TONES[key] ?: return
    val level = (volume * ToneGenerator.MAX_VOLUME).roundToInt()
      .coerceIn(ToneGenerator.MIN_VOLUME, ToneGenerator.MAX_VOLUME)
    val duration = if (durationMs < 0) -1 else durationMs.roundToInt().coerceAtLeast(1)

    getGenerator(level)?.startTone(tone, duration)
  }

  @Synchronized
  override fun stopTone() {
    generator?.stopTone()
  }

  // The key release may never arrive once the app is in the background.
  override fun onHostPause() = stopTone()

  override fun onHostResume() = Unit

  override fun onHostDestroy() = releaseGenerator()

  override fun invalidate() {
    reactApplicationContext.removeLifecycleEventListener(this)
    releaseGenerator()
    super.invalidate()
  }

  /** The volume of a ToneGenerator is fixed, so a new volume needs a new one. */
  private fun getGenerator(volume: Int): ToneGenerator? {
    if (generator == null || generatorVolume != volume) {
      releaseGenerator()
      try {
        generator = ToneGenerator(AudioManager.STREAM_DTMF, volume)
        generatorVolume = volume
      } catch (e: RuntimeException) {
        // Thrown when the system has no free audio track. Not worth a crash.
        Log.w(NAME, "Could not create a ToneGenerator", e)
      }
    }
    return generator
  }

  @Synchronized
  private fun releaseGenerator() {
    generator?.release()
    generator = null
  }

  companion object {
    const val NAME = NativeDialpadTonesSpec.NAME

    private val TONES = mapOf(
      "0" to ToneGenerator.TONE_DTMF_0,
      "1" to ToneGenerator.TONE_DTMF_1,
      "2" to ToneGenerator.TONE_DTMF_2,
      "3" to ToneGenerator.TONE_DTMF_3,
      "4" to ToneGenerator.TONE_DTMF_4,
      "5" to ToneGenerator.TONE_DTMF_5,
      "6" to ToneGenerator.TONE_DTMF_6,
      "7" to ToneGenerator.TONE_DTMF_7,
      "8" to ToneGenerator.TONE_DTMF_8,
      "9" to ToneGenerator.TONE_DTMF_9,
      "*" to ToneGenerator.TONE_DTMF_S,
      "#" to ToneGenerator.TONE_DTMF_P
    )
  }
}
