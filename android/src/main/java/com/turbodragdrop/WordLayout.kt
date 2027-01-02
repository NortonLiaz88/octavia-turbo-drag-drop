package com.turbodragdrop

/**
 * The maths behind the word layout. The same functions are in
 * `src/compute/layout.ts` and in `ios/WordLayout.h`: change them together.
 *
 * `orders` holds the position of each word in the answer, by word index, and
 * [BANK] for a word in the bank.
 */
internal object WordLayout {
  const val BANK = -1

  data class Position(val x: Double, val y: Double)

  fun <T> move(input: List<T>, from: Int, to: Int): List<T> {
    if (from !in input.indices || to !in input.indices) return input
    return input.toMutableList().apply { add(to, removeAt(from)) }
  }

  fun between(value: Double, min: Double, max: Double, inclusive: Boolean): Boolean =
    if (inclusive) value >= min && value <= max else value > min && value < max

  fun lastOrder(orders: List<Int>): Int = orders.count { it != BANK }

  fun remove(orders: List<Int>, index: Int): List<Int> =
    toOrders(answeredIndexes(orders).filter { it != index }, orders.size)

  fun reorder(orders: List<Int>, from: Int, to: Int): List<Int> =
    toOrders(move(answeredIndexes(orders), from, to), orders.size)

  fun calculate(
    orders: List<Int>,
    widths: List<Double>,
    containerWidth: Double,
    wordHeight: Double,
    wordGap: Double,
    lineGap: Double,
    rtl: Boolean
  ): List<Position> {
    val positions = MutableList(orders.size) { Position(0.0, 0.0) }
    var line = 0
    var lineWidth = 0.0

    for (index in answeredIndexes(orders)) {
      val width = widths[index]
      if (lineWidth > 0 && lineWidth + width > containerWidth) {
        line += 1
        lineWidth = 0.0
      }
      positions[index] = Position(
        x = if (rtl) containerWidth - lineWidth - width else lineWidth,
        y = (wordHeight + lineGap) * line + lineGap / 2
      )
      lineWidth += width + wordGap / 2
    }

    return positions
  }

  /** The indexes of the answered words, in answer order */
  private fun answeredIndexes(orders: List<Int>): List<Int> =
    orders.indices.filter { orders[it] != BANK }.sortedBy { orders[it] }

  private fun toOrders(answered: List<Int>, size: Int): List<Int> {
    val orders = MutableList(size) { BANK }
    answered.forEachIndexed { position, wordIndex -> orders[wordIndex] = position }
    return orders
  }
}
