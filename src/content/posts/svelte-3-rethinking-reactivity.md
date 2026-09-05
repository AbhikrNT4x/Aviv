---
title: "Svelte 3 Drops: Why Rich Harris Threw Away the Virtual DOM"
description: "Welcome to The Code Report: Rich Harris declared the Virtual DOM is pure overhead and dropped Svelte 3, shifting reactivity from runtime memory diffing to build-time compilation."
date: '2019-04-22'
category: "Programming"
author: "Native Internals"
tags: ["Fireship", "Svelte", "JavaScript", "Frontend", "WebDev"]
published: true
featured: false
---

Welcome back to The Code Report. For the past six years, frontend developers had one supreme dogma drilled into their skulls: "The Virtual DOM is fast, and you are stupid if you try to mutate the real DOM manually."

React, Vue, and every cool kid on Hacker News preached that holding a giant in-memory JavaScript representation of the DOM tree and running reconciliation diffing algorithms on every button click was the pinnacle of computer science.

Then in April 2019, Rich Harris dropped a bomb with a viral talk titled "Rethinking Reactivity" and launched Svelte 3. His message was simple: the Virtual DOM is not fast; it is pure overhead.

## The Problem with the Virtual DOM

When state changes in a typical React component, the framework does not know exactly which DOM node needs an update. Instead, it re-executes the entire render function:

```text
The React Virtual DOM Tax:
1. User clicks a button -> state updates.
2. React re-runs the component function from line 1.
3. Allocates brand new Virtual DOM object tree in RAM.
4. Diffs the new Virtual DOM tree against the previous snapshot.
5. Identifies the single text node that changed.
6. Finally writes the update to the actual browser DOM.
```

You are paying a massive CPU and memory tax on diffing calculations just to change a counter from 0 to 1.

## How Svelte 3 Flipped the Script: A Compiler, Not a Runtime

Svelte 3 asked an audacious question: what if we do all the work during `npm run build` instead of forcing the user's mobile phone to do it at runtime?

Svelte is not an imported JavaScript library; it is a compiler:

```svelte
<script>
  let count = 0;
  function handleClick() {
    count += 1;
  }
</script>

<button on:click={handleClick}>
  Clicks: {count}
</button>
```

Look at that code, mate. No `useState`, no `this.setState`, no hooks dependency arrays, and no boilerplate reducers. It is just clean, vanilla JavaScript assignments.

When the Svelte compiler runs, it parses the AST (Abstract Syntax Tree) and spots that `count` is assigned to on line 4. It outputs surgical, hyper-optimized JavaScript instructions directly updating that single text node:

```javascript
// Compiled Svelte 3 output (simplified)
function update() {
  if (dirty & /*count*/ 1) {
    set_data(button_text, count); // Updates ONE DOM node directly in 0.001ms!
  }
}
```

## Why Frontend Developers Fell in Love

Svelte 3 felt like pure magic compared to the increasingly convoluted hooks and lifecycle rules of existing frameworks:

1. **Zero Runtime Bundle Bloat**: You are not shipping a 45KB framework runtime engine down the wire on every initial page load.
2. **Truly Scoped CSS**: Styles defined in a component are automatically scoped with unique CSS hashes at build time: no CSS-in-JS runtime styling penalties.
3. **True Reactivity with Labels**: Svelte hijacked JavaScript's obscure labeled statement syntax (`$:`) to create reactive computed values:

```javascript
$: doubled = count * 2;
$: console.log(`The count is now ${count}`);
```

Svelte 3 proved that you do not need heavy runtime virtual diffing engines to build blazing-fast web applications. It kicked off a fresh wave of innovation across the frontend world, inspiring solid-js, signals, and the modern compiler renaissance.
