---
title: Painting grey with black and white pixels
date: 2026-12-05
tags: [graphics, hardware, mathematics, number theory]
draft: false
references:
  bayer1973:
    authors: ['Bayer, B. E.']
    year: 1973
    title: An optimum method for two-level rendition of continuous-tone pictures
    pages: pp. 26-11 to 26-15
    container: IEEE International Conference on Communications
  ulichney1987:
    authors: ['Ulichney, R.']
    year: 1987
    title: Digital Halftoning
    container: MIT Press
  ulichney1993:
    authors: ['Ulichney, R.']
    year: 1993
    title: The void-and-cluster method for dither array generation
    pages: pp. 332–343
    container: Proc. SPIE 1913
    url: https://cv.ulichney.com/papers/1993-void-cluster.pdf
  qin2020:
    authors: ['Qin, Z.', 'Wang, H.-I.', 'Chen, Z.-Y.', 'Chen, C.-H.', 'Tien, P.-L.', 'Liu, M.-H.', 'Liu, S.-C.', 'Hung, C.-M.', 'Tsai, C.-C.', 'Huang, Y.-P.']
    year: 2020
    title: Digital halftoning method with simultaneously optimized perceptual image quality and drive current for multi-tonal electrophoretic displays
    pages: pp. 201–209
    container: Applied Optics 59(1)
    doi: 10.1364/AO.59.000201
---

Look closely at a photo in an old newspaper and the greys fall apart into tiny black dots on white paper. There is no grey ink. Your eye blurs the dots together and fills in the shade. E-ink screens work in much the same way. Some can only make a pixel black or white, and even the better ones manage only a handful of greys, yet they still show photos, shading and smooth gradients.

The trick is called **halftoning**, or **dithering**. This post looks at one classic version, *ordered dithering*, and at how much of it comes down to arithmetic you might remember from school: remainders, dividing evenly, and counting.

## A screen with only black and white

Picture a screen where every pixel is either black or white. Write black as $0$ and white as $1$. One pixel on its own can't be grey. A small group of pixels, seen from far enough away, looks like the **average** of its pixels:

$$
g = \frac{x_1 + x_2 + \cdots + x_N}{N}.
$$

Here $x_1, \dots, x_N$ are the pixels (each $0$ or $1$) and $g$ is the grey we see. If $k$ of them are white, the sum is just $k$. For a square tile $n$ pixels wide, $N = n^2$, so

$$
g = \frac{k}{n^2}, \qquad k = 0, 1, \dots, n^2.
$$

That gives $n^2 + 1$ possible shades. A $2 \times 2$ tile can show five: $0$, $\tfrac14$, $\tfrac12$, $\tfrac34$ and $1$. Each white pixel you add makes the tile a quarter brighter.

![The five shades of a 2×2 tile](/writing/number-theory-of-dithering/tones.png "Figure 1. The five shades a 2×2 black-and-white tile can make. Top: the actual pixels. Bottom: the grey your eye sees from a distance.")

A bigger tile gives more shades: $4 \times 4$ gives 17 and $8 \times 8$ gives 65. This all assumes your eye really does average nearby pixels, which is close enough when the pixels are small and you aren't too close to the screen.

## It matters *where* the white pixels go

Knowing how many pixels to turn white doesn't tell you which ones. To show 25% grey on a $4 \times 4$ tile you need 4 white pixels out of 16, and there are

$$
\binom{16}{4} = 1820
$$

ways to choose them. Some bunch the white pixels together in a clump, and others spread them out evenly. They all have the same average, but they don't look the same.

The usual fix is a **threshold matrix**: a little grid that gives every pixel a *rank*, the order in which it turns white as the shade gets brighter. Here are two:

$$
B = \begin{pmatrix}
0 & 8 & 2 & 10 \\
12 & 4 & 14 & 6 \\
3 & 11 & 1 & 9 \\
15 & 7 & 13 & 5
\end{pmatrix},
\qquad
S = \begin{pmatrix}
0 & 1 & 2 & 3 \\
4 & 5 & 6 & 7 \\
8 & 9 & 10 & 11 \\
12 & 13 & 14 & 15
\end{pmatrix}.
$$

$S$ ("sequential") just counts across the rows like reading a book. $B$ is the **Bayer matrix**, named after Bryce Bayer, who described it in 1973 [@bayer1973].

