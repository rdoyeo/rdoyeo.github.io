---
title: The linear algebra of a DDoS attack
date: 2025-04-02
tags: [mathematics, linear algebra, security]
draft: false
---

[Opening hook: a DDoS attack looks like chaos, but in the right coordinates it's a vector pointing somewhere it shouldn't. One or two sentences.]

## Traffic as a matrix

[Set up the data: what you measured, over what links or flows, at what time resolution.]

Record the traffic on $p$ flows over $n$ time bins in a matrix

$$
X \in \mathbb{R}^{n \times p}, \qquad X_{tj} = \text{bytes on flow } j \text{ during bin } t,
$$

and center each column so that $\mathbf{1}^\top X = 0$.

![Heatmap of the traffic matrix over time](/writing/linear-algebra-of-ddos/traffic-matrix.png "Figure 1. [Caption: the traffic matrix, normal day vs. attack.]")

## Normal traffic is low-rank

[Why ordinary traffic lives near a small subspace: daily cycles, shared users, correlated links.]

:::definition
The *principal components* of $X$ are the eigenvectors $v_1, \dots, v_p$ of the covariance matrix
$$
C = \frac{1}{n-1} X^\top X = V \Lambda V^\top, \qquad \lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_p \ge 0.
$$
:::

Keeping the first $k$ components splits $\mathbb{R}^p$ into a normal subspace and a residual subspace:

$$
P = V_k V_k^\top, \qquad
x = \underbrace{P x}_{\hat{x}\ \text{(normal)}} + \underbrace{(I - P) x}_{\tilde{x}\ \text{(residual)}}.
$$

![Scree plot of the eigenvalues](/writing/linear-algebra-of-ddos/scree.png "Figure 2. [Caption: most of the variance sits in the first k components.]")

## An attack sticks out of the subspace

[Intuition: a flood from many sources onto one target pushes traffic in a direction the normal subspace doesn't contain.]

The size of what's left over is the *squared prediction error*

$$
\operatorname{SPE}(x) = \| \tilde{x} \|^2 = \| (I - P) x \|^2,
$$

and a time bin is flagged when $\operatorname{SPE}(x) > \delta_\alpha$ for a threshold $\delta_\alpha$ set at confidence level $1 - \alpha$.

:::proposition
$I - P$ is an orthogonal projection: $(I - P)^2 = I - P$ and $(I - P)^\top = I - P$.
:::

:::proof
[Fill in: use $V_k^\top V_k = I_k$.]
:::

![SPE over time, with the threshold and the attack window marked](/writing/linear-algebra-of-ddos/spe.png "Figure 3. [Caption: the residual spikes during the attack.]")

## Low-rank plus sparse

[Optional section: separating the attack directly instead of just detecting it.]

Write the traffic as a low-rank background plus a sparse anomaly,

$$
X = L + S, \qquad
\min_{L, S} \; \|L\|_* + \lambda \|S\|_1 \quad \text{subject to} \quad L + S = X,
$$

where $\|L\|_* = \sum_i \sigma_i(L)$ is the nuclear norm.

## Trying it out

[The data you used, how you picked $k$ and $\delta_\alpha$, and what it caught.]

```python
# [your code]
```

## Where it breaks

[Attacks that look like normal traffic, slow ramp-ups, the subspace drifting over time.]

## References

[Papers and sources, e.g. Lakhina, Crovella and Diot, "Diagnosing network-wide traffic anomalies" (SIGCOMM 2004).]
