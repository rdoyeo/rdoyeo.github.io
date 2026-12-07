---
title: Reconstructing 3D wireframes from a single isometric image
date: 2026-12-07
tags: [computer vision, geometry, linear algebra]
draft: false
---

[Opening hook: an engineering drawing is a 3D object flattened onto paper, and a person can see the shape at a glance. Can a program? One or two sentences.]

![An isometric engineering drawing, the input](/writing/wireframes-from-isometric-images/input.png "Figure 1. [Caption: the input drawing.]")

## Why this is possible at all

[A single image usually loses depth for good. Explain what makes isometric drawings special: every edge runs along one of three known axes.]

An isometric projection sends a point $X = (x, y, z)$ to the image plane by a fixed linear map

$$
\begin{pmatrix} u \\ v \end{pmatrix}
= \Pi X
= \begin{pmatrix}
\cos 30^\circ & -\cos 30^\circ & 0 \\
\sin 30^\circ & \sin 30^\circ & -1
\end{pmatrix}
\begin{pmatrix} x \\ y \\ z \end{pmatrix}.
$$

:::remark
$\Pi$ has rank 2, so its kernel is a line: every point along the viewing direction $d$, with $\Pi d = 0$, lands on the same pixel. That's the depth we have to recover.
:::

## Finding the lines

[Preprocessing: thresholding, edge detection, then the Hough transform.]

The Hough transform writes each line in normal form

$$
\rho = u \cos \theta + v \sin \theta,
$$

so every edge pixel $(u, v)$ votes for a curve in $(\rho, \theta)$ space, and lines show up as peaks.

![Detected line segments drawn over the input](/writing/wireframes-from-isometric-images/hough.png "Figure 2. [Caption: Hough line detection.]")

## Sorting lines by axis

[Each segment is assigned to the $x$, $y$ or $z$ axis by its angle. Mention the tolerance and what happens to lines that fit none.]

$$
\operatorname{axis}(\ell) = \arg\min_{a \in \{x, y, z\}} \, \big| \theta_\ell - \theta_a \big|, \qquad
\theta_x = 30^\circ,\ \theta_y = 150^\circ,\ \theta_z = 90^\circ.
$$

## Junctions as a graph

[Where segments meet, you get junctions. Explain how you merged nearby endpoints and built the graph.]

The drawing becomes a graph $G = (V, E)$ whose vertices are junctions and whose edges are segments, each labeled with an axis.

![The junction graph, colored by axis](/writing/wireframes-from-isometric-images/graph.png "Figure 3. [Caption: junctions and axis-labeled edges.]")

## Lifting the graph into 3D by BFS

[Fix one vertex at the origin, then walk the graph breadth-first. Each edge along axis $a$ moves you by a known direction; only the length is unknown, and the 2D length gives it.]

For an edge from $p$ to $q$ along axis $a$ with unit direction $e_a$,

$$
X_q = X_p + t \, e_a, \qquad
t = \frac{\| q - p \|}{\| \Pi e_a \|}.
$$

## Checking the result

[How you checked consistency.]

**Reprojection.** Project the reconstruction back and compare with the detected junctions:

$$
E_{\text{reproj}} = \frac{1}{|V|} \sum_{i \in V} \big\| \Pi X_i - p_i \big\|^2 .
$$

**Loop closure.** Going around any cycle $C$ in the graph should bring you back where you started:

$$
\sum_{(i, j) \in C} \big( X_j - X_i \big) = 0 .
$$

## Resolving ambiguity with least squares

[Where BFS alone gives conflicting answers, and how constrained least squares settles them.]

Stack the edge constraints into $A X = b$ and solve

$$
\min_{X} \; \| A X - b \|^2 \quad \text{subject to} \quad X_{v_0} = 0,
$$

whose solution satisfies the normal equations $A^\top A X = A^\top b$ on the free variables.

![The reconstructed 3D wireframe from a few angles](/writing/wireframes-from-isometric-images/result.png "Figure 4. [Caption: the reconstruction.]")

## Where it fails

[Hidden edges, curved surfaces, lines that line up by accident, noisy scans.]

## What's next

[What you'd try next, and where the code lives.]
