import {
  Fragment,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
  type Ref,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { makeMutable } from 'react-native-reanimated';
import { scheduleOnUI } from 'react-native-worklets';
import SortableWord from './SortableWord';
import Word from './Word';
import Placeholder from './Placeholder';
import Lines from './Lines';
import WordContext from './WordContext';
import { MeasureWords } from './MeasureWords';
import {
  applyOrders,
  calculateBank,
  ordersForTarget,
  readOrders,
} from '../compute/layout';
import { plainText } from '../utils/plainText';
import type {
  DuoDragDropProps,
  DuoDragDropRef,
  Offset,
  PlaceholderStyle,
} from '../types';

type Props = DuoDragDropProps & { ref?: Ref<DuoDragDropRef> };

/**
 * A change in any of these means that the words must be measured again, so it
 * mounts a new board.
 */
export default function DuoDragDrop(props: Props) {
  const { words, wordGap, wordHeight } = props;
  return (
    <Board key={JSON.stringify([words, wordGap, wordHeight])} {...props} />
  );
}

const createOffset = (): Offset => ({
  order: makeMutable(-1),
  width: makeMutable(0),
  x: makeMutable(0),
  y: makeMutable(0),
  originalX: makeMutable(0),
  originalY: makeMutable(0),
});

function Board({
  ref,
  target,
  words,
  extraData,
  renderWord,
  renderLines,
  renderPlaceholder,
  rtl = false,
  gesturesDisabled = false,
  wordBankAlignment = 'center',
  wordGap = 4,
  wordBankOffsetY = 20,
  wordHeight = 45,
  lineHeight = wordHeight * 1.2,
  animatedStyleWorklet,
  animationDuration = 150,
  onReady,
  onDrop,
  wordsOfKnowledge,
  onHeightChange,
}: Props) {
  const lineGap = lineHeight - wordHeight;
  const [offsets] = useState(() => words.map(createOffset));
  const [widths, setWidths] = useState<number[] | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const ready = containerWidth > 0 && (words.length === 0 || widths !== null);

  const wordElements = useMemo(
    () =>
      words.map((word, index) => (
        <WordContext.Provider
          key={index}
          value={{ wordHeight, wordGap, text: word, wordsOfKnowledge }}
        >
          {renderWord?.(word, index) ?? <Word />}
        </WordContext.Provider>
      )),
    // `extraData` is here for a caller to force a new render of the words
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [words, wordHeight, wordGap, wordsOfKnowledge, renderWord, extraData]
  );

  const bank = useMemo(
    () =>
      calculateBank(
        widths ?? [],
        containerWidth,
        wordHeight + wordGap * 2,
        wordBankAlignment
      ),
    [widths, containerWidth, wordHeight, wordGap, wordBankAlignment]
  );

  // A different order of the words can need one more line than the bank does
  const numLines = bank.rows < 3 ? bank.rows + 1 : bank.rows;
  const linesHeight = numLines * lineHeight;
  const bankTop = linesHeight + wordBankOffsetY * 2;
  const bankHeight =
    bank.rows * (wordHeight + wordGap * 2) + wordBankOffsetY * 2;
  const height = linesHeight + bankHeight;

  useEffect(() => {
    if (!ready || !widths) {
      return;
    }
    const { positions } = bank;
    scheduleOnUI(() => {
      'worklet';
      offsets.forEach((offset, index) => {
        offset.width.value = widths[index]!;
        offset.originalX.value = positions[index]!.x;
        offset.originalY.value = positions[index]!.y + bankTop;
      });
      applyOrders(
        offsets,
        readOrders(offsets),
        containerWidth,
        wordHeight,
        wordGap,
        lineGap,
        rtl
      );
    });
  }, [
    ready,
    widths,
    bank,
    bankTop,
    offsets,
    containerWidth,
    wordHeight,
    wordGap,
    lineGap,
    rtl,
  ]);

  useEffect(() => {
    onReady?.(ready);
  }, [ready, onReady]);

  useEffect(() => {
    if (ready) {
      onHeightChange?.(height);
    }
  }, [ready, height, onHeightChange]);

  useImperativeHandle(ref, () => {
    const setOffsets = (orders: number[]) => {
      scheduleOnUI(
        applyOrders,
        offsets,
        orders,
        containerWidth,
        wordHeight,
        wordGap,
        lineGap,
        rtl
      );
    };
    const reorderWords = () =>
      setOffsets(ordersForTarget(words, target ?? words));
    const getWords = () => {
      const orders = readOrders(offsets);
      const answered: string[] = [];
      const inBank: string[] = [];
      words.forEach((word, index) => {
        const order = orders[index]!;
        if (order === -1) {
          inBank.push(word);
        } else {
          answered[order] = word;
        }
      });
      return { answered, bank: inBank };
    };
    return {
      getWords,
      getAnsweredWords: () => getWords().answered,
      getOffsets: () => readOrders(offsets),
      setOffsets,
      reorderWords,
      reorderOneWord: reorderWords,
      reorderWordsTwice: reorderWords,
    };
  }, [
    offsets,
    words,
    target,
    containerWidth,
    wordHeight,
    wordGap,
    lineGap,
    rtl,
  ]);

  const PlaceholderComponent = renderPlaceholder ?? Placeholder;
  const LinesComponent = renderLines ?? Lines;

  return (
    <View
      onLayout={({ nativeEvent }) =>
        setContainerWidth(nativeEvent.layout.width)
      }
      testID="duo-drag-drop"
    >
      {!ready ? (
        <MeasureWords onMeasure={setWidths}>{wordElements}</MeasureWords>
      ) : (
        <>
          <LinesComponent
            numLines={numLines}
            containerHeight={linesHeight}
            lineHeight={lineHeight}
          />
          <View style={{ height: bankHeight }} />
          {renderPlaceholder !== null &&
            bank.positions.map(({ x, y }, index) => {
              const style: PlaceholderStyle = {
                position: 'absolute',
                height: wordHeight,
                top: y + bankTop,
                left: x + wordGap,
                width: widths![index]! - wordGap * 2,
              };
              return (
                <Fragment key={index}>
                  <PlaceholderComponent style={style} />
                </Fragment>
              );
            })}
          <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
            {wordElements.map((child, index) => (
              <SortableWord
                key={index}
                label={plainText(words[index]!)}
                offsets={offsets}
                index={index}
                rtl={rtl}
                containerWidth={containerWidth}
                gesturesDisabled={gesturesDisabled}
                linesHeight={linesHeight}
                lineGap={lineGap}
                wordHeight={wordHeight}
                wordGap={wordGap}
                animatedStyleWorklet={animatedStyleWorklet}
                animationDuration={animationDuration}
                onDrop={onDrop}
              >
                {child}
              </SortableWord>
            ))}
          </View>
        </>
      )}
    </View>
  );
}
