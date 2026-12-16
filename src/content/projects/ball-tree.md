---
title: Ball tree k-NN
summary: "A ball tree built in C++ from the original papers, then used to recognise handwritten digits at 96% accuracy."
order: 5
start: 2024-09-01
end: 2024-12-01
team: Team of four, which I led, under faculty guidance
stack: [C++, Python]
repo: https://github.com/Aryan-Bodhe/Ball-Trees-Project
art: balltree
---

## What a ball tree is
A ball tree groups points into nested balls, so a nearest-neighbour search can skip any ball that can’t hold a closer point. That makes k-nearest-neighbour (k-NN) and range queries fast on large datasets.

## Two ways to build one
- **Median split, in C++:** each node’s points are split at the median.
- **PCA-based, in Python:** the Ball*-tree, which uses principal component analysis to choose each split.

## What we did with it
We ran k-NN classification and range queries on synthetic and real-world datasets, and reached 96% accuracy recognising handwritten digits.

The artwork on this page, and on the home page, is this project’s median-split tree over the two-moons dataset.

## Reading
- Stephen Omohundro, [Five balltree construction algorithms](https://steveomohundro.com/wp-content/uploads/2009/03/omohundro89_five_balltree_construction_algorithms.pdf) (1989)
- [The Ball*-tree paper](https://arxiv.org/pdf/1511.00628) on arXiv (2015)
