---
title: "Let's Talk About Third-Party Software Licensing Management Platforms"
description: 'The reverse engineering ideas mentioned in this article are for learning reference only. Please support genuine software.'
date: '2018-02-28'
category: 'Reverse Engineering'
tags: ['Software License', 'Reverse Engineering', 'Static Analysis', 'macOS']
image: '/images/categories/reverse-engineering.svg'
imageAlt: 'Software Licensing Analysis'
author: "Abhikr"
published: true
featured: true
---

> The reverse engineering ideas mentioned in this article are for learning reference only. Please support genuine software.

The paid licensing model is common in commercial software, and it also provides companies with the possibility to recoup software development costs or allow individual developers to live a petty bourgeois life (think too much).

In previous attempts to bypass iStat Menus 6 (ISM6), I was confused by the keys in the `NSDictionary` passed between authorization validation functions `CPU` and `Memory`, which also reduced the risk of sensitive string exposure to a certain extent.

As analyzed in the previous article, ISM6 does not use a third-party authorization management SDK, but instead chooses to use the Security Framework for authentication on the end-user side.

It can be said that most tool software uses this relatively simple verification mode that retains some robustness. After all, there are many things that need to be considered when implementing a complete authorization management system, such as:

- Payment order management
- Authorization issuance and management
- End-user verification
- Anti-cracking mechanisms

These systems may actually be more complex than developing the tool software itself.

As a result, some third-party platforms have begun to provide software license management services, allowing developers to easily manage their software licenses simply by integrating an SDK.

```asm
rax mov rax, 1
```

The measurement removes the limitation of 10 seconds of recording and the watermark show/hide switch.

During static analysis, I also saw a function with Check if there is a debugger attached, and I also changed it. `sysctl`

However, when dynamically debugging, it was found that this function did not explicitly affect the normal start of the program, unlike some software that commits suicide with flashy SIGKILL when encountering a debugger. The anti-debugging method is not much different from that used in some of the shelled Android software recently studied.

Now back to the question at the beginning – is it really peace of mind? Not really.

Since it is a third-party license management platform, there will inevitably be other software or developers using it besides Gifox, and the natural nature of third-party SDKs limits its ability to respond quickly and patch security issues as they arise.

If this is a special case, replace the framework in software that uses the same third-party license management platform.

Bang. It works.

It's safe to say that third-party platforms don't give developers peace of mind managing revenue.

Cracking and counter-cracking, just like anti-cracking and anti-cracking, are undoubtedly old enemies. Even with advanced shells, they always run on the end-user's devices, and there is always a trade-off between operational efficiency and security.

It is only a matter of time before it is cracked or not. Doing evil or not doing evil is only a matter of the bottom line.

It is always unsafe to leave it to the end user.

Speaking of which, the rain is still falling.
