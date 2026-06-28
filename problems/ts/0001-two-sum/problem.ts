import type { TsProblem } from '../../../src/types.ts';

export const problem: TsProblem<[number[], number], number[]> = {
  id: '0001',
  title: 'Two Sum 兩數之和',
  difficulty: 'easy',

  // ─────────────── 題目區 ───────────────
  description: `
給定一個整數陣列 nums 與一個目標值 target，
請回傳兩個數字的「索引」，使其相加等於 target。
可假設每組輸入恰有一組解，且同一元素不可重複使用。
回傳的索引請由小到大排列，例如 [0, 1]。
`,

  // ─────────────── 書寫區（在這裡作答） ───────────────
  solution(nums: number[], target: number): number[] {
    const seen = new Map<number, number>(); // 值 -> 索引
    for (let i = 0; i < nums.length; i++) {
      const need = target - nums[i]!;
      if (seen.has(need)) return [seen.get(need)!, i];
      seen.set(nums[i]!, i);
    }
    return [];
  },

  // ─────────────── 測例生成區塊（測試用例） ───────────────
  cases: [
    { name: '基本情況', input: [[2, 7, 11, 15], 9], expected: [0, 1] },
    { name: '解在中後段', input: [[3, 2, 4], 6], expected: [1, 2] },
    { name: '相同數字', input: [[3, 3], 6], expected: [0, 1] },
    { name: '含負數', input: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
  ],
};
