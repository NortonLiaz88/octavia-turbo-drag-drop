import { useCallback, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  DuoDragDrop,
  Lines,
  Placeholder,
  Word,
  type DropEvent,
  type DuoAnimatedStyleWorklet,
  type DuoDragDropRef,
} from 'react-native-turbo-drag-drop';
import { exercises, type Exercise } from './exercises';
import { color, font } from './theme';

/** Lifts the word off the paper while it is in the hand */
const lift: DuoAnimatedStyleWorklet = (style, isGestureActive) => {
  'worklet';
  return {
    ...style,
    transform: isGestureActive
      ? [...style.transform, { scale: 1.08 }, { rotate: '-4deg' }]
      : style.transform,
  };
};

/** Keeps a word in Arabic from turning the Portuguese around it */
const quote = (word: string) => `\u200E“\u2068${word}\u2069”`;

export default function App() {
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.root}>
        <StatusBar barStyle="dark-content" />
        <Screen />
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

function Screen() {
  const insets = useSafeAreaInsets();
  const [current, setCurrent] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lifts, setLifts] = useState(true);

  return (
    <ScrollView
      contentContainerStyle={[
        styles.page,
        { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 32 },
      ]}
    >
      <View style={styles.tabs} accessibilityRole="tablist">
        {exercises.map(({ tab }, index) => {
          const isSelected = index === current;
          return (
            <Pressable
              key={tab}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              aria-selected={isSelected}
              onPress={() => setCurrent(index)}
              style={[styles.tab, isSelected && styles.tabSelected]}
            >
              <Text
                style={[styles.tabText, isSelected && styles.tabTextSelected]}
              >
                {tab}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Board
        key={current}
        exercise={exercises[current]!}
        isLocked={isLocked}
        lifts={lifts}
      />

      <View style={styles.settings}>
        <Setting
          label="Erguer a palavra ao arrastar"
          value={lifts}
          onChange={setLifts}
        />
        <Setting
          label="Travar as palavras"
          value={isLocked}
          onChange={setIsLocked}
        />
      </View>
    </ScrollView>
  );
}

function Board({
  exercise,
  isLocked,
  lifts,
}: {
  exercise: Exercise;
  isLocked: boolean;
  lifts: boolean;
}) {
  const { question, target, words, rtl } = exercise;
  const board = useRef<DuoDragDropRef>(null);
  const [message, setMessage] = useState(
    'Toque em uma palavra ou arraste até a linha.'
  );
  /** The position of each word when the answer was checked */
  const [checked, setChecked] = useState<number[] | null>(null);
  const [hasAnswer, setHasAnswer] = useState(false);

  const onDrop = useCallback(
    ({ index, destination, position }: DropEvent) => {
      setChecked(null);
      setHasAnswer(board.current!.getAnsweredWords().length > 0);
      setMessage(
        destination === 'bank'
          ? `${quote(words[index]!)} voltou para baixo.`
          : `${quote(words[index]!)} é a palavra ${position + 1} da frase.`
      );
    },
    [words]
  );

  const check = () => {
    const answer = board.current!.getAnsweredWords();
    const right = answer.filter((word, i) => word === target[i]).length;
    setChecked(board.current!.getOffsets());
    if (right === target.length && answer.length === target.length) {
      setMessage('Certo! A frase está completa.');
    } else if (right === answer.length) {
      const missing = target.length - right;
      setMessage(
        missing === 1
          ? 'Até aqui está certo. Falta uma palavra.'
          : `Até aqui está certo. Faltam ${missing} palavras.`
      );
    } else {
      setMessage('As palavras em vermelho estão fora do lugar.');
    }
  };

  const showAnswer = () => {
    board.current!.reorderWords();
    setChecked(null);
    setHasAnswer(true);
    setMessage('Esta é a resposta.');
  };

  const startOver = () => {
    board.current!.setOffsets(words.map(() => -1));
    setChecked(null);
    setHasAnswer(false);
    setMessage('Toque em uma palavra ou arraste até a linha.');
  };

  const renderWord = useCallback(
    (word: string, index: number) => {
      const position = checked?.[index] ?? -1;
      const isCorrect = position !== -1 && target[position] === word;
      const isErrored = position !== -1 && !isCorrect;
      return (
        <Word
          isCorrect={isCorrect}
          isErrored={isErrored}
          containerStyle={[
            styles.word,
            isCorrect && styles.wordCorrect,
            isErrored && styles.wordWrong,
          ]}
          textStyle={styles.wordText}
        />
      );
    },
    [checked, target]
  );

  return (
    <>
      <Text style={styles.question} accessibilityRole="header">
        {question}
      </Text>

      <View style={styles.paper}>
        <DuoDragDrop
          ref={board}
          words={words}
          target={target}
          rtl={rtl}
          wordHeight={48}
          lineHeight={64}
          wordGap={4}
          wordBankOffsetY={14}
          animationDuration={220}
          gesturesDisabled={isLocked}
          animatedStyleWorklet={lifts ? lift : undefined}
          onDrop={onDrop}
          renderWord={renderWord}
          renderLines={(props) => (
            <Lines {...props} renderTopLine={false} lineStyle={styles.line} />
          )}
          renderPlaceholder={({ style }) => (
            <Placeholder style={[style, styles.placeholder]} />
          )}
        />
      </View>

      <Text style={styles.message} accessibilityLiveRegion="polite">
        {message}
      </Text>

      <View style={styles.actions}>
        <Button
          label="Conferir"
          onPress={check}
          disabled={!hasAnswer}
          primary
        />
        {hasAnswer ? (
          <Button label="Recomeçar" onPress={startOver} />
        ) : (
          <Button label="Mostrar a resposta" onPress={showAnswer} />
        )}
      </View>
    </>
  );
}

function Button({
  label,
  onPress,
  disabled = false,
  primary = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary && styles.buttonPrimary,
        primary && pressed && styles.buttonPressed,
        disabled && styles.buttonDisabled,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          primary && styles.buttonTextPrimary,
          disabled && styles.buttonTextDisabled,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function Setting({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.setting}>
      <Text style={styles.settingText}>{label}</Text>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        trackColor={{ false: '#8A93B2', true: color.green }}
        thumbColor={color.paper}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.mint },
  page: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },

  tabs: { flexDirection: 'row', gap: 4, marginLeft: -14 },
  tab: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 24,
  },
  tabSelected: { backgroundColor: color.ink },
  tabText: { fontFamily: font.bold, fontSize: 17, color: color.ink },
  tabTextSelected: { color: color.paper },

  question: {
    marginTop: 28,
    fontFamily: font.black,
    fontSize: 31,
    lineHeight: 34,
    letterSpacing: -0.6,
    color: color.ink,
  },

  // The paper goes to the edges of the phone, like a page of a notebook
  paper: {
    marginTop: 20,
    marginHorizontal: -20,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
    backgroundColor: color.paper,
  },
  line: { borderBottomWidth: 2, borderBottomColor: color.edge },
  placeholder: { backgroundColor: color.mint, borderRadius: 14 },
  word: {
    backgroundColor: color.paper,
    borderColor: color.ink,
    borderRadius: 14,
    paddingHorizontal: 13,
  },
  wordCorrect: { backgroundColor: color.green, borderColor: color.green },
  wordWrong: { backgroundColor: color.wrong, borderColor: color.wrong },
  wordText: { fontFamily: font.bold, fontSize: 19, color: color.ink },

  message: {
    marginTop: 18,
    minHeight: 48,
    fontFamily: font.semiBold,
    fontSize: 17,
    lineHeight: 24,
    color: color.text,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  button: {
    minHeight: 54,
    justifyContent: 'center',
    paddingHorizontal: 22,
    borderRadius: 27,
  },
  buttonPrimary: { backgroundColor: color.green },
  buttonPressed: { backgroundColor: color.deep },
  buttonDisabled: { backgroundColor: color.edge },
  buttonText: { fontFamily: font.bold, fontSize: 18, color: color.green },
  buttonTextPrimary: { color: color.paper },
  buttonTextDisabled: { color: color.text },

  settings: {
    marginTop: 32,
    paddingTop: 12,
    borderTopWidth: 2,
    borderTopColor: color.edge,
  },
  setting: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  settingText: {
    flexShrink: 1,
    fontFamily: font.semiBold,
    fontSize: 17,
    color: color.ink,
  },
});
