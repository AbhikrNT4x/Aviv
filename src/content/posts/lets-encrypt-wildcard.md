---
title: "Trying Out Let's Encrypt Wildcard Certificates"
description: "A simple experience report and tutorial on applying for Let's Encrypt wildcard SSL certificates using acme.sh."
date: '2018-03-14'
category: 'Security'
tags: ["Let's Encrypt", 'SSL Certificate', 'DevOps', 'acme.sh']
image: '/images/categories/security.svg'
imageAlt: "Let's Encrypt Wildcard Certificates"
author: "Abhikr"
published: true
featured: true
---

Let's Encrypt officially released support for wildcard certificates (V2 API) on March 14, 2018. This allows securing all subdomains under a domain (e.g. `*.yourdomain.com`) with a single free certificate.

Here is a quick tutorial on how to issue wildcard SSL certificates using the popular shell client **acme.sh**.

## Prerequisites

- A domain name with access to edit DNS records (Cloudflare, DNSPod, Aliyun, AWS Route53, etc.)
- A server running Linux/macOS with `curl` installed

## Step 1: Install acme.sh

Install `acme.sh` using the standard automatic installer script:

```bash
curl https://get.acme.sh | sh
```

Reload your shell environment or alias:

```bash
source ~/.bashrc
```

## Step 2: Configure DNS API Keys

`acme.sh` supports automated DNS verification for over 100 DNS providers. Configure your API keys as environment variables:

```bash
export DP_Id="<ID>"
export DP_Key="<TOKEN>"
```

DNSPod tokens can be created and managed through its control panel.

Afterward, when executing `acme.sh`, add `dns_dp` after the `--dns` parameter to specify the DNS provider:

```bash
acme.sh --issue -d "bitcat.cc" -d "*.bitcat.cc" --dns dns_dp
```

This makes domain ownership verification and certificate issuance much more convenient.

---

## Postscript

After some server configuration, the certificate is finally working correctly.

This time, Let's Encrypt's support for wildcard certificates is truly big news for anyone who has been looking for free SSL certificates for a long time.

Thanks to the efforts of Let's Encrypt, promoting an HTTPS-based web browsing experience will also become relatively safer (compared to HTTP).
