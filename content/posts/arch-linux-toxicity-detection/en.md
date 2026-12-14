---
title: Detecting toxicity on the Arch Linux forums
date: 2025-04-10
tags: [machine learning, nlp, linux]
draft: false
---

Arch Linux has a reputation: ask a beginner question and you'll be told to read the wiki, or worse. I wanted to know whether that reputation holds up. So instead of collecting anecdotes, I scraped the forum where beginners actually ask their questions and ran every reply through a toxicity model.

The project has four stages: **scrape** the forum, **filter by language**, **detect** toxic comments, and sort the toxic ones into **themes**. The code is at [rdoyeo/arch-toxicity](https://github.com/rdoyeo/arch-toxicity).

![Diagram of the pipeline, from forum page to themed comment](/writing/arch-linux-toxicity-detection/pipeline.png "Figure 1. The four stages. Of the 32,760 scraped comments, 18,862 survive the language filter and go on to the toxicity model.")

## Why Newbie Corner

The Arch forums are split into boards, and [Newbie Corner](https://bbs.archlinux.org/viewforum.php?id=23) is the one built for new users. That makes it the right place to test the reputation. The people posting there are the least likely to know the unwritten rules, and so the most likely to get hit for breaking them.

It's also a hard place to measure toxicity, because a terse technical answer and an insult can look alike. "Read the wiki" with a link is help. "Read the wiki" on its own, repeated a third time, is closer to a brush-off. A model that only sees words will have trouble telling those apart, and that problem comes up in every stage below.

## Scraping the forum

The forum runs on FluxBB, so every page has the same HTML structure, and [Beautiful Soup](https://pypi.org/project/beautifulsoup4/) is enough to read it. The scraper works at two levels.

1. **The board index.** Each page of `viewforum.php?id=23` lists topics as table rows (`tr.rowodd` and `tr.roweven`). I skip sticky threads, which are rules and announcements rather than conversations, and read each topic's link, title, and page count.
2. **The thread.** For every topic, the scraper walks through `&p=1`, `&p=2`, … and pulls each `div.blockpost` apart into a comment record:

```python
comment['id']      = post['id']                               # e.g. "p2229482"
comment['order']   = post.find('span', class_='conr')         # "#1", "#2", ...
comment['time']    = post.find('a')                           # timestamp link
comment['user']    = post.find('dt').find('strong')           # username
comment['content'] = post.find('div', class_='postmsg')       # the message body
```

A thread comes out as `{title, link, comments: [...]}`. I scraped board pages 1 to 150 in batches of ten, one JSON file per batch, so a failure partway through only cost one file. The result:

| | Count |
| --- | --- |
| Board pages | 150 |
| Threads | 4,497 |
| Comments | 32,760 |
| Distinct users | 4,533 |

There were two problems with the raw data. First, `get_text(strip=True)` flattens everything in a post, so pasted `journalctl` output, `pacman` logs, and config files end up in the same string as the person's actual words. Second, timestamps like "Today 19:29:31" are relative to when the page was scraped, so they have to be anchored to the scrape date before they mean anything.

## Filtering by language

Newbie Corner is an English board, but not everything in it is English prose. Some users write in their own language, and many posts are mostly terminal output. One of the first threads I scraped contained a Russian-locale system log (`фев 27 09:00:06 it0-lnx sudo[...]`). A toxicity model trained on English comments has no reason to score either of these sensibly, so they need to come out before detection.

The filter does two things:

1. **Strip code and logs.** Remove anything that came from a code box, along with lines that look like log output (timestamps, `[pid]`, file paths). What's left is what the person wrote.
2. **Identify the language.** Run a language identifier over the remaining text and keep a comment only if it's English with enough confidence and still has enough words left to judge.

For a comment $c$ with remaining text $x$, the identifier returns a distribution over languages, and the comment is kept when

$$
\Pr(\text{en} \mid x) \ge \tau_{\text{lang}} \quad\text{and}\quad |x| \ge n_{\min}.
$$

Out of 32,760 comments, 18,862 made it through. This turned out to matter less for foreign-language posts, which were rare (only a handful of the 32,760 comments are mostly non-ASCII), than for log dumps. Those are common in a help forum, and they're full of words like `error`, `failed`, `kill`, and `abort` that a toxicity model can mistake for hostility.

## Detecting toxicity

For detection I used [`unitary/toxic-bert`](https://huggingface.co/unitary/toxic-bert), a BERT model fine-tuned on the Jigsaw toxic comment dataset. It's a multi-label model with six outputs: `toxic`, `severe_toxic`, `obscene`, `threat`, `insult`, and `identity_hate`. Each label $k$ gets its own independent probability through a sigmoid:

$$
p_k(c) = \sigma(z_k) = \frac{1}{1 + e^{-z_k}}, \qquad z = \operatorname{BERT}(c) \in \mathbb{R}^6.
$$

Comments are truncated to BERT's 512-token limit. A comment counts as toxic when its `toxic` probability clears a threshold:

$$
\text{toxic}(c) \iff p_{\text{toxic}}(c) \ge \tau.
$$

Choosing $\tau$ is a trade-off. Set it high and you only catch outright insults. Set it low and you also catch the curt replies this project is actually about, along with a lot of noise. [Which $\tau$ you settled on, and why.]

![Distribution of toxicity scores across all comments](/writing/arch-linux-toxicity-detection/scores.png "Figure 2. [Caption: most comments score near zero; the tail is what matters.]")

## Sorting into themes

Knowing that a comment is toxic doesn't say how it's toxic. For that I used the categories from Miller et al.'s study of toxicity in open source, [*"Did You Miss My Comment or What?"*](https://cmustrudel.github.io/papers/osstoxicity22.pdf) (ICSE 2022):

| Theme | Description |
| --- | --- |
| Insulting | Using derogatory language to demean others. |
| Entitled | Expressing a sense of superiority and demanding behavior. |
| Arrogant | Displaying an overbearing sense of self-importance. |
| Trolling | Provoking others intentionally to create discord. |
| Unprofessional | Engaging in behavior that is not aligned with professional conduct. |

Each comment is assigned to whichever theme description it's closest to. Both the comment and the five descriptions are turned into TF-IDF vectors, where the weight of term $t$ in document $d$ is

$$
\operatorname{tfidf}(t, d) = \operatorname{tf}(t, d) \cdot \log \frac{N}{1 + |\{ d' : t \in d' \}|},
$$

and the comment gets the theme with the highest cosine similarity:

$$
\operatorname{theme}(c) = \arg\max_{k} \frac{v_c \cdot v_k}{\|v_c\| \, \|v_k\|}.
$$

Each comment is paired with the thread's title and opening post as context, so a reply like "did you even search?" is judged against the question it was answering.

## Results

[How many comments crossed the threshold, and what fraction of threads had at least one.]

| | Count | Share |
| --- | --- | --- |
| Comments scored | [ ] | 100% |
| Flagged toxic | [ ] | [ ] |
| Threads with a toxic reply | [ ] | [ ] |

| Theme | Comments | Share of toxic |
| --- | --- | --- |
| Insulting | [ ] | [ ] |
| Entitled | [ ] | [ ] |
| Arrogant | [ ] | [ ] |
| Trolling | [ ] | [ ] |
| Unprofessional | [ ] | [ ] |

![Toxic comments by theme](/writing/arch-linux-toxicity-detection/themes.png "Figure 3. [Caption: breakdown of toxic comments by theme.]")

## What went wrong

A few things broke along the way, and each one taught me something.

- **Reading the wrong label.** My first classifier ran a softmax over toxic-bert's outputs and took index 1, on the assumption that it was a binary toxic / not-toxic model. It's actually multi-label, and index 1 is `severe_toxic`, so nearly every comment scored close to zero. The fix was to apply a sigmoid and read `toxic` by name.
- **Every theme got the same score.** In my first themed output, each comment had the same number for all five themes. The theme step had copied the toxicity score into every slot instead of comparing the comment to each description.
- **Clustering isn't classifying.** I first tried K-means with $k = 5$ over the comment and the five descriptions. But cluster IDs are arbitrary, so "cluster 0" has no reason to mean "Insulting." Comparing the comment to each description directly fixed this.
- **Logs look hostile.** [What the top-scoring comments looked like before the language and log filter went in.]

## What's next

- Pull out code boxes before calling `get_text`, rather than trying to clean up flattened text afterwards.
- Replace TF-IDF with sentence embeddings for theme matching. The theme descriptions are short and abstract, and TF-IDF only matches exact words.
- Hand-label a sample of comments so precision and recall can be measured instead of estimated.
- Use the poster's registration date and post count, which the scraper can already collect, to test whether new users get treated differently from regulars.
