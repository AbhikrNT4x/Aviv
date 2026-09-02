---
title: "Downfall and Inception: When AVX Gather Instructions Leaked Vector Registers"
description: "How security researcher Daniel Moghimi discovered CVE-2022-40982 (Downfall), proving that modern CPU vector extension instructions leak memory across virtual machine boundaries."
date: '2023-08-09'
category: "Security"
author: "Abhikr"
tags: ["Cybersecurity", "CPU", "Hardware", "Reverse Engineering", "Linux"]
image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80'
imageAlt: "Semiconductor computer chip microscopic circuits"
published: true
featured: false
---

Welcome back to The Code Report. Just when the computer engineering world thought the speculative execution nightmare of Spectre and Meltdown was finally put to bed with modern hardware microcode patches, August 2023 arrived with a fresh one-two punch: Downfall (CVE-2022-40982) affecting Intel processors, and Inception (CVE-2023-20569) affecting AMD Zen architectures.

Discovered by Google senior research scientist Daniel Moghimi, Downfall proved that an unprivileged user process or a rogue virtual machine in a multi-tenant cloud environment could steal cryptographic keys, AES encryption buffers, and private web traffic from other users sharing the same physical CPU.

And the culprit was a feature designed strictly to make floating-point math faster: Advanced Vector Extensions (AVX2 and AVX-512).

<div class="video-container" style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:16px;margin:2rem 0;box-shadow:0 8px 24px rgba(0,0,0,0.25);">
  <iframe src="https://www.youtube-nocookie.com/embed/bZdV_Y1KkPQ" title="Downfall CPU Vulnerability Explained" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>

## The Culprit: The AVX `GATHER` Instruction

In high-performance computing, matrix multiplication, video transcoding, and scientific simulation, CPUs rely on vector registers (256-bit YMM and 512-bit ZMM registers) to execute operations on multiple data points simultaneously.

To speed up non-contiguous array memory reads, Intel introduced the `GATHER` instruction (`vgatherdps`, `vgatherqpd`):

```text
The GATHER Operation:
Instead of loading data sequentially:
Array Index 0 -> Load
Array Index 4 -> Load
Array Index 9 -> Load

GATHER takes an index vector and fetches multiple disparate
memory locations in parallel, populating a single vector register.
```

To achieve extreme performance, modern Intel out-of-order execution engines shared internal transient hardware register buffers across both simultaneous multithreading (SMT / Hyper-Threading) sibling threads.

## The Transient Leakage Pipeline

Daniel Moghimi discovered that when a `GATHER` instruction is speculatively executed and encounters an internal memory fault, the CPU transiently forward-loads stale data previously stored in internal hardware vector registers by completely unrelated processes!

```text
Physical CPU Core
+-------------------------------------------------------------+
| Thread 0: Victim Process (OpenSSL AES Encryption)           |
| - Computes private RSA / AES cryptographic keys             |
| - Keys pass through internal 512-bit SIMD registers         |
+-------------------------------------------------------------+
                             |
                             v Stale registers left unscrubbed in internal buffers
+-------------------------------------------------------------+
| Thread 1: Attacker Process (Unprivileged User Code)         |
| - Executes speculatively faulted `vgatherdps` instructions  |
| - Reads transient stale data from shared internal buffers!  |
| - Recovers AES-128 and AES-256 keys in under 10 seconds!    |
+-------------------------------------------------------------+
```

An attacker running untrusted JavaScript inside a web browser or an unprivileged container in a shared AWS EC2 instance could extract raw encryption keys from the host operating system kernel at speeds of thousands of bytes per second.

## The Cost of the Mitigation: Brutal Performance Penalties

Intel responded with an emergency microcode update (`MCU 0x22`) that disabled transient forwarding during gather execution and forced hardware flushes of internal vector register files on context switches.

The security fix worked, but the performance hangover was painful:

- Intensive scientific workloads, AI inference loops, and 3D rendering tasks using AVX-512 copped performance regressions between ten and nearly forty percent!
- System administrators were left with an agonizing choice: disable the microcode mitigation and risk cloud credential theft, or apply the patch and watch compute cluster throughput plummet.

Downfall demonstrated that the pursuit of raw hardware instruction pipelining will continue to collide with the fundamental requirements of hardware memory isolation.
