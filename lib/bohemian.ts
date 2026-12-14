/**
 * Bohemian matrices: matrices whose entries are drawn from a small fixed set, the "population"
 * (say {-1, 1}). Sampling many of them at random and plotting every eigenvalue in the complex
 * plane gives the dense, fractal-edged pictures of the Bohemian Matrices project (Corless,
 * Thornton et al.). This file samples the matrices and finds their eigenvalues; the hero
 * (components/BohemianHero.tsx) plots them.
 *
 * Eigenvalues come from the textbook route for small real nonsymmetric matrices: reduce to upper
 * Hessenberg form by stabilised elimination, then run the Francis double-shift QR iteration on it,
 * which deflates one real eigenvalue or a complex-conjugate pair at a time (EISPACK's elmhes and
 * hqr, as in Numerical Recipes §11.5–11.6). Most families here are Hessenberg by construction,
 * so they skip the reduction. Everything works in place on reused buffers: no allocation per
 * matrix, a few microseconds for an n of 16.
 */

/** A square matrix stored 1-indexed in a flat array: entry (i, j) is at i * stride + j. */
export type Matrix = { n: number; stride: number; a: Float64Array };

export function matrix(maxN: number): Matrix {
  return { n: maxN, stride: maxN + 1, a: new Float64Array((maxN + 1) * (maxN + 1)) };
}

/**
 * Reduces m to upper Hessenberg form with the same eigenvalues, by Gaussian elimination with
 * pivoting applied as similarity transforms (each row operation is paired with the inverse
 * column operation). Zeroes what lies below the subdiagonal.
 */
export function hessenberg({ n, stride: s, a }: Matrix) {
  for (let m = 2; m < n; m++) {
    // pivot: the largest entry in column m-1 at or below row m
    let x = 0;
    let p = m;
    for (let j = m; j <= n; j++) {
      if (Math.abs(a[j * s + m - 1]) > Math.abs(x)) { x = a[j * s + m - 1]; p = j; }
    }
    if (p !== m) {
      for (let j = m - 1; j <= n; j++) { const t = a[p * s + j]; a[p * s + j] = a[m * s + j]; a[m * s + j] = t; }
      for (let j = 1; j <= n; j++) { const t = a[j * s + p]; a[j * s + p] = a[j * s + m]; a[j * s + m] = t; }
    }
    if (x === 0) continue;
    for (let i = m + 1; i <= n; i++) {
      let y = a[i * s + m - 1];
      if (y === 0) continue;
      y /= x;
      a[i * s + m - 1] = 0;
      for (let j = m; j <= n; j++) a[i * s + j] -= y * a[m * s + j];
      for (let j = 1; j <= n; j++) a[j * s + m] += y * a[j * s + i];
    }
  }
}

// Iterations allowed per eigenvalue. Bohemian matrices are often defective (a repeated
// eigenvalue with a single eigenvector, as in singular or nilpotent ones), where QR converges
// slowly; EISPACK's 30 abandons a few in a thousand of them.
const MAX_ITS = 80;

/**
 * The eigenvalues of the upper Hessenberg matrix m (destroyed), by the Francis double-shift QR
 * iteration, into re[0..n) and im[0..n) (complex ones come as adjacent conjugate pairs). Returns
 * how many were found: n, or fewer in the rare case an eigenvalue fails to converge in MAX_ITS
 * iterations, when the rest are abandoned.
 */
