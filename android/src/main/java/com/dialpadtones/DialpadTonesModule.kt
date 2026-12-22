package com.dialpadtones

import com.facebook.react.bridge.ReactApplicationContext

class DialpadTonesModule(reactContext: ReactApplicationContext) :
  NativeDialpadTonesSpec(reactContext) {

  override fun multiply(a: Double, b: Double): Double {
    return a * b
  }

  companion object {
    const val NAME = NativeDialpadTonesSpec.NAME
  }
}
