---
title: "The Uber Hack: How an 18-Year-Old Used MFA Fatigue and Slack to Pwn Production"
description: "Welcome to The Code Report: An 18-year-old hacker breached Uber's internal networks using WhatsApp, MFA spamming, and an exposed PowerShell script containing Domain Admin keys."
date: '2022-09-16'
category: "Security"
author: "Abhikr"
tags: ["Fireship", "Cybersecurity", "Hacking", "Social Engineering", "Uber"]
image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80'
imageAlt: "Abstract glowing security circuits"
published: true
featured: false
---

Welcome back to The Code Report. If you have ever felt bad about committing a minor bug to staging or accidentally leaving a console log in production, today's story will make you feel like an absolute genius.

In September 2022, ride-sharing titan Uber, a company with thousands of elite software engineers and a multi-million-dollar cybersecurity budget, was completely breached.

The attacker did not deploy a sophisticated kernel zero-day. He was an eighteen-year-old associated with the Lapsus$ hacking collective, armed with nothing more than a purchased password, an automated push notification script, and a WhatsApp chat window.

<div class="video-container" style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:16px;margin:2rem 0;box-shadow:0 8px 24px rgba(0,0,0,0.25);">
  <iframe src="https://www.youtube-nocookie.com/embed/5h3jV9aZ_1Y" title="Uber Hack Analysis" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>

## Step 1: MFA Fatigue (Push Bombing)

The attacker obtained credentials for an external Uber contractor through info-stealer malware sold on the dark web. However, the contractor's account was protected by Duo Multi-Factor Authentication (MFA).

To bypass this, the attacker launched an MFA Fatigue attack:

```text
The 1:00 AM Phone Notification Bombing:
1:01 AM: Duo Push Notification -> Denied by contractor
1:02 AM: Duo Push Notification -> Denied
1:03 AM: Duo Push Notification -> Denied
... (50 push notifications sent over forty minutes) ...
```

Then came the social engineering masterstroke: the hacker contacted the exhausted contractor on WhatsApp, claiming to be an Uber IT security engineer:

> "G'day mate, this is Uber IT Support. We are noticing an automated verification issue causing endless notification alerts on your phone. Please tap 'Approve' on the next prompt to stop the notifications."

Exhausted and wanting the continuous phone buzzing to stop, the contractor pressed "Approve".

The attacker was inside.

## Step 2: The Network Share with Hardcoded Domain Admin Keys

Once on the corporate intranet, the attacker did not need to run noisy port scanners. He simply browsed standard internal Windows network file shares (`\\internal-share\scripts\`).

There, sitting in plain text, was a PowerShell script containing hardcoded administrative credentials for Thycotic: Uber's centralized enterprise Privileged Access Management (PAM) vault!

```powershell
# Found in plain text inside an internal network share:
$pam_user = "admin"
$pam_pass = "SuperSecretAdminVaultPassword123!"
```

With the keys to the master vault in hand, the attacker extracted master credentials for virtually every internal system in the company:

- Amazon Web Services (AWS) production console.
- Google Workspace and corporate Gmail accounts.
- HackerOne bug bounty management portal (allowing him to view all unpatched zero-day vulnerability reports submitted by external researchers!).
- Internal Slack workspace.

```text
The Uber Slack Channel on Friday Morning:
Attacker posts message in #general:
"I announce I am a hacker and uber has suffered a data breach.
 Slack is compromised. Also, Uber drivers should get higher pay."
Employees initially reacted with laughing cat emojis, thinking it was a joke!
```

## The Post-Incident Reckoning

The Uber hack demonstrated that the human layer remains the softest target in cybersecurity. You can spend millions of dollars on machine learning endpoint detection software, but if an employee can be tricked into tapping "Accept" on an authenticator prompt, your perimeter is non-existent.

The incident spurred the rapid, universal death of simple "push" notifications in corporate authenticators, forcing the adoption of Number Matching MFA (where the user must physically type a matching two-digit number displayed on their login screen) and hardware-backed FIDO2 WebAuthn keys.
