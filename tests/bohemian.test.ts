import { describe, expect, it } from 'vitest';
import { hessenberg, hqr, matrix, random, randomFamily, sample, type Matrix } from '@/lib/bohemian';

function load(rows: number[][]): Matrix {
  const m = matrix(rows.length);
  rows.forEach((row, i) => row.forEach((v, j) => { m.a[(i + 1) * m.stride + j + 1] = v; }));
  return m;
}

function eigenvalues(rows: number[][], reduce = false) {
  const m = load(rows);
  if (reduce) hessenberg(m);
  const re = new Float64Array(rows.length);
  const im = new Float64Array(rows.length);
  const found = hqr(m, re, im);
  return Array.from({ length: found }, (_, i) => [re[i], im[i]] as const)
    .sort((p, q) => p[0] - q[0] || p[1] - q[1]);
}

function expectClose(got: (readonly [number, number])[], want: [number, number][]) {
  expect(got).toHaveLength(want.length);
  want.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  got.forEach(([x, y], i) => {
    expect(x).toBeCloseTo(want[i][0], 9);
    expect(y).toBeCloseTo(want[i][1], 9);
  });
}

describe('hqr', () => {
  it('finds the real eigenvalues of a triangular matrix', () => {
    expectClose(eigenvalues([[2, 1, 5], [0, -3, 4], [0, 0, 7]]), [[2, 0], [-3, 0], [7, 0]]);
  });

  it('finds the conjugate pair of a rotation', () => {
    expectClose(eigenvalues([[0, -1], [1, 0]]), [[0, 1], [0, -1]]);
  });

  it('finds the roots of a polynomial from its companion matrix', () => {
    // (x - 1)(x - 2)(x - 3)(x^2 + 1) = x^5 - 6x^4 + 12x^3 - 12x^2 + 11x - 6
    const c = [-6, 12, -12, 11, -6];
    const rows = [c.map((v) => -v), [1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 0]];
    expectClose(eigenvalues(rows), [[1, 0], [2, 0], [3, 0], [0, 1], [0, -1]]);
  });

  it('finds the eigenvalues of a full matrix after the Hessenberg reduction', () => {
    // no special structure: check the spectrum against the trace and the determinant
    const rows = [[3, 3, 1, -2], [1, 3, 1, -1], [1, 2, 4, -1], [3, 3, 3, 0]];
    const got = eigenvalues(rows, true);
    const sum = got.reduce((t, [x]) => t + x, 0);
    expect(sum).toBeCloseTo(10, 9); // the trace
    const det = (m: number[][]): number => m.length === 1 ? m[0][0]
      : m[0].reduce((t, v, j) => t + (j % 2 ? -1 : 1) * v * det(m.slice(1).map((r) => r.filter((_, k) => k !== j))), 0);
    // the product of the eigenvalues (all real here, or conjugate pairs) is the determinant
    const prod = got.reduce(([a, b], [x, y]) => [a * x - b * y, a * y + b * x], [1, 0]);
    expect(prod[0]).toBeCloseTo(det(rows), 8);
    expect(prod[1]).toBeCloseTo(0, 8);
  });

  it('gives conjugate-symmetric spectra for every random family, with trace preserved', () => {
    const rand = random(7);
    const m = matrix(32);
    const re = new Float64Array(32);
    const im = new Float64Array(32);
    for (let f = 0; f < 40; f++) {
      const family = randomFamily(rand);
      for (let k = 0; k < 20; k++) {
        const seed = rand();
        // the trace, from a second fill of the same matrix
        const copy = matrix(32);
        copy.n = family.n; copy.stride = family.n + 1;
        family.fill(copy, random(seed * 1e9));
        let trace = 0;
        for (let i = 1; i <= family.n; i++) trace += copy.a[i * copy.stride + i];

        const found = sample(family, m, random(seed * 1e9), re, im);
        expect(found).toBe(family.n);
        let sum = 0, imSum = 0;
        for (let i = 0; i < found; i++) { sum += re[i]; imSum += im[i]; }
        expect(sum).toBeCloseTo(trace, 6);
        expect(imSum).toBeCloseTo(0, 6);
      }
    }
  });
});
