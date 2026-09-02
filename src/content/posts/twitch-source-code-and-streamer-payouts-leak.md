---
title: "The 128GB Twitch Leak: Entire Git History, Internal Unity Rival, and Streamer Payouts Dumped"
description: "Welcome to The Code Report: An anonymous 4chan user posted a 128GB torrent containing the entire Twitch codebase, commit history from inception, and top streamer earnings."
date: '2021-10-06'
category: "Security"
author: "Abhikr"
tags: ["Fireship", "Hacking", "Cybersecurity", "Tech News", "Twitch"]
image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80'
imageAlt: "Modern glowing datacenter server racks"
published: true
featured: false
---

Welcome back to The Code Report. In October 2021, Amazon-owned live streaming giant Twitch experienced what security engineers describe as the ultimate worst-case scenario: an anonymous user on 4chan posted a 128-gigabyte magnet torrent link with the caption "Part One of Twitch.tv".

And it was not just a handful of user passwords or email lists. It was literally the entire company's technological history, dumped onto the open internet for anyone to download.

<div class="video-container" style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:16px;margin:2rem 0;box-shadow:0 8px 24px rgba(0,0,0,0.25);">
  <iframe src="https://www.youtube-nocookie.com/embed/4duqI8WyfqE" title="Twitch Source Code Leak Breakdown" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>

## What Was Inside the 128GB Archive?

The sheer scope of data contained inside the leaked archive was astonishing:

1. **The Entire Git Source Code**: The complete source code for `twitch.tv`, its mobile clients for iOS and Android, backend Go microservices, and web infrastructure dating all the way back to its earliest commits when the service was known as Justin.tv.
2. **Proprietary SDKs and Internal Services**: Internal AWS microservice orchestration scripts, video transcoding pipelines, and proprietary chat moderation tools.
3. **Project Vapor: The Secret Steam Competitor**: Source code for an unreleased, secret video game storefront being developed by Amazon Game Studios codenamed "Vapor", designed to integrate Twitch live streams directly into a customized Unity game engine runtime to challenge Valve's Steam platform.
4. **Streamer Payout Data from 2019 to 2021**: Exact, line-by-line financial payout records for the top 10,000 Twitch creators worldwide.

```text
The Leaked Streamer Payout Leaderboard (August 2019 - October 2021):
1. CriticalRole:   $9,626,712
2. xQc:            $8,454,427
3. summit1g:       $5,847,541
4. Tfue:           $5,295,582
5. NICKMERCS:      $5,096,642
```

Within thirty minutes of the torrent link appearing online, social media exploded. Streamers were forced to awkwardly address their multi-million dollar paychecks live on air to audiences who thought they were surviving on five-dollar subscriptions.

## How Did the Breach Happen?

In a post-mortem security disclosure, Twitch confirmed that the breach was not caused by a zero-day exploit in their application code or an advanced cryptographic bypass.

It was caused by a simple misconfigured server rule:

> "The data was exposed to the internet due to an error in a Twitch server configuration change that was subsequently accessed by a malicious third party."

A misconfigured reverse proxy or internal routing gateway had accidentally exposed an internal management endpoint directly to the public internet, allowing the attacker to scrape internal Git mirrors without entering a single password.

## The Lessons for Developers

The 128GB Twitch leak highlighted three critical rules of modern infrastructure hygiene:

- **Hardcoded Secrets**: Security researchers scanning the leaked repositories found hundreds of internal API keys, database credentials, and internal certificates committed directly into source code history.
- **Server Configuration Drift**: Automated infrastructure-as-code linting must continuously verify that internal admin interfaces are never accessible from public ingress subnets.
- **Git History Hygiene**: Remember that deleting a secret in commit #452 does not erase it if an attacker downloads commit #451 from your Git commit log!

Twitch survived the leak and forced a global password reset for all users, but the incident cemented its place in hacker lore as one of the most comprehensive corporate source code dumps of all time.