To draw a shade $g$ between $0$ and $1$, work out how many pixels should be white, $k = \lfloor n^2 g \rfloor$ (the brackets mean "round down"). Then turn on every pixel whose rank is below $k$:

$$
D_k(x, y) =
\begin{cases}
1 \ (\text{white}), & T(x, y) < k, \\
0 \ (\text{black}), & T(x, y) \ge k.
\end{cases}
$$

Here $T$ is whichever threshold matrix you picked, and $T(x, y)$ is the rank at column $x$, row $y$.

At 50% grey, both matrices turn on exactly 8 pixels. The sequential matrix lights up the top two rows and gives you a stripe. The Bayer matrix lights up every other pixel and gives you a checkerboard. Squint and the checkerboard looks like grey, but the stripes still look like stripes.

![Sequential vs. Bayer dithering at 25%, 50% and 75%](/writing/number-theory-of-dithering/compare.png "Figure 2. The same three shades drawn with the sequential matrix (top) and the Bayer matrix (bottom). Each panel repeats a 4×4 tile. The averages match exactly, but the sequential version makes bands while Bayer scatters the pixels evenly.")

That's what makes Bayer dithering appealing: the hard work of choosing *where* pixels go is done once, when the matrix is designed, and drawing any image afterwards is just a comparison per pixel. It isn't perfect. Its regular cross-hatch pattern can still show, and later methods were designed to hide it [@ulichney1987; @ulichney1993].

## Rule 1: every rank used exactly once

Why do the ranks $0$ to $15$ each appear exactly once in a good $4 \times 4$ matrix? Because that guarantees every shade can actually be drawn.

In mathematical language, the matrix is a function from the 16 pixel positions to the 16 ranks, and we want it to be a **bijection**, a perfect one-to-one pairing in which no rank is used twice and none is left out.

:::theorem
If every rank from $0$ to $n^2 - 1$ appears exactly once in the threshold matrix, then for each $k$ from $0$ to $n^2$, exactly $k$ pixels have a rank below $k$.
:::

:::proof
The ranks below $k$ are $0, 1, \dots, k-1$, which is $k$ ranks (none at all when $k = 0$). Each one belongs to exactly one pixel, so exactly $k$ pixels light up.
:::

To see why this matters, try a $2 \times 2$ matrix that repeats a rank:

$$
\begin{pmatrix} 0 & 0 \\ 2 & 3 \end{pmatrix}.
$$

Going from $k = 0$ to $k = 1$ switches on *two* pixels at once, because both of them have rank $0$. The 25% shade can't be drawn at all. A bijection rules this out, but it says nothing about whether the pixels are nicely spread out. The sequential matrix is a perfectly good bijection, and it still makes stripes.

**How far off can the shade be?** Rounding down loses a little brightness. By the definition of rounding down,

$$
\lfloor n^2 g \rfloor \le n^2 g < \lfloor n^2 g \rfloor + 1,
$$

and dividing by $n^2$ gives

$$
0 \le g - \frac{\lfloor n^2 g \rfloor}{n^2} < \frac{1}{n^2}.
$$

In words, the tile's average is never more than one pixel's worth too dark. For example, a $4 \times 4$ tile asked for $g = 0.4$ turns on $\lfloor 6.4 \rfloor = 6$ pixels and shows $6/16 = 0.375$, which is $0.025$ too dark and well under the limit of $1/16 = 0.0625$.

## Rule 2: tiling the screen with remainders

A threshold matrix is tiny and a screen is huge, so the tile gets repeated like bathroom tiles. To find which part of the tile a screen pixel uses, divide its coordinates by $n$ and keep the **remainder**:

$$
(x, y) \longmapsto (x \bmod n,\ y \bmod n).
$$

This is clock arithmetic. On a 12-hour clock, 15:00 is 3 o'clock, because $15 = 12 + 3$. Here the "clock" has $n$ hours. Two pixels share a rank exactly when their coordinates differ by a multiple of $n$, which mathematicians write as

$$
a \equiv b \pmod n \quad\Longleftrightarrow\quad n \text{ divides } a - b.
$$

:::example
With $n = 4$, the screen pixel at column 13, row 6 uses tile position $(1, 2)$, because $13 = 4 \cdot 3 + 1$ and $6 = 4 \cdot 1 + 2$. Look up column 1, row 2 in $B$ (counting from 0) and you get rank $11$.
:::

Putting it all together, for a whole image with brightness $I(x, y)$ between $0$ and $1$:

