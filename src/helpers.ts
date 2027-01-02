import NativeModule from './nativeModule';
import * as layout from './compute/layout';
import type { LayoutPosition } from './types';

/** Returns a copy of `input` with the item at `from` moved to `to` */
export function move(input: number[], from: number, to: number): number[] {
  return (
    NativeModule?.move(input, from, to).result ?? layout.move(input, from, to)
  );
}

/** Returns true if `value` is within `min` and `max` */
export function between(
  value: number,
  min: number,
  max: number,
  inclusive = true
): boolean {
  return (
    NativeModule?.between(value, min, max, inclusive) ??
    layout.between(value, min, max, inclusive)
  );
}

/** Returns the position that the next word of the answer gets */
export function lastOrder(orders: number[]): number {
  return NativeModule?.lastOrder(orders) ?? layout.lastOrder(orders);
}

/** Sends the word at `index` to the bank (-1) and closes the gap it leaves */
export function remove(orders: number[], index: number): number[] {
  return (
    NativeModule?.remove(orders, index).result ?? layout.remove(orders, index)
  );
}

/** Moves the word at answer position `from` to answer position `to` */
export function reorder(orders: number[], from: number, to: number): number[] {
  return (
    NativeModule?.reorder(orders, from, to).result ??
    layout.reorder(orders, from, to)
  );
}

/** Returns the place of each word in the answer, by word index */
export function calculateLayout(
  orders: number[],
  widths: number[],
  containerWidth: number,
  wordHeight: number,
  wordGap: number,
  lineGap: number,
  rtl = false
): LayoutPosition[] {
  return (
    NativeModule?.calculateLayout(
      orders,
      widths,
      containerWidth,
      wordHeight,
      wordGap,
      lineGap,
      rtl
    ).result ??
    layout.calculateLayout(
      orders,
      widths,
      containerWidth,
      wordHeight,
      wordGap,
      lineGap,
      rtl
    )
  );
}
