---
title: "The Event-Stream Bitcoin Heist: When 2 Million Projects Copped a Supply Chain Attack"
description: "How a burned-out open-source maintainer handed over an npm package to a polite stranger, resulting in a targeted cryptocurrency heist injected into two million codebases."
date: '2018-11-26'
category: "Security"
author: "Native Internals"
tags: ["Fireship", "Cybersecurity", "JavaScript", "npm", "Open Source"]
published: true
featured: false
---

Welcome back to The Code Report. If you have ever run `npm install` and stared in awe as your laptop fan spun up to maximum velocity downloading 800 megabytes of nested dependencies just to centre a `<div>`, today's story is your worst nightmare come true.

In late November 2018, a popular JavaScript utility package called `event-stream`, which was downloaded over two million times every single week, was caught red-handed stealing Bitcoin wallets.

And the way the hacker pulled it off was brilliant, terrifying, and utterly trivial.

## Step 1: Find a Tired Open-Source Maintainer

Dominic Tarr, a well-known developer in the Node.js community, created `event-stream` years earlier. Over time, he moved on to other projects. He had not touched `event-stream` in years, received zero financial compensation for maintaining it, yet continued to receive endless automated emails and entitled bug complaints from developers demanding free support.

Along came a GitHub user named "right9ctrl":

```text
The Polite Infiltration:
right9ctrl: "Hey mate, I see this package hasn't been updated in a while.
             Would you like some help clearing out old PRs and fixing bugs?"

Dominic Tarr: "Sure, go right ahead! I haven't used this code in years.
               Here is full npm publish and repository write access."
```

Nobody questioned it. No background check, no identity verification; just an exhausted developer handing over the keys to a digital kingdom because someone politely offered to take out the rubbish.

## Step 2: The Malicious Injection

Once right9ctrl had ownership of `event-stream`, they did not immediately inject an exploit. They published a few clean maintenance updates to build trust.

Then they created a brand new dependency called `flatmap-stream` and added it as a requirement in `event-stream` version 3.3.6:

```text
event-stream v3.3.6
       |
       +---> flatmap-stream (Injected package)
                 |
                 +---> Obfuscated AES-256 Decryption Loop
```

The payload was heavily obfuscated. It did not attack generic web applications or steal environment variables randomly. It was an extremely surgical strike:

1. The script checked the name of the root package running the code.
2. It specifically hunted for a single application: the Copay open-source Bitcoin wallet built by BitPay.
3. If it found Copay, it used Copay's own internal build configuration keys to decrypt a secondary payload.
4. The decrypted payload quietly intercepted Bitcoin and Bitcoin Cash private keys whenever a user opened the wallet, sending the funds straight to a server in Kuala Lumpur.

## The Takeaway: Open Source Burnout Is a Security Threat

When developers discovered the backdoor and furiously confronted Dominic Tarr on GitHub, his response was iconic and deeply honest:

> "He emailed me and asked to take over the package, so I gave it to him. I was not getting anything out of maintaining this package anymore, and I had already stopped using it."

The event-stream incident revealed the fragility of the npm package graph. The modern digital economy is held together by thousands of volunteer packages maintained by tired engineers working for free in their spare time.

If companies want secure supply chains, they have to pay for the maintenance, or someone else will take the keys for free.
