---
title: "Zerologon: When Zero AES Initialization Vectors Stole Windows Active Directory"
description: "Dissecting CVE-2020-1472: how a mathematical flaw in Netlogon's AES-CFB8 implementation allowed an unauthenticated attacker to take over a Windows domain controller in three seconds."
date: '2020-08-25'
category: "Security"
author: "Abhikr"
tags: ["Cybersecurity", "Cryptography", "Windows", "Hacking", "ActiveDirectory"]
image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80'
imageAlt: "Matrix-style green computer code stream"
published: true
featured: false
---

In August 2020, security researcher Tom Tervoort of Secura published a vulnerability analysis that earned an instant 10.0 out of 10 CVSS score and caused Windows domain administrators to spill their morning coffee.

Tracked as CVE-2020-1472 and dubbed "Zerologon", the vulnerability allowed an unauthenticated attacker with nothing more than a network connection to a local corporate subnet to completely take over the Primary Domain Controller and grant themselves Enterprise Admin rights across the entire Active Directory forest.

And the total time required to pull off the attack? Roughly three seconds.

<div class="video-container" style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:16px;margin:2rem 0;box-shadow:0 8px 24px rgba(0,0,0,0.25);">
  <iframe src="https://www.youtube-nocookie.com/embed/7qZl_5x8Pcc" title="Active Directory Exploits Breakdown" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>

## The Cryptographic Sin: A Hardcoded Zero IV in AES-CFB8

To understand how Zerologon occurred, you have to look at the Netlogon Remote Protocol (MS-NRPC), a core Windows protocol used by domain members to authenticate against domain controllers and update machine passwords.

Netlogon used a custom cryptographic authentication handshake built around the Advanced Encryption Standard (AES) operating in Cipher Feedback Mode with 8-bit shifts (AES-CFB8).

In standard cryptography, an Initialization Vector (IV) must be completely random and unique for every single encryption operation. If you reuse an IV, you destroy the mathematical security of the cipher.

Microsoft's Netlogon implementation did not generate a random IV. It hardcoded the Initialization Vector to sixteen bytes of static zeroes:

```text
Fixed Netlogon IV:
00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00
```

## The Mathematical Flaw: A 1 in 256 Probability

Because of how AES-CFB8 computes ciphertext bytes when both the plaintext input is all zeroes (`00 00 00 00 00 00 00 00`) and the initialization vector is all zeroes, there exists a 1 in 256 chance that the output ciphertext block will also be composed entirely of zeroes!

```text
AES-CFB8 Encryption Math with All-Zero Input:
Plaintext Client Challenge: 00 00 00 00 00 00 00 00 (8 bytes of zeroes)
Static Initialization Vector: 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00
Key: Secret Domain Controller Machine Account Password Hash

Probability Calculation:
For any random secret key, exactly 1 out of every 256 attempts
will result in a valid authentication credential of all zeroes!
```

An attacker does not need to crack the secret key. They simply send an authentication challenge of all zeroes and guess that the resulting session credential is all zeroes.

If the domain controller rejects the attempt, the attacker repeats the request. Because the odds are 1 in 256, it takes an average of only 128 network packets (barely 3 seconds over gigabit local network) to hit a match!

## Changing the Domain Controller Password to Empty

Once the rogue client bypasses authentication without knowing the password, it invokes the `NetrServerPasswordSet2` RPC call.

It instructs the Domain Controller to reset its own Active Directory computer account password to an empty string. The domain controller complies, locking itself to a blank password and granting the attacker full domain administrative rights over every workstation, server, and user account on the network.

Zerologon remains an unforgettable reminder of the first rule of cryptography: never invent custom cryptographic authentication handshakes, and never, ever hardcode an all-zero Initialization Vector.
