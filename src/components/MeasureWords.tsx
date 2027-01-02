import { useRef, type ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';

interface MeasureWordsProps {
  children: ReactElement[];
  onMeasure(widths: number[]): void;
}

/** Renders the words out of sight, to find out how wide each one is */
export function MeasureWords({ children, onMeasure }: MeasureWordsProps) {
  const widths = useRef(new Map<number, number>());

  return (
    <View
      style={styles.container}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
    >
      {children.map((child, index) => (
        <View
          key={index}
          testID={`measure-${index}`}
          onLayout={({ nativeEvent }) => {
            widths.current.set(index, nativeEvent.layout.width);
            if (widths.current.size === children.length) {
              onMeasure(children.map((_, i) => widths.current.get(i)!));
            }
          }}
        >
          {child}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    opacity: 0,
  },
});
