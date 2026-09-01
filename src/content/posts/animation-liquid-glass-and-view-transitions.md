---
title: "Animation: Liquid Glass and View Transitions"
description: "How to craft fluid, 60fps micro-interactions and smooth page transitions using pure CSS and Svelte 5 runes."
date: '2026-09-01'
category: "Programming"
author: "Abhikr"
tags: ["CSS", "WebDev", "SvelteKit", "Design"]
image: '/uploads/02478173-0d2d-4233-92c0-697e0da6da14.jpg'
imageAlt: "Liquid glass UI mockup"
published: true
featured: false
---

Creating delightful web experiences requires thoughtful attention to motion design. Modern CSS features, hardware acceleration, and the native View Transitions API have completely revolutionized how we build animated interfaces.

## Liquid Glass Aesthetics

Glassmorphism has evolved into dynamic, refractive liquid surfaces. By layering backdrop filters with subtle specular highlights, we achieve a modern VisionOS feel:

```css
.liquid-card {
    background: rgba(255, 255, 255, 0.06);
    backdrop-filter: blur(24px) saturate(180%);
    -webkit-backdrop-filter: blur(24px) saturate(180%);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 24px;
    box-shadow: 
        0 8px 32px rgba(0, 0, 0, 0.25),
        inset 0 1px 0 rgba(255, 255, 255, 0.3);
    transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.liquid-card:hover {
    transform: translateY(-4px) scale(1.01);
}
```

## Seamless View Transitions in SvelteKit

Using SvelteKit's `onNavigate` lifecycle hook, page navigation transitions can be orchestrated effortlessly:

```typescript
import { onNavigate } from '$app/navigation';

onNavigate((navigation) => {
    if (!document.startViewTransition) return;

    return new Promise((resolve) => {
        document.startViewTransition(async () => {
            resolve();
            await navigation.complete;
        });
    });
});
```

> "Good animations are felt, not noticed. They guide the user's attention without introducing visual fatigue."
