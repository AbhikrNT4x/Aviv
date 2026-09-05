---
title: "Unity's Historic Self-Destruction: The Runtime Fee That Broke Indie Games"
description: "Welcome back to The Code Report: Unity announced a retroactive twenty-cent per-install fee, uniting the entire gaming industry in furious revolt and sending developers fleeing to Godot."
date: '2023-09-12'
category: "Programming"
author: "Native Internals"
tags: ["Fireship", "Unity", "GameDev", "Godot", "Tech News"]
published: true
featured: false
---

Welcome back to The Code Report. If you have ever wondered what it looks like when a multi-billion dollar technology company detonates twenty years of developer goodwill in a single Tuesday morning blog post, welcome to September 2023.

Unity, the game engine that powers over seventy percent of mobile games and thousands of beloved indie titles like Hollow Knight, Cuphead, and Subnautica, announced the "Unity Runtime Fee".

And it was, without a shadow of a doubt, the most unhinged pricing policy ever conceived in modern software history.

## The 20-Cent Per-Install Fee

Under the new policy, once a game crossed a certain revenue and install threshold, Unity planned to charge developers up to twenty cents every single time their game was installed by an end user:

```text
The Unity Runtime Fee Formula:
Game crosses 200,000 installs and $200,000 in revenue.
Every subsequent install = Developer owes Unity $0.20!
```

Take a second to digest that, mate. Not a percentage cut of net revenue like Unreal Engine's straightforward five percent fee. A physical fee per installation.

Developers immediately pointed out the horrific real-world consequences:

1. **Install-Bombing and Piracy**: What happens if an angry internet mob decides to repeatedly install, uninstall, and reinstall an indie game using automated virtual machines to bankrupt the developer? Unity's initial response: "Don't worry, we have a proprietary algorithm to detect fraudulent installs!"
2. **Charity Bundles**: If a game developer donated 500,000 copies to a Humble Bundle charity drive for fifty cents a copy, they could end up owing Unity more in runtime install fees than the total gross revenue of the entire bundle!
3. **Free-to-Play Games**: In free-to-play mobile gaming where ninety-eight percent of players never spend a single dollar, a 20-cent per install fee could turn a viral mobile hit into millions of dollars in net debt overnight.
4. **Retroactive Application**: The fee was applied retroactively to existing games developed years earlier under completely different contractual terms!

```text
The Indie Developer Nightmare:
$ game_gross_revenue: $0.99
- Steam cut (30%):    -$0.30
- Local taxes (15%):  -$0.15
- Unity Runtime Fee:  -$0.20
- Net Profit:         $0.34
(If the player installs the game on a laptop and a desktop: Net Profit = -$0.06!)
```

## The Great Migration to Godot and Unreal

The backlash was instant, universal, and volcanic. Prominent game development studios publicly announced they were pulling their games off storefronts, cancelling upcoming Unity sequels, and porting entire projects to open-source alternatives.

The big winner of the disaster was Godot:

- The open-source Godot engine copped a monthly donation surge from tens of thousands of developers.
- Steam game jams were flooded with Godot prototypes.
- The Unreal Engine team sat back with popcorn, watching their biggest commercial competitor set their own house on fire.

## The Panic Retreat and Executive Casualties

Within a week, Unity issued a grovelling apology letter, watered down the fee, and capped royalties at 2.5 percent of gross revenue. But the damage to developer trust was permanent. You can patch a bug in your engine, but you cannot patch the realization that a vendor is willing to alter your contractual terms retroactively.

Shortly thereafter, Unity CEO John Riccitiello abruptly stepped down.

The Unity saga serves as an eternal case study for software executives: never threaten your developers' livelihood, because without their code, your engine is just an empty binary.
