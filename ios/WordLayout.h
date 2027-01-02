#pragma once

#include <algorithm>
#include <vector>

/**
 * The maths behind the word layout. The same functions are in
 * `src/compute/layout.ts` and in `WordLayout.kt`: change them together.
 *
 * `orders` holds the position of each word in the answer, by word index, and
 * -1 for a word in the bank.
 */
namespace turbodragdrop {

constexpr int kBank = -1;

struct Position {
  double x = 0;
  double y = 0;
};

template <typename T>
std::vector<T> move(std::vector<T> input, int from, int to) {
  const int size = static_cast<int>(input.size());
  if (from < 0 || to < 0 || from >= size || to >= size) {
    return input;
  }
  const T item = input[from];
  input.erase(input.begin() + from);
  input.insert(input.begin() + to, item);
  return input;
}

inline bool between(double value, double min, double max, bool inclusive) {
  return inclusive ? value >= min && value <= max : value > min && value < max;
}

inline int lastOrder(const std::vector<int> &orders) {
  return static_cast<int>(orders.size() - std::count(orders.begin(), orders.end(), kBank));
}

/** The indexes of the answered words, in answer order */
inline std::vector<int> answeredIndexes(const std::vector<int> &orders) {
  std::vector<int> indexes;
  for (int i = 0; i < static_cast<int>(orders.size()); i++) {
    if (orders[i] != kBank) {
      indexes.push_back(i);
    }
  }
  std::stable_sort(indexes.begin(), indexes.end(), [&](int a, int b) { return orders[a] < orders[b]; });
  return indexes;
}

inline std::vector<int> toOrders(const std::vector<int> &answered, size_t size) {
  std::vector<int> orders(size, kBank);
  for (size_t position = 0; position < answered.size(); position++) {
    orders[answered[position]] = static_cast<int>(position);
  }
  return orders;
}

inline std::vector<int> remove(const std::vector<int> &orders, int index) {
  std::vector<int> answered = answeredIndexes(orders);
  answered.erase(std::remove(answered.begin(), answered.end(), index), answered.end());
  return toOrders(answered, orders.size());
}

inline std::vector<int> reorder(const std::vector<int> &orders, int from, int to) {
  return toOrders(move(answeredIndexes(orders), from, to), orders.size());
}

inline std::vector<Position> calculate(
    const std::vector<int> &orders,
    const std::vector<double> &widths,
    double containerWidth,
    double wordHeight,
    double wordGap,
    double lineGap,
    bool rtl) {
  std::vector<Position> positions(orders.size());
  int line = 0;
  double lineWidth = 0;

  for (int index : answeredIndexes(orders)) {
    const double width = widths.at(index);
    if (lineWidth > 0 && lineWidth + width > containerWidth) {
      line += 1;
      lineWidth = 0;
    }
    positions[index].x = rtl ? containerWidth - lineWidth - width : lineWidth;
    positions[index].y = (wordHeight + lineGap) * line + lineGap / 2;
    lineWidth += width + wordGap / 2;
  }

  return positions;
}

} // namespace turbodragdrop
