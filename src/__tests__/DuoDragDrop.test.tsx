import { createRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  DuoDragDrop,
  type DuoDragDropProps,
  type DuoDragDropRef,
} from 'react-native-turbo-drag-drop';

const words = ['manhã', 'café', 'tomo', 'Eu'];
const target = ['Eu', 'tomo', 'café'];

const layout = (width: number) => ({
  nativeEvent: { layout: { x: 0, y: 0, width, height: 48 } },
});

const flush = () => act(async () => jest.advanceTimersByTime(500));

async function setup(props: Partial<DuoDragDropProps> = {}) {
  const ref = createRef<DuoDragDropRef>();
  const ui = (more: Partial<DuoDragDropProps> = {}) => (
    <GestureHandlerRootView>
      <DuoDragDrop
        ref={ref}
        words={words}
        target={target}
        {...props}
        {...more}
      />
    </GestureHandlerRootView>
  );
  const view = render(ui());
  await measure((props.words ?? words).length);
  return {
    ref,
    rerender: (next: Partial<DuoDragDropProps>) => view.rerender(ui(next)),
  };
}

async function measure(count: number) {
  fireEvent(screen.getByTestId('duo-drag-drop'), 'layout', layout(200));
  for (let i = 0; i < count; i++) {
    fireEvent(
      screen.getByTestId(`measure-${i}`, { includeHiddenElements: true }),
      'layout',
      layout(60)
    );
  }
  await flush();
}

const activate = async (name: string) => {
  fireEvent(screen.getByRole('button', { name }), 'accessibilityAction', {
    nativeEvent: { actionName: 'activate' },
  });
  await flush();
};

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it('starts with every word in the bank, and says when it is ready', async () => {
  const onReady = jest.fn();
  const { ref } = await setup({ onReady });
  expect(onReady.mock.calls).toEqual([[false], [true]]);
  expect(ref.current!.getWords()).toEqual({ answered: [], bank: words });
});

it('moves a word to the answer and back, and reports each move', async () => {
  const onDrop = jest.fn();
  const { ref } = await setup({ onDrop });

  await activate('Eu');
  await activate('café');
  expect(ref.current!.getAnsweredWords()).toEqual(['Eu', 'café']);
  expect(screen.getByRole('button', { name: 'Eu' })).toBeSelected();

  await activate('Eu');
  expect(ref.current!.getOffsets()).toEqual([-1, 0, -1, -1]);
  expect(onDrop.mock.calls.map(([event]) => event)).toEqual([
    { index: 3, destination: 'answered', position: 0 },
    { index: 1, destination: 'answered', position: 1 },
    { index: 3, destination: 'bank', position: -1 },
  ]);
});

it('spells the target', async () => {
  const { ref } = await setup();
  act(() => ref.current!.reorderWords());
  await flush();
  expect(ref.current!.getWords()).toEqual({
    answered: target,
    bank: ['manhã'],
  });
});

it('applies the orders that it is given', async () => {
  const { ref } = await setup();
  act(() => ref.current!.setOffsets([1, 0, -1, -1]));
  await flush();
  expect(ref.current!.getAnsweredWords()).toEqual(['café', 'manhã']);
});

it('ignores the words while gestures are disabled', async () => {
  const { ref } = await setup({ gesturesDisabled: true });
  await activate('Eu');
  expect(ref.current!.getAnsweredWords()).toEqual([]);
});

it('starts over with a list of another length', async () => {
  const { ref, rerender } = await setup();
  await activate('Eu');
  rerender({ words: ['um', 'dois'] });
  await measure(2);
  expect(ref.current!.getWords()).toEqual({
    answered: [],
    bank: ['um', 'dois'],
  });
});

it('keeps the answer when the width changes', async () => {
  const { ref } = await setup();
  await activate('Eu');
  fireEvent(screen.getByTestId('duo-drag-drop'), 'layout', layout(120));
  await flush();
  expect(ref.current!.getAnsweredWords()).toEqual(['Eu']);
});

it('reads a marked word without the marks', async () => {
  await setup({ words: ['*café*', 'a*b'], target: [] });
  expect(screen.getByRole('button', { name: 'café' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'a*b' })).toBeTruthy();
});