export function hqr({ n, stride: s, a }: Matrix, re: Float64Array, im: Float64Array): number {
  let found = 0;
  const out = (x: number, y: number) => { re[found] = x; im[found++] = y; };

  let norm = 0;
  for (let i = 1; i <= n; i++) for (let j = Math.max(i - 1, 1); j <= n; j++) norm += Math.abs(a[i * s + j]);

  let nn = n;
  let shift = 0; // the exceptional shifts so far, folded into the diagonal
  let p = 0, q = 0, r = 0, x = 0, y = 0, z = 0, w = 0;
  while (nn >= 1) {
    let its = 0;
    let l: number;
    do {
      // look for a negligible subdiagonal entry, splitting off the active block l..nn
      for (l = nn; l >= 2; l--) {
        let t = Math.abs(a[(l - 1) * s + l - 1]) + Math.abs(a[l * s + l]);
        if (t === 0) t = norm;
        if (Math.abs(a[l * s + l - 1]) + t === t) { a[l * s + l - 1] = 0; break; }
      }
      x = a[nn * s + nn];
      if (l === nn) {
        // a 1×1 block: one real eigenvalue
        out(x + shift, 0);
        nn--;
      } else {
        y = a[(nn - 1) * s + nn - 1];
        w = a[nn * s + nn - 1] * a[(nn - 1) * s + nn];
        if (l === nn - 1) {
          // a 2×2 block: its two eigenvalues, from the quadratic
          p = 0.5 * (y - x);
          q = p * p + w;
          z = Math.sqrt(Math.abs(q));
          x += shift;
          if (q >= 0) {
            z = p + (p >= 0 ? z : -z);
            out(x + z, 0);
            out(z !== 0 ? x - w / z : x + z, 0);
          } else {
            out(x + p, z);
            out(x + p, -z);
          }
          nn -= 2;
        } else {
          if (its === MAX_ITS) return found;
          if (its % 10 === 0 && its > 0) {
            // exceptional shift, to break a cycle or speed up a defective (repeated) eigenvalue
            shift += x;
            for (let i = 1; i <= nn; i++) a[i * s + i] -= x;
            const t = Math.abs(a[nn * s + nn - 1]) + Math.abs(a[(nn - 1) * s + nn - 2]);
            y = x = 0.75 * t;
            w = -0.4375 * t * t;
          }
          its++;
          // find where to start the double-shift sweep: two small consecutive subdiagonal entries
          let m = nn - 2;
          for (; m >= l; m--) {
            z = a[m * s + m];
            r = x - z;
            const t0 = y - z;
            p = (r * t0 - w) / a[(m + 1) * s + m] + a[m * s + m + 1];
            q = a[(m + 1) * s + m + 1] - z - r - t0;
            r = a[(m + 2) * s + m + 1];
            const t = Math.abs(p) + Math.abs(q) + Math.abs(r);
            p /= t; q /= t; r /= t;
            if (m === l) break;
            const u = Math.abs(a[m * s + m - 1]) * (Math.abs(q) + Math.abs(r));
            const v = Math.abs(p) * (Math.abs(a[(m - 1) * s + m - 1]) + Math.abs(z) + Math.abs(a[(m + 1) * s + m + 1]));
            if (u + v === v) break;
          }
          for (let i = m + 2; i <= nn; i++) {
            a[i * s + i - 2] = 0;
            if (i !== m + 2) a[i * s + i - 3] = 0;
          }
          // the sweep: chase the bulge down with 3×3 Householder reflections
          for (let k = m; k <= nn - 1; k++) {
            if (k !== m) {
              p = a[k * s + k - 1];
              q = a[(k + 1) * s + k - 1];
              r = k !== nn - 1 ? a[(k + 2) * s + k - 1] : 0;
              x = Math.abs(p) + Math.abs(q) + Math.abs(r);
              if (x !== 0) { p /= x; q /= x; r /= x; }
            }
            let t = Math.sqrt(p * p + q * q + r * r);
            if (p < 0) t = -t;
            if (t === 0) continue;
            if (k === m) { if (l !== m) a[k * s + k - 1] = -a[k * s + k - 1]; }
            else a[k * s + k - 1] = -t * x;
            p += t;
            x = p / t; y = q / t; z = r / t;
            q /= p; r /= p;
            for (let j = k; j <= nn; j++) {
              p = a[k * s + j] + q * a[(k + 1) * s + j];
              if (k !== nn - 1) { p += r * a[(k + 2) * s + j]; a[(k + 2) * s + j] -= p * z; }
              a[(k + 1) * s + j] -= p * y;
              a[k * s + j] -= p * x;
            }
            const last = Math.min(nn, k + 3);
            for (let i = l; i <= last; i++) {
              p = x * a[i * s + k] + y * a[i * s + k + 1];
              if (k !== nn - 1) { p += z * a[i * s + k + 2]; a[i * s + k + 2] -= p * r; }
              a[i * s + k + 1] -= p * q;
              a[i * s + k] -= p;
            }
          }
        }
      }
    } while (l! < nn - 1);
  }
  return found;
}