$$
D(x, y) =
\begin{cases}
1, & T(x \bmod n,\ y \bmod n) < \lfloor n^2 I(x, y) \rfloor, \\
0, & \text{otherwise}.
\end{cases}
$$

Two different kinds of map are working together here. *Inside* the tile, ranks and positions pair up one-to-one, so every shade is reachable. *Across* the screen, many pixels share each tile position, and that sharing is exactly what makes the pattern repeat.

## How the Bayer matrix is built

The Bayer matrix isn't magic numbers. It grows from a single $0$ by one rule, applied over and over:

$$
B_1 = (0), \qquad
B_{2n} = \begin{pmatrix}
4B_n & 4B_n + 2 \\
4B_n + 3 & 4B_n + 1
\end{pmatrix}.
$$

To double the size, make four copies of the old matrix, multiply every entry by 4, and add $0$, $2$, $3$ or $1$ to each copy. One step gives

$$
B_2 = \begin{pmatrix} 0 & 2 \\ 3 & 1 \end{pmatrix},
$$

and one more step gives the $4 \times 4$ matrix $B$ above.

Why does this spread pixels out? In $B_2$ the first two pixels to turn white ($0$ and $1$) sit in **opposite corners**, as far apart as they can get. In $B_4$ the first four ($0, 1, 2, 3$) land in four different quadrants. The same thing happens again at every scale, so early pixels never bunch up.

![Building B4 from B2](/writing/number-theory-of-dithering/recursive.png "Figure 3. Building the 4×4 Bayer matrix from the 2×2 one. Each colour is a quadrant, and every number in a quadrant leaves the same remainder when divided by 4 (0, 2, 3 or 1 in reading order).")

Does the rule always produce every rank exactly once, no matter how big you go? Yes, and the reason is the long division you learned in school.

:::theorem
For every $m \ge 0$, the matrix $B_{2^m}$ contains each whole number from $0$ to $4^m - 1$ exactly once.
:::

:::proof
$B_1 = (0)$ is true. Now suppose $B_{2^m}$ uses each number $q$ from $0$ to $4^m - 1$ exactly once. The next matrix has entries $4q + r$ with $r \in \{0, 1, 2, 3\}$. If two entries were equal, $4q_1 + r_1 = 4q_2 + r_2$, then dividing by 4 would give the same quotient and remainder, so $q_1 = q_2$ and $r_1 = r_2$. So all entries are different. They lie between $0$ and $4(4^m - 1) + 3 = 4^{m+1} - 1$, and there are exactly $4^{m+1}$ of them, so every number in that range appears once.
:::

This shows the Bayer matrix is always a *valid* threshold matrix. It doesn't show it is the *best* one. That's a separate question about how things look.

## Another recipe: multiply and wrap around

Is the Bayer recipe the only way to get a valid matrix? No. Here's one built from clock arithmetic alone. Number the tile's pixels $i = 0, 1, \dots, N - 1$ in reading order (so $i = ny + x$ and $N = n^2$), then set

$$
T_a(i) = a \cdot i + b \pmod N.
$$

Pick a multiplier $a$ and a shift $b$, multiply, and keep the remainder. With $N = 16$ and $b = 0$, try $a = 5$ and $a = 4$:

$$
T_5 = \begin{pmatrix}
0 & 5 & 10 & 15 \\
4 & 9 & 14 & 3 \\
8 & 13 & 2 & 7 \\
12 & 1 & 6 & 11
\end{pmatrix},
\qquad
T_4 = \begin{pmatrix}
0 & 4 & 8 & 12 \\
0 & 4 & 8 & 12 \\
0 & 4 & 8 & 12 \\
0 & 4 & 8 & 12
\end{pmatrix}.
$$

$T_5$ uses all 16 ranks, but $T_4$ uses only four and repeats each one four times. That breaks Rule 1. What separates 5 from 4?

:::theorem
$i \mapsto a i + b \pmod N$ uses every rank exactly once if and only if $a$ and $N$ share no common factor other than 1, that is, $\gcd(a, N) = 1$.
:::

:::proof
If $\gcd(a, N) = 1$ and two pixels $i, j$ get the same rank, then $N$ divides $a(i - j)$. Since $a$ shares nothing with $N$, $N$ must divide $i - j$, so $i = j$. No rank repeats, and with 16 pixels and 16 ranks, none is missing.

