package com.turbodragdrop

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.bridge.WritableMap
import com.facebook.react.module.annotations.ReactModule

@ReactModule(name = TurboDragDropModule.NAME)
class TurboDragDropModule(reactContext: ReactApplicationContext) :
  NativeTurboDragDropSpec(reactContext) {

  override fun getName(): String = NAME

  override fun move(input: ReadableArray, from: Double, to: Double): WritableMap =
    numbers(WordLayout.move(input.toDoubles(), from.toInt(), to.toInt()))

  override fun between(value: Double, min: Double, max: Double, inclusive: Boolean): Boolean =
    WordLayout.between(value, min, max, inclusive)

  override fun lastOrder(orders: ReadableArray): Double =
    WordLayout.lastOrder(orders.toInts()).toDouble()

  override fun remove(orders: ReadableArray, index: Double): WritableMap =
    numbers(WordLayout.remove(orders.toInts(), index.toInt()))

  override fun reorder(orders: ReadableArray, from: Double, to: Double): WritableMap =
    numbers(WordLayout.reorder(orders.toInts(), from.toInt(), to.toInt()))

  override fun calculateLayout(
    orders: ReadableArray,
    widths: ReadableArray,
    containerWidth: Double,
    wordHeight: Double,
    wordGap: Double,
    lineGap: Double,
    rtl: Boolean
  ): WritableMap {
    val result = Arguments.createArray()
    WordLayout.calculate(
      orders.toInts(),
      widths.toDoubles(),
      containerWidth,
      wordHeight,
      wordGap,
      lineGap,
      rtl
    ).forEach { position ->
      result.pushMap(
        Arguments.createMap().apply {
          putDouble("x", position.x)
          putDouble("y", position.y)
        }
      )
    }
    return Arguments.createMap().apply { putArray("result", result) }
  }

  private fun ReadableArray.toDoubles(): List<Double> = List(size()) { getDouble(it) }

  private fun ReadableArray.toInts(): List<Int> = List(size()) { getDouble(it).toInt() }

  private fun numbers(values: List<Number>): WritableMap {
    val result = Arguments.createArray()
    values.forEach { result.pushDouble(it.toDouble()) }
    return Arguments.createMap().apply { putArray("result", result) }
  }

  companion object {
    const val NAME = "TurboDragDrop"
  }
}
