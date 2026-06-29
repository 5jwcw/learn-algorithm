import type { TsCase } from '../../../../../../src/types.ts';

// 測例生成區塊：一題可配置多筆測例，每筆的 input 會依序展開為 solution 的引數，
// 回傳值與 expected 由 deepEqual 比對（順序敏感）。
export const cases: TsCase<[number[], number], number[]>[] = [
  { name: '基本情況', input: [[2, 7, 11, 15], 9], expected: [0, 1] },
  { name: '解在中後段', input: [[3, 2, 4], 6], expected: [1, 2] },
  { name: '相同數字', input: [[3, 3], 6], expected: [0, 1] },
  { name: '含負數', input: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
];
