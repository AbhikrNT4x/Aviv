---
title: "The XZ Utils Backdoor: How Multi-Year Social Engineering Targeted OpenSSH"
description: "How a lone Microsoft engineer investigating microsecond latency regressions stumbled upon CVE-2024-3094, exposing a multi-year nation-state infiltration of core Linux infrastructure."
date: '2024-03-30'
category: "Security"
author: "Native Internals"
tags: ["Linux", "Cybersecurity", "Open Source", "Reverse Engineering"]
published: true
featured: false
---

On Good Friday in March 2024, the tech world dodged an extinction-level cybersecurity catastrophe purely by accident. Andres Freund, a software engineer at Microsoft working on PostgreSQL database performance, was running benchmarks on Debian sid distributions.

He noticed something peculiar: SSH logins were consuming approximately 500 milliseconds more CPU time than usual and spitting out subtle Valgrind memory errors.

Instead of shrugging it off as minor build noise, Freund began profiling `sshd` and tracing function calls. What he uncovered shocked the global open-source community to its very core: a sophisticated, multi-year supply chain backdoor intentionally planted into `xz` and `liblzma` (CVE-2024-3094).

## The Long Game of Social Engineering

The most chilling aspect of the XZ backdoor was not the binary payload itself, but the sheer human patience and social engineering employed to land it:

```text
2021:
A persona named "Jia Tan" (JiaT75) appears on the xz-utils mailing list.
Begins contributing clean, helpful, high-quality bug fixes and documentation.

2022:
Sockpuppet accounts begin pressuring the original, burned-out solo maintainer (Lasse Collin).
They complain about slow releases and urge him to hand over commit rights to Jia Tan.
Lasse Collin, dealing with mental health strain and fatigue, grants co-maintainership.

2023 - Early 2024:
Jia Tan gains full control over the GitHub repository and release infrastructure.
Gradually sets up testing scaffolding containing hidden binary test files.

February 2024:
Jia Tan injects an intricate multistage build-time payload into xz releases 5.6.0 and 5.6.1.
Urges Debian, Ubuntu, Fedora, and Red Hat maintainers to package the new releases immediately.
```

The operation spanned more than two and a half years of meticulous, calculated social engineering.

## The Technical Execution: Hooking OpenSSH via systemd

How did a file compression library (`liblzma`) end up controlling remote shell authentication in OpenSSH?

The connection was an unfortunate consequence of enterprise convenience:

1. Several major Linux distributions patched OpenSSH's `sshd` daemon to support `systemd` socket notifications.
2. `libsystemd` dynamically linked against `liblzma` to support compressed runtime journals.
3. Therefore, whenever `sshd` started up, `liblzma` was loaded into the address space of the OpenSSH process.

During the source tarball build process (crucially omitting the code from the public GitHub git repository), an obfuscated `m4` macro and shell script extracted binary data disguised as corrupt test files (`tests/files/bad-3-corrupt_lzma2.xz`).

```text
[ Tarball Extraction ]
./configure executes hidden m4 script
           |
           v
Extracts obfuscated binary payload from "test" files
           |
           v
Modifies CMake/Makefiles to inject object code during compilation
           |
           v
liblzma.so gets compiled with hidden ELF symbol resolver hooks
           |
           v
[ At Runtime in sshd ]
liblzma's GNU IFUNC (Indirect Function) resolver hijacks RSA_public_decrypt!
           |
           v
Intercepts remote incoming SSH login certificates:
- If packet contains attacker's specific private Ed448 signature:
  Executes arbitrary payload passed directly in SSH certificate before authentication!
- If standard SSH connection:
  Executes normally, leaving zero forensic trace in log files.
```

The backdoor turned every internet-facing OpenSSH server running bleeding-edge distributions into a pre-authenticated remote command execution portal for the attackers.

## The Lessons for Open Source Infrastructure

Had Andres Freund not been tracking a microsecond latency anomaly on an Easter weekend, the backdoored releases would have made their way into Debian 13, Ubuntu 24.04 LTS, and Red Hat Enterprise Linux, cementing a silent backdoor across global cloud infrastructure.

The incident ignited an urgent global conversation on open-source sustainability: the modern global economy relies heavily on volunteer-maintained, unpaid open-source libraries that are vulnerable to well-funded, patient intelligence syndicates.
