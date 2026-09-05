---
title: "Dissecting Sunburst and the SolarWinds Supply Chain Disaster"
description: "How sophisticated nation-state actors compromised the Orion build pipeline, trojanized SolarWinds.Orion.Core.BusinessLayer.dll, and changed CI/CD security forever."
date: '2020-12-16'
category: "Security"
author: "Native Internals"
tags: ["Cybersecurity", "Supply Chain", "Reverse Engineering", "Incident Response"]
published: true
featured: false
---

In December 2020, cybersecurity firm FireEye made a startling disclosure: foreign threat actors had stolen their proprietary red-teaming toolsets. But the real bombshell dropped a couple of days later when investigators traced the initial intrusion back through an IT management software platform used by thousands of Fortune 500 companies and government agencies worldwide: SolarWinds Orion.

The attack, dubbed Sunburst (tracked as UNC2452 or APT29), went down as one of the most disciplined, stealthy supply chain operations in modern computing history.

## How the Build Pipeline Was Poisoned

The attackers did not break into production systems with noisy brute-force attacks or overt web shell drops. Instead, they compromised the internal build system of SolarWinds itself, deploying a custom implant known as GoldFinder / Sunspot:

1. The malicious agent ran quietly as a background process on the Orion build server.
2. It constantly monitored running tasks, waiting for the MSBuild compiler process (`msbuild.exe`) to spin up with Orion project arguments.
3. The instant compilation began, Sunspot swapped a legitimate C# source file on disk (`InventoryManager.cs`) with a trojanized version.
4. Once compilation produced the signed binary (`SolarWinds.Orion.Core.BusinessLayer.dll`), Sunspot swapped the original source code back before any developer noticed.

```text
[ Developer Commits Clean Code ]
              |
              v
[ MSBuild Process Starts ]
              |
              v
[ Sunspot Injects Malicious C# File in Memory/Disk ]
              |
              v
[ Legitimate SolarWinds Code-Signing Certificate Signs DLL ]
              |
              v
[ Clean Source Restored Instantly on Disk ]
              |
              v
[ Malicious Signed Update Pushed to 18,000 Customers Globally ]
```

Because the resulting DLL was digitally signed with SolarWinds' authentic, trusted certificate, endpoint detection software and antivirus scanners waved it straight through without raising an eyebrow.

## Extreme Operational Security in the Payload

What stunned reverse engineers was the sheer patience and craftsmanship embedded inside the Sunburst backdoor. Once installed on a victim's network, the malware behaved with unprecedented operational discipline:

- **Two-Week Dormancy**: The code deliberately slept for up to fourteen days before making a single network socket call, bypassing temporary sandboxes and automated dynamic analysis environments.
- **Anti-Analysis Checks**: It checked for the presence of over seventy security products, packet capture tools, and forensic debuggers. If it detected Wireshark, Process Explorer, or specific hypervisors, it permanently disabled itself.
- **DNS Domain Generation Algorithm (DGA)**: To report back home without triggering enterprise egress alerts, it encoded the compromised internal Active Directory domain name into subdomains of `avsvmcloud.com` via pseudo-random Base32 encoding.

Only if the attackers deemed the victim organisation high-value did the command-and-control server respond with an active CNAME record instructing the implant to escalate into interactive second-stage payload delivery.

## The Wakeup Call: Why SBOMs Became Mandatory

Sunburst shattered the old enterprise assumption that a valid cryptographic signature guarantees software integrity. If the build environment itself is dirty, a valid signature merely certifies that the malware was compiled and signed by the vendor.

The incident sparked a global reckoning around Software Bills of Materials (SBOMs), reproducible builds, and strict build-server isolation. It forced engineers everywhere to realise that the software delivery pipeline is just as critical a target as the application running in production.
