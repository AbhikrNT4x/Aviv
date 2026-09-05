---
title: "Post-Quantum Cryptography: NIST Standards and the Race to Replace RSA"
description: "How lattice-based cryptography, ML-KEM (Kyber), and ML-DSA (Dilithium) are preparing global internet infrastructure for the arrival of fault-tolerant quantum computers."
date: '2023-09-18'
category: "Security"
author: "Native Internals"
tags: ["Cryptography", "Security", "Quantum", "Research", "Networking"]
published: true
featured: false
---

For nearly half a century, the privacy of every credit card transaction, encrypted message, and TLS handshake on Earth rested on a single mathematical foundation: the sheer difficulty of factoring the product of two large prime numbers (RSA) and solving discrete logarithms over elliptic curves (ECDH/ECDSA).

If a sufficiently large, fault-tolerant quantum computer ever gets built, Shor's Algorithm will solve those exact mathematical problems in polynomial time, rendering every standard asymmetric key exchange trivial to break.

In late 2023, the National Institute of Standards and Technology (NIST) took a decisive step toward preventing this cryptographic apocalypse by publishing their finalized draft standards for post-quantum cryptographic (PQC) algorithms.

## The Harvest Now, Decrypt Later Threat

Many engineers asked why we should worry about quantum algorithms today if practical, fault-tolerant quantum machines with thousands of logical qubits are still years away.

The answer is an active adversary technique known as "Harvest Now, Decrypt Later" (HNDL):

```text
[ Present Day: 2023 ]
Adversary intercepts and records encrypted TLS traffic streams.
Traffic is stored in massive petabyte-scale storage arrays.
Encrypted with: X25519 or RSA-4096.

[ Future Date: 2030s+ ]
Fault-tolerant quantum computer comes online.
Adversary runs Shor's Algorithm on recorded historical sessions.
Private keys derived in minutes -> Decrypts historical intellectual property,
diplomatic communications, and sovereign trade secrets.
```

If your data needs to remain strictly confidential for twenty or thirty years, it is already vulnerable today.

## The New Champions: Lattice-Based Cryptography

Rather than factoring primes, the new NIST-selected algorithms derive their security from high-dimensional geometric lattice problems, specifically the Learning With Errors (LWE) and Module-LWE problems:

1. **ML-KEM (formerly CRYSTALS-Kyber)**: Selected as the primary standard for general-purpose key encapsulation (securing web handshakes).
2. **ML-DSA (formerly CRYSTALS-Dilithium)**: Selected for digital signatures (verifying code updates and identity certificates).
3. **SLH-DSA (formerly SPHINCS+)**: A stateless hash-based signature scheme serving as a fallback hedge in case unexpected mathematical breakthroughs compromise lattice mathematics.

Finding the shortest vector in a random lattice of hundreds of dimensions has defeated every known classical and quantum algorithm devised over decades of intensive cryptanalysis.

```text
Lattice Problem Intuition:
Imagine a grid of points in 800-dimensional space.
Add a small intentional mathematical error (noise) to a coordinate.
Trying to deduce the exact nearest true lattice point is mathematically
intractable without holding the secret basis vectors (the private key).
```

## The Engineering Costs: Packet Bloat and Hybrid Handshakes

Replacing RSA and Elliptic Curve cryptography is not a simple drop-in replacement. Classical keys were tiny; quantum-safe keys and ciphertexts are massive:

- **X25519 Public Key**: 32 bytes (fits cleanly into a single IP packet).
- **ML-KEM-768 Public Key**: 1,184 bytes (over thirty-six times larger).
- **ML-KEM-768 Ciphertext**: 1,088 bytes.

In a TLS 1.3 ClientHello, pushing a 1.2KB key alongside legacy cipher suites frequently causes the handshake to exceed standard Ethernet Maximum Transmission Unit (MTU) limits of 1,500 bytes, splitting initial packets and risking fragmentation across strict corporate firewalls.

To ensure resilience without sacrificing current security, early adopters rolled out hybrid key exchange schemes (like `X25519Kyber768Draft00` in Google Chrome and Cloudflare). The client negotiates both a classical X25519 key and a Kyber key simultaneously: an attacker must break both mathematical systems to read the session.

The post-quantum cryptographic migration is now well underway, representing the largest cryptographic overhaul in computing history.
