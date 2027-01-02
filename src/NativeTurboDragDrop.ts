import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export type NativePosition = {
  x: number;
  y: number;
};

export interface Spec extends TurboModule {
  move(input: number[], from: number, to: number): { result: number[] };
  between(value: number, min: number, max: number, inclusive: boolean): boolean;
  lastOrder(orders: number[]): number;
  remove(orders: number[], index: number): { result: number[] };
  reorder(orders: number[], from: number, to: number): { result: number[] };
  calculateLayout(
    orders: number[],
    widths: number[],
    containerWidth: number,
    wordHeight: number,
    wordGap: number,
    lineGap: number,
    rtl: boolean
  ): { result: NativePosition[] };
}

// `get`, and not `getEnforcing`: without the native code, such as in Expo Go or
// in a test, the library uses its JavaScript version of the same functions.
export default TurboModuleRegistry.get<Spec>('TurboDragDrop');
