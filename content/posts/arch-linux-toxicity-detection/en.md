---
title: Detecting toxicity on Arch Linux
date: 2025-04-10
tags: [machine learning, linux, nlp]
draft: false
---

[Opening hook: what you noticed, and why it was worth building something for. One or two sentences.]

## The problem

[What counts as "toxic" here, where the text comes from (forums, IRC, mailing lists, the wiki talk pages?), and why it's hard to tell a blunt technical answer from an actual insult.]

![Screenshot or example of the kind of message you were classifying](/writing/arch-linux-toxicity-detection/examples.png "Figure 1. [Caption: example messages, toxic and not.]")

## The data

[Where the data came from, how much of it, and how it was labeled.]

Each message $m_i$ gets a label $y_i \in \{0, 1\}$, giving a dataset

$$
\mathcal{D} = \{ (m_i, y_i) \}_{i=1}^{N}, \qquad N = [\text{size}].
$$

[Class balance: what fraction were toxic? How did you deal with it?]

## From text to vectors

[How messages became features: TF-IDF, embeddings, a fine-tuned transformer?]

For TF-IDF, the weight of term $t$ in message $m$ is

$$
\operatorname{tfidf}(t, m) = \operatorname{tf}(t, m) \cdot \log \frac{N}{1 + |\{ m' \in \mathcal{D} : t \in m' \}|}.
$$

## The model

[What classifier you used and why.]

A logistic model scores a message's feature vector $x \in \mathbb{R}^d$ as

$$
\hat{y} = \sigma(w^\top x + b), \qquad \sigma(z) = \frac{1}{1 + e^{-z}},
$$

trained by minimizing the cross-entropy loss

$$
\mathcal{L}(w, b) = -\frac{1}{N} \sum_{i=1}^{N} \Big[ y_i \log \hat{y}_i + (1 - y_i) \log (1 - \hat{y}_i) \Big].
$$

![Diagram of the pipeline, from raw message to prediction](/writing/arch-linux-toxicity-detection/pipeline.svg "Figure 2. [Caption: the pipeline.]")

## Running it on Arch

[How it was set up on the system: packages, a systemd service, a hook into whatever reads the messages, hardware it ran on.]

```sh
# [the commands you used to install or run it]
```

## Results

[How well it worked.]

$$
\text{precision} = \frac{TP}{TP + FP}, \qquad
\text{recall} = \frac{TP}{TP + FN}, \qquad
F_1 = \frac{2 \cdot \text{precision} \cdot \text{recall}}{\text{precision} + \text{recall}}
$$

| Model | Precision | Recall | $F_1$ |
| --- | --- | --- | --- |
| [baseline] | [ ] | [ ] | [ ] |
| [yours] | [ ] | [ ] | [ ] |

![Confusion matrix or precision–recall curve](/writing/arch-linux-toxicity-detection/results.png "Figure 3. [Caption: results.]")

## What it got wrong

[A few false positives and false negatives, and what they say about the model or the labels.]

## What's next

[What you'd change, and where the code lives.]
