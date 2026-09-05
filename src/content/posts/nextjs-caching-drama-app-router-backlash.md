---
title: "Next.js 15 Reverses Caching: The Great App Router Reckoning"
description: "Welcome to The Code Report: After eighteen months of developer fury over aggressive default fetch caching and unexpected stale data, Next.js 15 quietly surrendered."
date: '2024-10-21'
category: "Programming"
author: "Native Internals"
tags: ["Fireship", "Nextjs", "React", "JavaScript", "WebDev", "Vercel"]
published: true
featured: false
---

Welcome back to The Code Report. If you have built a web application using Next.js over the past two years, there is a ninety-nine percent chance you have spent at least three hours of your life staring at a screen shouting: "Why on Earth is my data not updating?!"

Welcome to the Great Next.js App Router Caching Drama, a saga that divided the React community and culminated in October 2024 with Next.js 15 quietly walking back the most controversial design choice in modern web framework history.

## The Problem: Next.js Hijacked Native `fetch()`

When Vercel launched the App Router in Next.js 13, their engineering goal was ambitious: maximize edge performance by making server-rendered pages blazing fast.

To achieve this, the Next.js team made a fateful architectural decision: they globally monkey-patched the native JavaScript `fetch()` API so that by default, every single network request was aggressively cached permanently on disk:

```typescript
// A developer writing normal JavaScript in Next.js 13/14:
async function getUserProfile(id: string) {
    // Looks like normal fetch, right?
    // WRONG! Next.js cached this forever on the server!
    const res = await fetch(`https://api.example.com/users/${id}`);
    return res.json();
}
```

In standard browser JavaScript and Node.js, `fetch()` always executes a live network request. In Next.js App Router, `fetch()` acted like `fetchWithPermanentCacheUntilExplicitlyPurged()`.

```text
The Next.js 14 Developer Horror Story:
1. User updates their profile username in your app.
2. Form submits -> database updates successfully.
3. User navigates back to /profile -> Old username still displays!
4. Developer adds `revalidatePath('/profile')` -> Still cached!
5. Developer restarts dev server -> Still cached in .next/cache!
6. Developer loses their mind and deletes the entire node_modules folder.
```

## The Four Layers of Incomprehensible Caching

What made developers especially furious was that Next.js did not just have one cache; it had four distinct, competing caching layers that fought each other for dominance:

1. **Request Memoization**: Dedupes identical GET requests during a single render pass.
2. **Data Cache**: The monkey-patched persistent server-side fetch cache.
3. **Full Route Cache**: Pre-renders and caches complete HTML and React Server Component payloads at build time.
4. **Router Cache**: An in-memory client-side browser cache that cached navigated route segments for 30 seconds to 5 minutes with zero configuration hooks!

To bypass this nightmare, developers were forced to litter their codebases with arcane incantations:

```typescript
export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';
```

## The Backlash and The Next.js 15 Surrender

Memes flooded Twitter, Reddit, and YouTube. Prominent creators like Theo and Primeagen dedicated dozens of streams dissecting bizarre caching anomalies. Developers complained that Next.js had evolved into an overly complex framework designed primarily to sell proprietary Vercel edge caching infrastructure rather than prioritize developer ergonomics.

In October 2024 at Next.js Conf, Guillermo Rauch and the team officially surrendered with the release of Next.js 15:

- `fetch()` requests are now **uncached by default** (`cache: 'no-store'`).
- `GET` Route Handlers are no longer cached by default.
- Client-side Page Router cache defaults to 0 seconds for stale page data.

It was a massive victory for developer sanity. Next.js 15 returned to the golden rule of software engineering: make things predictable and correct by default, and let developers opt into aggressive caching when they actually need it.