If instead $d = \gcd(a, N) > 1$, the pixels $0$ and $N/d$ are different but get the same rank, because $a \cdot N/d = (a/d) \cdot N$ is a multiple of $N$.
:::

Since $16 = 2^4$, any odd multiplier works and any even one fails. $5$ is odd, and $4$ shares the factor $4$ with $16$.

**Why exactly four ranks for $a = 4$?** Adding $a$ over and over on a clock with $N$ hours visits

$$
\frac{N}{\gcd(a, N)}
$$

different hours before it comes back to the start. Adding 5 on a 16-hour clock visits all $16/1 = 16$ hours. Adding 4 visits only $0, 4, 8, 12$, which is $16/4 = 4$ hours. (In group-theory terms, this is the *order* of $a$ in the cyclic group $\mathbb{Z}_N$.)

**How many of these recipes are there?** The good multipliers are the numbers from $1$ to $N$ that share no factor with $N$. There are $\varphi(N)$ of them, where $\varphi$ is Euler's totient function. Any shift $b$ works, so there are $N \cdot \varphi(N)$ different matrices of this kind:

| Tile | $N$ | Good multipliers $\varphi(N)$ | Matrices $N \varphi(N)$ |
| --- | --- | --- | --- |
| $2 \times 2$ | 4 | 2 | 8 |
| $3 \times 3$ | 9 | 6 | 54 |
| $4 \times 4$ | 16 | 8 | 128 |
| $5 \times 5$ | 25 | 20 | 500 |
| $8 \times 8$ | 64 | 32 | 2048 |

That's only a tiny slice of all possible orderings. A $4 \times 4$ tile can be ranked in $16! \approx 2 \times 10^{13}$ ways.

## Putting them side by side

Here's a smooth ramp from black to white, drawn four ways.

![A gradient drawn with four methods](/writing/number-theory-of-dithering/gradient.png "Figure 4. A grey ramp (top) and four black-and-white versions. Plain thresholding cuts it in half. The sequential, Bayer and modular (a = 5) matrices all use every rank exactly once, but only Bayer spreads its pixels evenly. The others leave stripes and diagonal streaks.")

- **Plain thresholding** (white if brighter than 50%) loses the gradient entirely.
- **Sequential** draws every shade but in horizontal bands.
- **Bayer** gives the smooth fade you'd hope for.
- **Modular, $a = 5$** draws every shade too, but its pixels line up along diagonals.

Sequential, Bayer and modular all pass Rule 1, so they're equally right *on average*, but they don't look equally good. Arithmetic guarantees the right amount of white. It doesn't guarantee the white is in the right places.

A natural next step would be to score all 128 of the $4 \times 4$ modular matrices against Bayer. One simple score is the error over a small window $W$ of pixels:

$$
E_W = \left| \frac{1}{|W|} \sum_{(x, y) \in W} \big( D(x, y) - I(x, y) \big) \right|,
$$

the gap between how bright the window should be and how bright it actually is. Smaller is better. Spotting repeating artifacts like the diagonals above would also need a look at the pattern's frequencies, which is the approach the halftoning literature takes [@ulichney1987; @ulichney1993].

## Back to e-ink

Real e-ink panels move charged black and white pigment particles up and down inside tiny capsules. Many can hold more than two states, often 16 greys. The same averaging trick still helps. If each pixel has $L$ evenly spaced levels, a tile of $N$ pixels can show

$$
(L - 1) N + 1
$$

different average shades. A $4 \times 4$ tile on a 16-grey panel can show $15 \cdot 16 + 1 = 241$ of them. These extra shades exist only as averages, though. No single pixel gets any new grey.

Real panels are messier than this model. Brightness isn't perfectly linear, viewing distance changes how much your eye blurs, and how the panel is driven matters too. Making an image *look* best isn't the same as making it cheapest to *draw*: more scattered patterns can mean more particles moving and more power used, and researchers have worked on balancing the two [@qin2020].

## What the arithmetic buys you

Ordered dithering is a neat example of plain number theory doing real work:

- **Remainders** let a tiny tile repeat across a whole screen.
- **Bijections** guarantee every shade can be drawn.
- **Division with remainder** proves the Bayer recipe always works.
- **Common factors, cyclic groups and Euler's totient** explain which "multiply and wrap" recipes work, and how many there are.

The lesson running through all of it is the gap between *correct* and *good*. The math can promise that every shade is drawable and every average is right. It can't promise the result looks smooth. That part is about how our eyes see, and it's where the more interesting experiments begin.
