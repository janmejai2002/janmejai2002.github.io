---
title: 'Backpropagation and Gradient Descent Teach AI by Nudging Weights'
description: 'Neural networks learn without human if/else rules: backpropagation traces error backward while gradient descent nudges weights, like a 0.03 step vs 1.0 chaos.'
pubDate: 2026-12-03
publishedAt: '2026-12-03T01:23:16.894Z'
track: basics
question: 'How does a neural network actually learn from millions of mistakes during training without human-written rules?'
keywords:
  - Backpropagation Explained Simply
  - Gradient Descent Mental Model
  - How Neural Networks Learn
  - AI Training Loop
heroImage: '../../assets/art/backpropagation-gradient-descent-teach-ai-weights-light.webp'
heroImageDark: '../../assets/art/backpropagation-gradient-descent-teach-ai-weights-dark.webp'
heroAlt: 'Geometric diagram of a U-shaped loss valley where small ink steps descend smoothly toward the bottom while one oversized plum arc overshoots across the valley walls.'
readingTime: '6 min read'
notionId: '42bced67-050a-81a1-b500-ee01328209c5'
---
<div class="tldr">

## Executive TL;DR

- Neural networks start with random weight values rather than human-written `if/else` rules, and learn by repeating two linked steps: **backpropagation** and **gradient descent** ([PyTorch Autograd Tutorial](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html)).
- In a single training loop, the network makes a forward guess, measures the error with a **loss function**, calls `loss.backward()` so backpropagation calculates which weights caused the miss, and calls `optimizer.step()` so gradient descent updates those weights ([PyTorch Optim Docs](https://docs.pytorch.org/docs/stable/optim.html)).
- Backpropagation computes the direction and size of blame for every weight using the chain rule, while gradient descent actually turns those weight dials downhill toward lower error ([PyTorch Autograd Tutorial](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html)).
- Step size (**learning rate**) governs whether training succeeds: in Google's linear-regression exercise, `0.03` converges cleanly, `1.10e-5` crawls, and `1` causes loss values to swing wildly above `300` without converging ([Google ML Crash Course](https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent-exercise)).

</div>

AI models learn without hand-written rules by repeating two steps across millions of examples: **backpropagation** uses the chain rule to measure how much each weight contributed to a prediction error, and **gradient descent** nudges those weights slightly downhill. Step size matters: in Google's exercise, a 0.03 learning rate converges, while 1 never settles.

## No Rules Required: Why AI Starts as Pure Random Guesswork

People often assume engineers teach an AI model grammar, code, or image recognition by writing millions of `if/else` rules by hand. In reality, when a neural network is initialized before training, it knows nothing at all. Inside the network sit millions or billions of adjustable numbers called **weights** and **biases**, and at the start those numbers are effectively random ([PyTorch Autograd Tutorial](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html)).

If you feed a photo of a cat into an untrained network, the signal passes forward through layers of multiplication and addition and spits out nonsense, maybe guessing "toaster" with equal confidence. Rather than writing rules to fix that mistake, engineers give the system a way to score its own errors and adjust its own dials automatically over millions of examples. Every parameter starts with no built-in knowledge of edges, syntax, or meaning; all of that structure emerges gradually from repeated error correction.

| Approach | Who Writes the Logic | What Happens When It Fails | Main Bottleneck | Source |
| --- | --- | --- | --- | --- |
| Traditional Programming | Human engineers write explicit `if/else` rules | A person must diagnose the edge case and edit code | Breaks when rules grow too complex to list by hand | [PyTorch Autograd Tutorial](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html) |
| Neural Network Training | Human defines the goal (loss); training discovers the weights | `loss.backward()` and `optimizer.step()` nudge internal weights | Requires huge datasets and millions of training updates | [PyTorch Optim Docs](https://docs.pytorch.org/docs/stable/optim.html) |

## The Archery Coach: How Backpropagation Assigns Blame Backward

To understand the difference between the two training steps, picture a blindfolded archer standing in front of an enormous audio mixing board covered in dials. Each dial controls one weight inside the network.

The training loop runs in four concrete stages ([PyTorch Optim Docs](https://docs.pytorch.org/docs/stable/optim.html)):

1. **Forward pass (take the shot)**: Input data flows forward through the network's layers to produce a prediction, just like an archer releasing an arrow ([PyTorch Autograd Tutorial](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html)).
1. **Loss calculation (measure the miss)**: A **loss function** compares the model's prediction against the true answer and outputs a single error score ([PyTorch Optim Docs](https://docs.pytorch.org/docs/stable/optim.html)). A big miss gives a high loss; a bullseye gives a loss near zero.
1. **Backpropagation (assign blame)**: Calling `loss.backward()` walks backward from the final error through every layer of the network ([PyTorch Autograd Tutorial](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html)). Like an archery coach standing at the target calling out "too high and slightly left," backpropagation uses the calculus chain rule to compute a **gradient** for every single weight, recording in each parameter's `.grad` attribute whether turning that dial up or down would reduce the error ([PyTorch Autograd Tutorial](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html)).
1. **Gradient descent (turn the dials)**: Calling `optimizer.step()` takes those stored gradients and nudges every weight slightly in the direction that lowers the loss ([PyTorch Autograd Tutorial](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html), [PyTorch Optim Docs](https://docs.pytorch.org/docs/stable/optim.html)).

Notice the clean division of labor. Backpropagation does not change a single weight; it only measures blame. Gradient descent does not figure out who is at fault; it only moves the dials using the blame report backpropagation handed it. In PyTorch, any tensor marked `requires_grad=True` is tracked automatically in a dynamic computation graph so the system knows exactly which operations contributed to the final error, and setting `requires_grad=False` freezes weights you do not want updated ([PyTorch Autograd Tutorial](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html)).

## Walking Downhill Blindfolded: How Gradient Descent Turns the Dials

A second analogy shows why gradient descent works even across billions of parameters: imagine standing blindfolded on a foggy mountainside, trying to reach the lowest point in the valley. You cannot see the whole map, yet you can feel the slope directly under your boots.

If the ground slopes downward to your right, you take one step to the right. That local slope is the **gradient**, and stepping opposite the upward slope is **gradient descent**. Inside a neural network, the "altitude" is the loss score, and the coordinates are the weights.

In PyTorch, a minimal training step writes those four stages in five lines of code ([PyTorch Optim Docs](https://docs.pytorch.org/docs/stable/optim.html)):

```python
optimizer.zero_grad()
output = model(input)
loss = loss_fn(output, target)
loss.backward()
optimizer.step()
```

Each line maps directly to the loop: `optimizer.zero_grad()` clears old blame from the previous round so gradients do not pile up across unrelated batches, `model(input)` runs the forward guess, `loss_fn(output, target)` scores the miss, `loss.backward()` runs backpropagation to fill `.grad`, and `optimizer.step()` runs gradient descent to nudge every weight ([PyTorch Optim Docs](https://docs.pytorch.org/docs/stable/optim.html), [PyTorch Autograd Tutorial](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html)). After `.backward()` finishes, PyTorch's dynamic graph is recreated fresh for the next iteration ([PyTorch Autograd Tutorial](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html)).

## Step Size Matters: Why Learning Takes Millions of Tiny Nudges

If backpropagation tells you which way is downhill, why not take one giant leap straight to the bottom? Because the slope under your boots only describes the ground right next to you, not the far side of the valley.

The size of each step is controlled by a setting called the **learning rate** (`lr`), such as `lr=1e-2` (`0.01`) in a standard PyTorch stochastic gradient descent optimizer ([PyTorch Autograd Tutorial](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html)). Google's Machine Learning Crash Course demonstrates how sensitive training is to that single dial in its linear-regression gradient descent exercise ([Google ML Crash Course](https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent-exercise)):

- **Balanced learning rate (`0.03`)**: Each step moves smoothly down the slope and settles cleanly at the minimum loss ([Google ML Crash Course](https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent-exercise)).
- **Too small (`1.10e-5`)**: Steps are microscopic, so training crawls and takes far longer to reach a good answer ([Google ML Crash Course](https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent-exercise)).
- **Too large (`1`)**: Each jump overshoots the bottom of the valley and lands higher up the opposite wall, causing loss values to bounce wildly above `300` mean squared error and never converge ([Google ML Crash Course](https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent-exercise)).

That constraint explains three everyday facts about modern AI:

1. **Models need massive datasets**: Because each batch of examples only justifies a tiny, careful nudge across billions of weights, the network must see millions of examples before its dials settle into useful patterns.
1. **Training costs orders of magnitude more than chatting**: When you ask a finished model a question, it only runs step 1 (the forward pass) once. Training repeats steps 1 through 4 millions of times, storing intermediate values so `loss.backward()` can trace blame back through every layer ([PyTorch Autograd Tutorial](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html)).
1. **Fine-tuning is just the same loop on a smaller budget**: When a team adapts an existing model to a specialized domain, it often freezes early layers (`requires_grad=False`) and runs backpropagation and gradient descent only on the classifier or top layers ([PyTorch Autograd Tutorial](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html)).

No engineer has to write a single rule for grammar or object recognition. Backpropagation points out which dials caused the miss, and gradient descent turns them one tiny step at a time until the guesses match reality.

Further reading: [why AI hallucinates when it is trained to guess](/blog/why-ai-hallucinates-trained-to-guess/) and [how LoRA adapters freeze base weights](/blog/lora-adapters-explained-freezing-base-weights/) build on the same weight updates. More in the [how AI models work hub](/topics/ai-basics/) and the [Inference](/inference/) track.

## Sources

- [A Gentle Introduction to torch.autograd : PyTorch Tutorials](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html): forward propagation, backward propagation via `loss.backward()`, `.grad` accumulation, `requires_grad=True/False`, dynamic DAG recreation, and `optim.SGD(..., lr=1e-2, momentum=0.9)`
- [torch.optim : PyTorch 2.15 Documentation](https://docs.pytorch.org/docs/stable/optim.html): canonical five-line training loop (`optimizer.zero_grad()`, `model(input)`, `loss_fn`, `loss.backward()`, `optimizer.step()`)
- [Linear regression: Gradient descent exercise : Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent-exercise): learning rate convergence comparison (`0.03` balanced, `1.10e-5` slow crawl, `1` wild oscillation with MSE over `300`)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Gradient descent steps downhill along a curved loss valley in small calibrated nudges, while an oversized step bounces wildly across the walls.
- Geometry: A smooth U-shaped parabolic loss valley flanked by faint horizontal elevation lines, with a sequence of small ink step arcs descending cleanly down the left slope toward the bottom minimum.
- Accent: {{plum}}
- Deliberate imperfection: One oversized `{{plum}}` trajectory leaps from the upper left wall straight across the valley floor and overshoots higher up the opposite side, illustrating a learning rate set too high.
-->
