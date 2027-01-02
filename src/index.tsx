export {
  between,
  calculateLayout,
  lastOrder,
  move,
  remove,
  reorder,
} from './helpers';

export { default as DuoDragDrop } from './components/DuoDragDrop';
export { default as SortableWord } from './components/SortableWord';
export { default as Placeholder } from './components/Placeholder';
export { default as Word } from './components/Word';
export { default as Lines } from './components/Lines';

export type { WordProps } from './components/Word';
export type {
  DropEvent,
  DuoAnimatedStyleWorklet,
  DuoDragDropProps,
  DuoDragDropRef,
  DuoWordAnimatedStyle,
  LayoutPosition,
  OnDropFunction,
  WordBankAlignment,
} from './types';
