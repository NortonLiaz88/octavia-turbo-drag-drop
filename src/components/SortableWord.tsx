import { useEffect, useState, type ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import {
  applyOrders,
  between,
  lastOrder,
  readOrders,
  remove,
  reorder,
} from '../compute/layout';
import type {
  DuoAnimatedStyleWorklet,
  DuoWordAnimatedStyle,
  Offset,
  OnDropFunction,
} from '../types';

export interface SortableWordProps {
  animatedStyleWorklet?: DuoAnimatedStyleWorklet;
  animationDuration: number;
  onDrop?: OnDropFunction;
  offsets: Offset[];
  children: ReactElement;
  index: number;
  /** What a screen reader says for this word */
  label?: string;
  containerWidth: number;
  gesturesDisabled: boolean;
  rtl: boolean;
  linesHeight: number;
  wordHeight: number;
  wordGap: number;
  lineGap: number;
}

export default function SortableWord({
  animatedStyleWorklet,
  offsets,
  index,
  label,
  children,
  containerWidth,
  gesturesDisabled,
  rtl,
  linesHeight,
  wordHeight,
  wordGap,
  lineGap,
  onDrop,
  animationDuration,
}: SortableWordProps) {
  const offset = offsets[index]!;
  const isDragging = useSharedValue(false);
  const isSettling = useSharedValue(false);
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const startOrder = useSharedValue(-1);
  /** The word under the finger that this drag already changed places with */
  const swappedWith = useSharedValue(-1);

  // The dependency arrays below are for the web, where an app can use Reanimated
  // without its Babel plugin. With the plugin they change nothing.
  const [isAnswered, setIsAnswered] = useState(false);
  useAnimatedReaction(
    () => offset.order.value !== -1,
    (answered, previous) => {
      if (answered !== previous) {
        scheduleOnRN(setIsAnswered, answered);
      }
    },
    [offset.order]
  );

  const emitOnDrop = (position: number) => {
    onDrop?.({
      index,
      destination: position === -1 ? 'bank' : 'answered',
      position,
    });
  };

  const setOrders = (orders: number[]) => {
    'worklet';
    applyOrders(
      offsets,
      orders,
      containerWidth,
      wordHeight,
      wordGap,
      lineGap,
      rtl
    );
  };

  const join = () => {
    'worklet';
    const orders = readOrders(offsets);
    orders[index] = lastOrder(orders);
    setOrders(orders);
  };

  const leave = () => {
    'worklet';
    setOrders(remove(readOrders(offsets), index));
  };

  const toggle = () => {
    'worklet';
    isSettling.value = true;
    if (offset.order.value === -1) {
      join();
    } else {
      leave();
    }
    scheduleOnRN(emitOnDrop, offset.order.value);
  };

  const translateX = useDerivedValue(() => {
    if (isDragging.value) {
      return dragX.value;
    }
    return withTiming(
      offset.order.value === -1 ? offset.originalX.value : offset.x.value,
      { duration: animationDuration }
    );
  }, [
    isDragging,
    dragX,
    offset.order,
    offset.originalX,
    offset.x,
    animationDuration,
  ]);

  const translateY = useDerivedValue(() => {
    if (isDragging.value) {
      return dragY.value;
    }
    return withTiming(
      offset.order.value === -1 ? offset.originalY.value : offset.y.value,
      { duration: animationDuration },
      (finished) => {
        if (finished) {
          isSettling.value = false;
        }
      }
    );
  }, [
    isDragging,
    dragY,
    offset.order,
    offset.originalY,
    offset.y,
    isSettling,
    animationDuration,
  ]);

  const pan = usePanGesture({
    enabled: !gesturesDisabled,
    onActivate: () => {
      'worklet';
      // Start from where the word is on screen, even in the middle of a move
      startX.value = translateX.value;
      startY.value = translateY.value;
      dragX.value = startX.value;
      dragY.value = startY.value;
      startOrder.value = offset.order.value;
      swappedWith.value = -1;
      isDragging.value = true;
    },
    onUpdate: ({ translationX, translationY }) => {
      'worklet';
      if (!isDragging.value) {
        return;
      }
      dragX.value = startX.value + translationX;
      dragY.value = startY.value + translationY;

      const centerX = dragX.value + offset.width.value / 2;
      const centerY = dragY.value + wordHeight / 2;

      if (centerY > linesHeight) {
        if (offset.order.value !== -1) {
          leave();
        }
        swappedWith.value = -1;
        return;
      }
      if (offset.order.value === -1) {
        join();
      }

      const over = offsets.findIndex(
        (other, i) =>
          i !== index &&
          other.order.value !== -1 &&
          between(centerX, other.x.value, other.x.value + other.width.value) &&
          between(centerY, other.y.value, other.y.value + wordHeight)
      );
      // After a swap with a wider word the finger can still be over it.
      // Without this check the two would change places on every frame.
      if (over !== -1 && over !== swappedWith.value) {
        setOrders(
          reorder(
            readOrders(offsets),
            offset.order.value,
            offsets[over]!.order.value
          )
        );
      }
      swappedWith.value = over;
    },
    onDeactivate: () => {
      'worklet';
      isSettling.value = true;
      isDragging.value = false;
      if (offset.order.value !== startOrder.value) {
        scheduleOnRN(emitOnDrop, offset.order.value);
      }
    },
  });

  const tap = useTapGesture({
    enabled: !gesturesDisabled,
    onActivate: () => {
      'worklet';
      toggle();
    },
  });

  const gesture = useExclusiveGestures(pan, tap);

  // A drag that is cut off, for example by a change of props, must not leave
  // the word in the air.
  useEffect(() => {
    if (gesturesDisabled) {
      isDragging.value = false;
    }
  }, [gesturesDisabled, isDragging]);

  const animatedStyle = useAnimatedStyle(() => {
    const style: DuoWordAnimatedStyle = {
      position: 'absolute',
      top: 0,
      left: -1,
      zIndex:
        isDragging.value || isSettling.value
          ? 100
          : Math.max(1, offset.order.value),
      width: offset.width.value + 2,
      height: wordHeight,
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
      ],
    };
    return animatedStyleWorklet?.(style, isDragging.value) ?? style;
  }, [
    isDragging,
    isSettling,
    offset.order,
    offset.width,
    wordHeight,
    translateX,
    translateY,
    animatedStyleWorklet,
  ]);

  return (
    <Animated.View style={animatedStyle}>
      <GestureDetector gesture={gesture}>
        <Animated.View
          style={StyleSheet.absoluteFill}
          testID={`word-${index}`}
          accessible
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={{
            selected: isAnswered,
            disabled: gesturesDisabled,
          }}
          accessibilityActions={[{ name: 'activate' }]}
          onAccessibilityAction={() => {
            if (!gesturesDisabled) {
              scheduleOnUI(toggle);
            }
          }}
        >
          {children}
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}
