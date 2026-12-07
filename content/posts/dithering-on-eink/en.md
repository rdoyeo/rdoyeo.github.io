---
title: How dithering works on e-ink devices
date: 2026-12-05
tags: [graphics, hardware, mathematics]
draft: false
---

[Opening hook: an e-ink screen might show only 16 shades of grey, or just black and white, yet photos still look like photos. One or two sentences.]

![The same photo on an e-ink screen, with and without dithering](/writing/dithering-on-eink/before-after.jpg "Figure 1. [Caption: no dithering vs. dithering.]")

## What an e-ink screen can show

[How the panel works (charged pigment particles), how many grey levels it has, and why refresh modes matter.]

A panel with $k$ grey levels can only show the values

$$
Q = \left\{ 0, \tfrac{1}{k-1}, \tfrac{2}{k-1}, \dots, 1 \right\},
$$

so every pixel intensity $I(x, y) \in [0, 1]$ has to be rounded to one of them.

## Just rounding: banding

[What plain quantization does to a smooth gradient.]

$$
q(I) = \frac{\operatorname{round}\big( (k-1) I \big)}{k-1}, \qquad
e = I - q(I), \qquad |e| \le \frac{1}{2(k-1)}.
$$

![A gradient quantized to 4 levels, showing bands](/writing/dithering-on-eink/banding.png "Figure 2. [Caption: banding from plain rounding.]")

## Ordered dithering

[Idea: add a fixed, repeating threshold pattern before rounding, so neighboring pixels round in different directions.]

The $2 \times 2$ Bayer matrix and its recursive larger versions:

$$
B_2 = \frac{1}{4} \begin{pmatrix} 0 & 2 \\ 3 & 1 \end{pmatrix},
\qquad
B_{2n} = \frac{1}{4n^2} \begin{pmatrix}
4n^2 B_n & 4n^2 B_n + 2 \\
4n^2 B_n + 3 & 4n^2 B_n + 1
\end{pmatrix}.
$$

For black and white, a pixel turns white when

$$
I(x, y) > B_n\big( x \bmod n,\ y \bmod n \big).
$$

![Ordered dithering with an 8×8 Bayer matrix](/writing/dithering-on-eink/bayer.png "Figure 3. [Caption: ordered dithering.]")

## Error diffusion: Floyd–Steinberg

[Idea: don't throw the rounding error away; push it onto the pixels you haven't drawn yet.]

Scanning left to right and top to bottom, the error $e = I(x, y) - q(I(x, y))$ is spread to the neighbors with weights

$$
\frac{1}{16}
\begin{pmatrix}
 & \ast & 7 \\
3 & 5 & 1
\end{pmatrix},
$$

where $\ast$ is the current pixel. The weights sum to 1, so the average brightness of each region is kept.

:::proposition
[State it: over a region, the mean of the dithered image equals the mean of the original, up to the error carried off the edge.]
:::

![Floyd–Steinberg dithering of the same photo](/writing/dithering-on-eink/floyd-steinberg.png "Figure 4. [Caption: error diffusion.]")

## Why e-ink makes it harder

[Gamma: perceived brightness isn't linear in particle position. Ghosting, partial refreshes and slow updates, and why a moving error-diffusion pattern shimmers.]

$$
I_{\text{linear}} = I_{\text{sRGB}}^{\,\gamma}, \qquad \gamma \approx 2.2
$$

## Trying it on a real device

[Which device, how you got images onto it, and side-by-side photos.]

```python
# [your dithering code]
```

## Which one to use

[A short comparison: speed, look, how each handles text, photos and animation.]

| Method | Speed | Texture | Good for |
| --- | --- | --- | --- |
| Rounding | [ ] | [ ] | [ ] |
| Ordered (Bayer) | [ ] | [ ] | [ ] |
| Floyd–Steinberg | [ ] | [ ] | [ ] |
