import { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import WordContext from './WordContext';
import { colors } from '../utils/colors';
import { plainText } from '../utils/plainText';

export interface WordProps {
  containerStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  /** Shows the word as wrong */
  isErrored?: boolean;
  /** Shows the word as correct */
  isCorrect?: boolean;
  /** Text colour of a highlighted word */
  highlightColor?: string;
  testID?: string;
}

export default function Word({
  containerStyle,
  textStyle,
  isErrored,
  isCorrect,
  highlightColor = colors.highlight,
  testID,
}: WordProps) {
  const { wordHeight, text, wordGap, wordsOfKnowledge } =
    useContext(WordContext);

  const label = plainText(text);
  const isHighlighted = label !== text || wordsOfKnowledge?.includes(label);

  return (
    <View
      testID={testID}
      style={[
        styles.container,
        {
          height: wordHeight,
          marginHorizontal: wordGap,
          marginBottom: wordGap * 2,
        },
        isCorrect && styles.correct,
        isErrored && styles.wrong,
        containerStyle,
      ]}
    >
      <Text
        style={[
          styles.text,
          textStyle,
          isHighlighted && { color: highlightColor },
          (isCorrect || isErrored) && styles.resultText,
        ]}
        allowFontScaling={false}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.word,
    borderColor: colors.line,
    borderWidth: 2,
    borderRadius: 8,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  correct: { backgroundColor: colors.correct, borderColor: colors.correct },
  wrong: { backgroundColor: colors.wrong, borderColor: colors.wrong },
  text: {
    fontSize: 16,
    color: colors.text,
  },
  resultText: { color: colors.onResult },
});
