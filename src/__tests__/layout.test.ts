import {
  between,
  calculateBank,
  calculateLayout,
  lastOrder,
  move,
  ordersForTarget,
  remove,
  reorder,
} from '../compute/layout';

describe('orders', () => {
  it('moves an item, and ignores an index that is not there', () => {
    expect(move([0, 1, 2, 3], 1, 3)).toEqual([0, 2, 3, 1]);
    expect(move([0, 1, 2], 2, 0)).toEqual([2, 0, 1]);
    expect(move([0, 1], -1, 0)).toEqual([0, 1]);
    expect(move([0, 1], 0, 2)).toEqual([0, 1]);
  });

  it('counts the answered words', () => {
    expect(lastOrder([-1, 0, 1, -1])).toBe(2);
    expect(lastOrder([])).toBe(0);
  });

  it('closes the gap when a word goes back to the bank', () => {
    expect(remove([0, 1, 2, 3], 1)).toEqual([0, -1, 1, 2]);
    expect(remove([2, -1, 0, 1], 2)).toEqual([1, -1, -1, 0]);
  });

  it('changes the order of the answer, not of the words', () => {
    // the answer is "c a b"; its first word goes last: "a b c"
    expect(reorder([1, 2, 0, -1], 0, 2)).toEqual([0, 1, 2, -1]);
  });

  it('includes the limits only when asked', () => {
    expect(between(5, 5, 10)).toBe(true);
    expect(between(5, 5, 10, false)).toBe(false);
  });

  it('spells the target, with repeated and unused words', () => {
    expect(ordersForTarget(['a', 'b', 'a', 'x'], ['a', 'a', 'b'])).toEqual([
      0, 2, 1, -1,
    ]);
  });
});

describe('calculateLayout', () => {
  const layout = (orders: number[], widths: number[], rtl = false) =>
    calculateLayout(orders, widths, 100, 40, 4, 10, rtl);

  it('puts words side by side in answer order', () => {
    expect(layout([1, -1, 0], [30, 50, 20])).toEqual([
      { x: 22, y: 5 },
      { x: 0, y: 0 },
      { x: 0, y: 5 },
    ]);
  });

  it('breaks the line when a word does not fit', () => {
    expect(layout([0, 1, 2], [60, 60, 30])).toEqual([
      { x: 0, y: 5 },
      { x: 0, y: 55 },
      { x: 62, y: 55 },
    ]);
  });

  it('fills a line to its exact width', () => {
    expect(layout([0, 1], [48, 50])[1]).toEqual({ x: 50, y: 5 });
  });

  it('leaves no empty line before a word wider than the line', () => {
    expect(layout([0], [150])[0]).toEqual({ x: 0, y: 5 });
  });

  it('starts from the right in rtl', () => {
    expect(layout([0, 1, 2], [30, 20, 70], true)).toEqual([
      { x: 70, y: 5 },
      { x: 48, y: 5 },
      { x: 30, y: 55 },
    ]);
  });
});

describe('calculateBank', () => {
  it('wraps and aligns each row', () => {
    expect(calculateBank([60, 30, 50], 100, 48, 'center')).toEqual({
      rows: 2,
      positions: [
        { x: 5, y: 0 },
        { x: 65, y: 0 },
        { x: 25, y: 48 },
      ],
    });
    expect(calculateBank([60], 100, 48, 'left').positions[0]!.x).toBe(0);
    expect(calculateBank([60], 100, 48, 'right').positions[0]!.x).toBe(40);
  });

  it('has no rows without words', () => {
    expect(calculateBank([], 100, 48, 'center').rows).toBe(0);
  });
});
