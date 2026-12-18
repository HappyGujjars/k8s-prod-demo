# Architecture & Tooling Decisions

A log of key platform decisions made while building **Happy Platform**, documenting *what* we chose and *why*.

---

## Table of Contents

1. [Use Cilium as the Kubernetes CNI](#1-use-cilium-as-the-kubernetes-cni)

---

## 1. Use Cilium as the Kubernetes CNI

**Category:** Kubernetes / Networking  
**Status:** Accepted  
**Version:** `1.20.5`  
**Config:** [`platform/cilium/cilium-values.yaml`](../platform/cilium/cilium-values.yaml)

### Decision

Disable Kind's default CNI (`disableDefaultCNI: true` in `cluster/kind.yaml`) and use **Cilium** as the cluster networking layer.

### Why We Chose Cilium

| Benefit | Description |
| :--- | :--- |
| **eBPF Kernel-Level Networking** | Uses **eBPF** out of the box to handle packet forwarding and networking directly in the Linux kernel. |
| **Built-in Observability** | Provides deep network flow visibility through **Hubble**, **Hubble Relay**, and **Hubble UI** (enabled in `cilium-values.yaml`). |
| **Enhanced Security** | Supports granular workload security controls using **CiliumNetworkPolicy**. |
| **Istio Compatibility** | Works alongside **Istio** (configured with Istio Ambient compatibility settings in mind). |

### Key Configuration Choices

In [`platform/cilium/cilium-values.yaml`](../platform/cilium/cilium-values.yaml):

- **`cni.exclusive: false`** — Prevents Cilium from overwriting other CNI configurations such as `istio-cni`.
- **`socketLB.hostNamespaceOnly: true`** — Keeps socket-level load balancing in the host namespace so Istio Ambient traffic redirection isn't bypassed.
- **`hubble.enabled: true`** (with Relay, UI, and TLS auto-rotation via `cronJob`) — Enables encrypted flow observability across the cluster.

---

## Template for New Decisions

Copy this block when adding a new decision to keep this log consistent:

````markdown
## N. <Short Decision Title>

**Category:** <Category>  
**Status:** Proposed | Accepted | Deprecated  
**Config:** <optional link to config file>

### Decision

<what was chosen>

### Why We Chose It

- <reason 1>
- <reason 2>
````
