import type { ReactElement } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

export type DuoWordAnimatedStyle = {
  position: 'absolute';
  top: number;
  left: number;
  zIndex: number;
  width: number;
  height: number;
  transform: [{ translateX: number }, { translateY: number }];
};

/** Must be a worklet. Return the style to apply to the word on this frame. */
export type DuoAnimatedStyleWorklet = (
  style: DuoWordAnimatedStyle,
  isGestureActive: boolean
) => ViewStyle;

export type DropEvent = {
  /** Index of the word in `words` */
  index: number;
  destination: 'answered' | 'bank';
  /** Position in the answer, or -1 in the bank */
  position: number;
};

export type OnDropFunction = (event: DropEvent) => void;

export type LayoutPosition = { x: number; y: number };

export type WordBankAlignment = 'center' | 'left' | 'right';

export type PlaceholderStyle = {
  position: 'absolute';
  height: number;
  top: number;
  left: number;
  width: number;
};

/** Live state of one word, shared with the UI thread */
export type Offset = {
  /** Position in the answer, or -1 while the word is in the bank */
  order: SharedValue<number>;
  width: SharedValue<number>;
  /** Place in the answer */
  x: SharedValue<number>;
  y: SharedValue<number>;
  /** Place in the bank */
  originalX: SharedValue<number>;
  originalY: SharedValue<number>;
};

export interface DuoDragDropProps {
  /** The correct answer, in order. Used by `reorderWords()` */
  target?: string[];
  /** The words to show. A different list starts over, with every word in the bank */
  words: string[];
  /** Renders the words again when this value changes */
  extraData?: unknown;
  /** Height of a word. Default: 45 */
  wordHeight?: number;
  /** Gap between words. Default: 4 */
  wordGap?: number;
  /** Height of a line of the answer. Default: wordHeight * 1.2 */
  lineHeight?: number;
  /** Space between the answer and the bank. Default: 20 */
  wordBankOffsetY?: number;
  /** Lays out the answer from right to left. Default: false */
  rtl?: boolean;
  /** Turns tap and drag off. Default: false */
  gesturesDisabled?: boolean;
  /** Alignment of the words in the bank. Default: 'center' */
  wordBankAlignment?: WordBankAlignment;
  /** Replaces the default Word */
  renderWord?: (word: string, index: number) => ReactElement;
  /** Replaces the default Lines */
  renderLines?: (props: {
    numLines: number;
    containerHeight: number;
    lineHeight: number;
  }) => ReactElement;
  /** Replaces the default Placeholder. `null` shows none */
  renderPlaceholder?:
    | ((props: { style: StyleProp<ViewStyle> }) => ReactElement)
    | null;
  /** Changes how a word looks while it moves. Must be a worklet */
  animatedStyleWorklet?: DuoAnimatedStyleWorklet;
  /** Duration of the move, in milliseconds. Default: 150 */
  animationDuration?: number;
  /** Called with `true` once the words are measured and in place */
  onReady?: (ready: boolean) => void;
  /** Called when a tap or a drag changes the answer */
  onDrop?: OnDropFunction;
  /** Called when the total height changes */
  onHeightChange?: (height: number) => void;
  /** Words to show in the highlight colour. `*word*` does the same inline */
  wordsOfKnowledge?: string[];
}

export type DuoDragDropRef = {
  /** The words in the answer, in order, and the words still in the bank */
  getWords(): { answered: string[]; bank: string[] };
  /** The words in the answer, in order */
  getAnsweredWords(): string[];
  /**
   * The position of each word in the answer, by word index. -1 is the bank.
   *
   * ["hello", "world", "foo"] -> [1, -1, 0] means the answer is "foo hello"
   */
  getOffsets(): number[];
  /** Moves the words to new positions */
  setOffsets(newOffsets: number[]): void;
  /** Moves the words to the order in `target` */
  reorderWords(): void;
  /** @deprecated Same as `reorderWords` */
  reorderOneWord(): void;
  /** @deprecated Same as `reorderWords` */
  reorderWordsTwice(): void;
};