/** A seedable generator (mulberry32), so a picture can be reproduced from its seed. */
export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A family of Bohemian matrices: how to fill an n×n matrix from a population, at random. */
export type Family = {
  name: string;
  n: number;
  /** fills m (already sized to n and zeroed) */
  fill(m: Matrix, rand: () => number): void;
  /** whether fill leaves m upper Hessenberg, or it needs reducing first */
  hessenberg: boolean;
};

const pick = (population: readonly number[], rand: () => number) => population[(rand() * population.length) | 0];

/**
 * A random family, with a random size and population. Some populations carry a "seasoning", a
 * real parameter t mixed in with the ±1s, so each picture is a new one.
 */
export function randomFamily(rand: () => number): Family {
  const between = (lo: number, hi: number) => lo + ((rand() * (hi - lo + 1)) | 0);
  const season = () => Math.round((0.35 + rand() * 1.4) * (rand() < 0.5 ? -1 : 1) * 100) / 100;
  const kind = (rand() * 5) | 0;

  if (kind === 0) {
    // tridiagonal, ±1 off the diagonal, the diagonal from {0, t}
    const n = between(14, 22);
    const diag = [0, season()];
    return {
      name: `tridiagonal n=${n}, diag ∈ {${diag}}`, n, hessenberg: true,
      fill({ stride: s, a }, r) {
        for (let i = 1; i <= n; i++) {
          a[i * s + i] = pick(diag, r);
          if (i < n) { a[i * s + i + 1] = r() < 0.5 ? -1 : 1; a[(i + 1) * s + i] = r() < 0.5 ? -1 : 1; }
        }
      },
    };
  }
  if (kind === 1) {
    // upper Hessenberg Toeplitz: constant along each diagonal, -1 on the subdiagonal. Only n
    // entries are free, so three values and an n of 13 or more: millions of distinct matrices
    const n = between(13, 18);
    const population = rand() < 0.5 ? [-1, 0, 1] : [-1, 0, season()];
    const c = new Float64Array(n);
    return {
      name: `Hessenberg Toeplitz n=${n}, population {${population}}`, n, hessenberg: true,
      fill({ stride: s, a }, r) {
        for (let k = 0; k < n; k++) c[k] = pick(population, r);
        for (let i = 1; i <= n; i++) {
          for (let j = i; j <= n; j++) a[i * s + j] = c[j - i];
          if (i < n) a[(i + 1) * s + i] = -1;
        }
      },
    };
  }
  if (kind === 2) {
    // companion matrices of polynomials with ±1 (or ±1, t) coefficients: Littlewood-like roots
    const n = between(12, 20);
    const population = rand() < 0.6 ? [-1, 1] : [-1, 1, season()];
    return {
      name: `companion n=${n}, population {${population}}`, n, hessenberg: true,
      fill({ stride: s, a }, r) {
        for (let j = 1; j <= n; j++) a[s + j] = -pick(population, r);
        for (let i = 2; i <= n; i++) a[i * s + i - 1] = 1;
      },
    };
  }
  if (kind === 3) {
    // upper Hessenberg, the subdiagonal ±1 and the rest from {-1, 0, 1}, mostly 0
    const n = between(8, 12);
    const density = 0.25 + rand() * 0.3;
    return {
      name: `sparse Hessenberg n=${n}, density ${density.toFixed(2)}`, n, hessenberg: true,
      fill({ stride: s, a }, r) {
        for (let i = 1; i <= n; i++) {
          for (let j = i; j <= n; j++) a[i * s + j] = r() < density ? (r() < 0.5 ? -1 : 1) : 0;
          if (i < n) a[(i + 1) * s + i] = r() < 0.5 ? -1 : 1;
        }
      },
    };
  }
  // dense, small, from {-1, t}: needs the Hessenberg reduction
  const n = between(5, 7);
  const population = [-1, season()];
  return {
    name: `dense n=${n}, population {${population}}`, n, hessenberg: false,
    fill({ stride: s, a }, r) {
      for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) a[i * s + j] = pick(population, r);
    },
  };
}

/**
 * Samples one matrix of the family and writes its eigenvalues to re/im; returns how many. m must
 * have room for family.n.
 */
export function sample(family: Family, m: Matrix, rand: () => number, re: Float64Array, im: Float64Array) {
  m.n = family.n;
  m.stride = family.n + 1;
  m.a.fill(0, 0, m.stride * m.stride);
  family.fill(m, rand);
  if (!family.hessenberg) hessenberg(m);
  return hqr(m, re, im);
}
