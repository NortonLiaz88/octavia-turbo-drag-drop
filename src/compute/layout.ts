import type { LayoutPosition, Offset, WordBankAlignment } from '../types';

/**
 * The maths of the library. Everything here is a worklet, so it runs on the UI
 * thread during a gesture. `android/` and `ios/` have the same functions.
 *
 * `orders` holds the position of each word in the answer, by word index, and
 * -1 for a word in the bank.
 */
const BANK = -1;

/** Returns true if value is within min and max */
export function between(
  value: number,
  min: number,
  max: number,
  inclusive = true
): boolean {
  'worklet';
  return inclusive ? value >= min && value <= max : value > min && value < max;
}

/** Returns a copy of `input` with one item moved. Ignores invalid indexes */
export function move<T>(input: readonly T[], from: number, to: number): T[] {
  'worklet';
  const result = input.slice();
  if (from < 0 || to < 0 || from >= input.length || to >= input.length) {
    return result;
  }
  result.splice(to, 0, result.splice(from, 1)[0]!);
  return result;
}

/** Returns the position that the next word of the answer gets */
export function lastOrder(orders: readonly number[]): number {
  'worklet';
  return orders.filter((order) => order !== BANK).length;
}

/** Returns the indexes of the answered words, in answer order */
function answeredIndexes(orders: readonly number[]): number[] {
  'worklet';
  return orders
    .map((_, index) => index)
    .filter((index) => orders[index] !== BANK)
    .sort((a, b) => orders[a]! - orders[b]!);
}

function toOrders(answered: readonly number[], length: number): number[] {
  'worklet';
  const orders: number[] = new Array(length).fill(BANK);
  answered.forEach((wordIndex, position) => {
    orders[wordIndex] = position;
  });
  return orders;
}

/** Sends the word at `index` to the bank and closes the gap it leaves */
export function remove(orders: readonly number[], index: number): number[] {
  'worklet';
  return toOrders(
    answeredIndexes(orders).filter((wordIndex) => wordIndex !== index),
    orders.length
  );
}

/** Moves the word at answer position `from` to answer position `to` */
export function reorder(
  orders: readonly number[],
  from: number,
  to: number
): number[] {
  'worklet';
  return toOrders(move(answeredIndexes(orders), from, to), orders.length);
}

/**
 * Returns the place of each word in the answer, by word index.
 * A word in the bank gets { x: 0, y: 0 }.
 */
export function calculateLayout(
  orders: readonly number[],
  widths: readonly number[],
  containerWidth: number,
  wordHeight: number,
  wordGap: number,
  lineGap: number,
  rtl = false
): LayoutPosition[] {
  'worklet';
  const positions: LayoutPosition[] = orders.map(() => ({ x: 0, y: 0 }));
  let line = 0;
  let lineWidth = 0;

  answeredIndexes(orders).forEach((index) => {
    const width = widths[index]!;
    if (lineWidth > 0 && lineWidth + width > containerWidth) {
      line += 1;
      lineWidth = 0;
    }
    positions[index] = {
      x: rtl ? containerWidth - lineWidth - width : lineWidth,
      y: (wordHeight + lineGap) * line + lineGap / 2,
    };
    lineWidth += width + wordGap / 2;
  });

  return positions;
}

/** Returns the place of each word in the bank, and the number of rows */
export function calculateBank(
  widths: readonly number[],
  containerWidth: number,
  rowHeight: number,
  alignment: WordBankAlignment
): { positions: LayoutPosition[]; rows: number } {
  const rows: { indexes: number[]; width: number }[] = [];
  widths.forEach((width, index) => {
    const row = rows[rows.length - 1];
    // Measured widths are rounded to the pixel, so allow for a small excess
    if (row && row.width + width <= containerWidth + 0.5) {
      row.indexes.push(index);
      row.width += width;
    } else {
      rows.push({ indexes: [index], width });
    }
  });

  const positions: LayoutPosition[] = [];
  rows.forEach((row, rowIndex) => {
    const free = Math.max(0, containerWidth - row.width);
    let x = { left: 0, center: free / 2, right: free }[alignment];
    row.indexes.forEach((index) => {
      positions[index] = { x, y: rowIndex * rowHeight };
      x += widths[index]!;
    });
  });

  return { positions, rows: rows.length };
}

/**
 * Returns the orders that spell `target`. A word that is there twice is used
 * twice, and a word that is not in `target` goes to the bank.
 */
export function ordersForTarget(
  words: readonly string[],
  target: readonly string[]
): number[] {
  const used = new Set<number>();
  target.forEach((word) => {
    const index = words.findIndex((w, i) => w === word && !used.has(i));
    if (index !== -1) {
      used.add(index);
    }
  });
  return toOrders([...used], words.length);
}

export function readOrders(offsets: readonly Offset[]): number[] {
  'worklet';
  return offsets.map((offset) => offset.order.value);
}

/** Writes new orders, and the places that follow from them */
export function applyOrders(
  offsets: readonly Offset[],
  orders: readonly number[],
  containerWidth: number,
  wordHeight: number,
  wordGap: number,
  lineGap: number,
  rtl: boolean
) {
  'worklet';
  const positions = calculateLayout(
    orders,
    offsets.map((offset) => offset.width.value),
    containerWidth,
    wordHeight,
    wordGap,
    lineGap,
    rtl
  );
  offsets.forEach((offset, index) => {
    offset.order.value = orders[index]!;
    if (orders[index] !== BANK) {
      offset.x.value = positions[index]!.x;
      offset.y.value = positions[index]!.y;
    }
  });
}
