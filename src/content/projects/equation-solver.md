---
title: Handwritten equation solver
summary: "Write a polynomial by hand and get its roots, step by step: a CNN reads each character and SymPy does the algebra. It took third prize at IIT Hyderabad’s Innov-⁠AI-⁠thon."
order: 4
start: 2025-02-01
end: 2025-03-01
team: Team of three, which I led
stack: [Python, Convolutional neural network, SymPy]
repo: https://github.com/Aryan-Bodhe/Handwritten-Math-Equation-Solver
art: solver
shots:
  - src: ../../assets/shots/equation-solver-result.png
    alt: "A drawing canvas with x squared plus 5x plus 6 equals 0 written by hand, beside the ComputeX result panel: the equation, its factorised form (x + 2)(x + 3) = 0, and the solutions x = −3 and x = −2."
    caption: "From the ComputeX demo, the canvas and the result side by side: a quadratic written by hand, then the equation the app read, its factorised form and both roots."
---

## How it reads a line
1. The image of a handwritten equation is cleaned up and cut into one crop per character.
2. A five-layer convolutional neural network classifies each crop: a digit, the variable or an operator.
3. Rules assemble the predictions into an equation, in operator, variable and number order, and post-processing corrects a polynomial the model has read wrongly.
4. SymPy solves it and returns the working.

It handles polynomials with integer coefficients and powers. This page’s artwork walks one example through those stages.

## Training
The network learned from two public datasets on Kaggle: handwritten characters, and basic maths operators.

## Result
Third prize at Innov-AI-thon, the AI hackathon at Elan & Nvision, IIT Hyderabad’s festival. We built a web version too, but it couldn’t be hosted publicly.
