package com.turbodragdrop

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.bridge.WritableMap
import com.facebook.react.bridge.WritableNativeArray
import com.facebook.react.bridge.WritableNativeMap
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.UIManagerHelper

@ReactModule(name = TurboDragDropModule.NAME)
class TurboDragDropModule(reactContext: ReactApplicationContext) :
  NativeTurboDragDropSpec(reactContext) {

  override fun getName(): String {
    return NAME
  }

  // Example method
  // See https://reactnative.dev/docs/native-modules-android
  override fun multiply(a: Double, b: Double): Double {
    return a * b
  }

  override fun move(input: ReadableArray, from: Double, to: Double): WritableMap { // 1. Mude o tipo de retorno para WritableMap
    val list = mutableListOf<Double>()
    for (i in 0 until input.size()) {
      list.add(input.getDouble(i))
    }

    val fromIdx = from.toInt()
    val toIdx = to.toInt()

    if (fromIdx in list.indices && toIdx in list.indices) {
      val item = list.removeAt(fromIdx)
      list.add(toIdx, item)
    }

    val resultArray = WritableNativeArray()
    list.forEach { resultArray.pushDouble(it) }

    // 2. Crie um mapa, coloque o array dentro e retorne o mapa
    val resultMap = Arguments.createMap().apply {
      putArray("result", resultArray)
    }

    return resultMap
  }

  override fun between(value: Double, min: Double, max: Double, inclusive: Boolean): Boolean {
    return if (inclusive) value in min..max else value > min && value < max
  }

  override fun lastOrder(orders: ReadableArray): Double {
    var count = 0
    for (i in 0 until orders.size()) {
      if (orders.getDouble(i).toInt() != -1) {
        count++
      }
    }
    return count.toDouble()
  }

  override fun remove(orders: ReadableArray, index: Double): WritableMap { // 1. Mude o tipo de retorno para WritableMap
    val idx = index.toInt()
    val list = mutableListOf<Int>()
    for (i in 0 until orders.size()) {
      if (i != idx && orders.getDouble(i).toInt() != -1) {
        list.add(i)
      }
    }

    val resultArray = WritableNativeArray()
    list.sorted().forEachIndexed { i, _ -> resultArray.pushDouble(i.toDouble()) }

    // 2. Crie um mapa, coloque o array dentro e retorne o mapa
    val resultMap = Arguments.createMap().apply {
      putArray("result", resultArray)
    }

    return resultMap
  }

  override fun reorder(orders: ReadableArray, from: Double, to: Double): WritableMap { // 1. Mude o tipo de retorno para WritableMap
    val values = mutableListOf<Int>()
    for (i in 0 until orders.size()) {
      val value = orders.getDouble(i).toInt()
      if (value != -1) values.add(value)
    }

    val fromIdx = from.toInt()
    val toIdx = to.toInt()

    if (fromIdx in values.indices && toIdx in values.indices) {
      val item = values.removeAt(fromIdx)
      values.add(toIdx, item)
    }

    val resultArray = WritableNativeArray()
    values.sorted().forEachIndexed { i, _ -> resultArray.pushDouble(i.toDouble()) }

    val resultMap = Arguments.createMap().apply {
      putArray("result", resultArray)
    }

    return resultMap
  }

  override fun measureWords(viewTags: ReadableArray): WritableMap { // 1. Change the return type to WritableMap
    val resultArray = WritableNativeArray()

    for (i in 0 until viewTags.size()) {
      val tag = viewTags.getInt(i)

      val uiManager = UIManagerHelper.getUIManagerForReactTag(reactApplicationContext, tag)
      val view = uiManager?.resolveView(tag)

      if (view != null) {
        val location = IntArray(2)
        view.getLocationOnScreen(location)
        val width = view.width.toDouble()
        val height = view.height.toDouble()
        val x = location[0].toDouble()
        val y = location[1].toDouble()

        val map = WritableNativeMap().apply {
          putDouble("x", x)
          putDouble("y", y)
          putDouble("width", width)
          putDouble("height", height)
        }

        resultArray.pushMap(map)
      }
    }

    // 2. Wrap the result array in a map before returning
    return Arguments.createMap().apply {
      putArray("result", resultArray)
    }
  }

  override fun calculateLayout(
    orders: ReadableArray,
    widths: ReadableArray,
    containerWidth: Double,
    wordHeight: Double,
    wordGap: Double,
    lineGap: Double,
    rtl: Boolean
  ): WritableMap { // 1. Mude o tipo de retorno para WritableMap
    val resultArray = Arguments.createArray()

    val orderedItems = mutableListOf<Pair<Int, Double>>()

    for (i in 0 until orders.size()) {
      val order = orders.getInt(i)
      if (order != -1) {
        orderedItems.add(Pair(i, widths.getDouble(i)))
      }
    }

    orderedItems.sortBy { orders.getInt(it.first) }

    var lineNumber = 0
    var lineBreak = 0

    for ((index, width) in orderedItems) {
      val layout = Arguments.createMap()
      val currentTotal = (lineBreak until index).sumOf { widths.getDouble(it) + wordGap / 2 }

      if (currentTotal + width > containerWidth) {
        lineNumber += 1
        lineBreak = index
        layout.putDouble("x", if (rtl) containerWidth - width else 0.0)
      } else {
        layout.putDouble("x", if (rtl) containerWidth - currentTotal - width else currentTotal)
      }

      layout.putDouble("y", (wordHeight + lineGap) * lineNumber + lineGap / 2)
      resultArray.pushMap(layout)
    }

    // 2. Crie um mapa e coloque o array de layouts dentro dele
    return Arguments.createMap().apply {
      putArray("layout", resultArray)
    }
  }

  companion object {
    const val NAME = "TurboDragDrop"
  }
}
