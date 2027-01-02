# react-native-turbo-drag-drop

Words that people drag, or tap, into a sentence. For iOS, Android and the web.

A version of [react-native-duo-drag-drop](https://github.com/jamsch/react-native-duo-drag-drop) for the New Architecture of React Native, Reanimated 4 and Gesture Handler 3.

## Install

```sh
npm install react-native-turbo-drag-drop react-native-gesture-handler react-native-reanimated react-native-worklets
```

Follow the setup of [Reanimated](https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/getting-started/) and [Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/docs/fundamentals/installation), then build the app again.

| Version | React Native          | Reanimated | Gesture Handler |
| ------- | --------------------- | ---------- | --------------- |
| 2.x     | 0.83 or later         | 4          | 3               |
| 1.0.1   | 0.79, New Architecture | 3          | 2               |
| 0.1.x   | 0.72, old architecture | 3          | 2               |

Version 2 is developed and tested with React Native 0.89.

## Use

```tsx
import { useRef } from 'react';
import { Button } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { DuoDragDrop, type DuoDragDropRef } from 'react-native-turbo-drag-drop';

const words = ['coffee', 'I', 'tea', 'drink'];
const target = ['I', 'drink', 'coffee'];

export function Exercise() {
  const board = useRef<DuoDragDropRef>(null);

  return (
    <GestureHandlerRootView>
      <DuoDragDrop
        ref={board}
        words={words}
        target={target}
        onDrop={({ index, destination, position }) => {
          console.log(words[index], destination, position);
        }}
      />
      <Button
        title="Check"
        onPress={() => console.log(board.current?.getAnsweredWords())}
      />
    </GestureHandlerRootView>
  );
}
```

### Props

Only `words` is required.

| Prop                   | Default            | What it does                                                          |
| ---------------------- | ------------------ | --------------------------------------------------------------------- |
| `words`                |                    | The words to show. A different list starts over                       |
| `target`               |                    | The correct answer, in order. Used by `reorderWords()`                |
| `onDrop`               |                    | Called with `{ index, destination, position }` when the answer changes |
| `onReady`              |                    | Called with `true` once the words are in place                        |
| `onHeightChange`       |                    | Called when the total height changes                                  |
| `rtl`                  | `false`            | Lays out the answer from right to left                                |
| `gesturesDisabled`     | `false`            | Turns tap and drag off                                                |
| `wordHeight`           | `45`               | Height of a word                                                      |
| `wordGap`              | `4`                | Gap between words                                                     |
| `lineHeight`           | `wordHeight * 1.2` | Height of a line of the answer                                        |
| `wordBankOffsetY`      | `20`               | Space between the answer and the bank                                 |
| `wordBankAlignment`    | `'center'`         | `'left'`, `'center'` or `'right'`                                     |
| `wordsOfKnowledge`     |                    | Words to highlight. `*word*` does the same inline                     |
| `animationDuration`    | `150`              | Duration of a move, in milliseconds                                   |
| `animatedStyleWorklet` |                    | Changes how a word looks while it moves                               |
| `renderWord`           | `Word`             | Replaces the look of a word                                           |
| `renderLines`          | `Lines`            | Replaces the lines of the answer                                      |
| `renderPlaceholder`    | `Placeholder`      | Replaces the mark that a word leaves in the bank. `null` shows none    |
| `extraData`            |                    | Renders the words again when it changes                               |

### Ref

| Method               | What it does                                               |
| -------------------- | ---------------------------------------------------------- |
| `getAnsweredWords()` | The words in the answer, in order                          |
| `getWords()`         | `{ answered, bank }`                                       |
| `getOffsets()`       | The position of each word by word index. `-1` is the bank  |
| `setOffsets(orders)` | Moves the words to new positions                           |
| `reorderWords()`     | Moves the words to the order in `target`                   |

### Helpers

`move`, `between`, `lastOrder`, `remove`, `reorder` and `calculateLayout` are the maths of the layout on plain arrays. They run in Kotlin on Android and in C++ on iOS, and in JavaScript where the native code is not there, such as on the web or in a test.

The gestures do not use the native version. They run the same maths on the UI thread, without leaving JavaScript.

## From 1.x to 2.0

- It needs React Native 0.83, Reanimated 4, Worklets and Gesture Handler 3.
- `Word` has dark text by default. It was white on a light background. `textStyle` now sets the colour too.
- `isCorrect` and `isErrored` now paint the word green or red. `containerStyle` can change that.
- An asterisk is only removed when it surrounds the whole word, so `a*b` stays as it is.
- `remove` and `reorder` return one order for each word, with `-1` for the bank. `calculateLayout` returns one place for each word. In 1.0.1 it returned `undefined`.
- `multiply` and `measureWords` are gone.
- `reorderOneWord` and `reorderWordsTwice` still work, and do the same as `reorderWords`.

## Example

```sh
yarn
yarn example android # or ios, or web
```

## Contributing

See the [contributing guide](CONTRIBUTING.md).

## License

MIT
