# Troubleshooting Guide

A log of warnings, errors, and mistakes encountered while building this project, along with why they happened and how to resolve them.

---

## Table of Contents

1. [Cilium: Hubble Relay TLS Not Enabled](#1-cilium-hubble-relay-tls-not-enabled)
2. [Git: Adding Embedded Git Repository](#2-git-adding-embedded-git-repository)

---

## 1. Cilium: Hubble Relay TLS Not Enabled

**Category:** Kubernetes / Cilium (Networking & Observability)  
**Severity:** Warning (Non-blocking)  
**Cilium Version:** `1.20.5`

### Warning Output

```text
WARNINGS:
- WARNING: TLS is not enabled for the Hubble Relay server (hubble.relay.tls.server.enabled=false).
  This means Hubble Relay communications may not be encrypted. For more information about the security
  implications and suggested controls, please see: https://docs.cilium.io/en/stable/security/threat-model/#hubble-data-attacker

Your release version is 1.20.5.
```

### Why It Happens

Imagine a single node running **10 pods**. Traffic observability flows through three components:

```mermaid
flowchart LR
    A["Pods (e.g., 10 pods)"] --> B["Cilium Agent"]
    B -- "TLS enabled by default" --> C["Hubble Relay"]
    C -- "Unencrypted by default (TLS server disabled)" --> D["Hubble UI"]
```

1. **Cilium Agent** collects all network traffic from the pods on the node.
2. **Hubble Relay** gathers this data from the Cilium Agent over an encrypted connection (TLS is enabled by default).
3. **Hubble UI** fetches this data from **Hubble Relay**, which serves unencrypted traffic by default because `hubble.relay.tls.server.enabled` is set to `false`.

That unencrypted leg between **Hubble Relay** and **Hubble UI** is what triggers this warning.

### Notes & Next Steps

- **Local / Dev environments:** Safe to note and proceed while learning or testing locally.
- **Production environments:** Consider enabling TLS for the Hubble Relay server (`hubble.relay.tls.server.enabled=true`) after reviewing the [Cilium Threat Model — Hubble Data Attacker](https://docs.cilium.io/en/stable/security/threat-model/#hubble-data-attacker).

---

## 2. Git: Adding Embedded Git Repository

**Category:** Git / Repository Structure  
**Severity:** Warning (Accidental Mistake)

### Warning Output

```text
$ git add .
warning: adding embedded git repository: app/backend
hint: You've added another git repository inside your current repository.
hint: Clones of the outer repository will not contain the contents of
hint: the embedded repository and will not know how to obtain it.
hint: If you meant to add a submodule, use:
hint:
hint:   git submodule add <url> app/backend
hint:
hint: If you added this path by mistake, you can remove it from the
hint: index with:
hint:
hint:   git rm --cached app/backend
hint:
hint: See "git help submodule" for more information.
```

### Why It Happens

The `app/backend` (and `app/frontend`) directories each contained their own `.git` folder inside the main project repository. When running `git add .`, Git detected nested repositories and refused to track their files normally—clones of the outer repository would end up missing their contents.

### Solution

If you want both folders tracked as part of this single repository, remove their nested `.git` directories:

```bash
rm -rf app/backend/.git
rm -rf app/frontend/.git
```

> [!WARNING]
> Deleting `.git` permanently removes the separate Git commit history inside `app/backend` and `app/frontend`. Only run this if you want them tracked directly by the outer repository.

If you already ran `git add .` before removing the `.git` folders, clear them from the Git index and re-add:

```bash
git rm --cached app/backend
git rm --cached app/frontend
git add .
```

> [!TIP]
> If you actually want to keep them as separate repositories instead, use `git submodule add <url> app/backend` as suggested in Git's hint.

---

## Template for New Entries

Copy this block when adding a new issue to keep this guide consistent:

````markdown
## N. <Tool / Area>: <Short Problem Title>

**Category:** <Category>  
**Severity:** Warning | Error | Mistake

### Error / Warning Output

```text
<paste error or warning here>
```

### Why It Happens

<brief explanation>

### Solution

```bash
<commands or fix>
```
````
