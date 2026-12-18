# 🚀 Happy Platform

A local Kubernetes platform setup powered by **Kind (Kubernetes in Docker)** and **Kustomize**, built incrementally to mirror production-style cluster topology and workloads.


## 🏗️ Cluster Overview

| Property | Value |
| :--- | :--- |
| **Cluster Name** | `k8prod` |
| **Control Plane Nodes** | `1` |
| **Worker Nodes** | `3` |
| **Default CNI** | Disabled (`disableDefaultCNI: true` — ready for custom CNI) |
| **API Server Endpoint** | `0.0.0.0:6443` (`127.0.0.1`, `localhost`, `k8s.local`) |
| **Target Namespace** | `practice` |

---

## 📁 Repository Structure

```text
k8s-prod-demo/
├── cluster/
│   └── kind.yaml      # Kind cluster topology & kubeadm SAN 
└── README.md
```

---

## ⚙️ Prerequisites

Make sure the following tools are installed and running on your machine:

- [Docker](https://docs.docker.com/get-docker/)
- [Kind](https://kind.sigs.k8s.io/docs/user/quick-start/#installation)
- [kubectl](https://kubernetes.io/docs/tasks/tools/)

---

## 🛠️ Step-by-Step Setup

### Step 1: Create the Kind Cluster

Spin up the `k8prod` cluster with **1 control-plane** and **3 worker** nodes using the Kind configuration:

```bash
kind create cluster --config=cluster/kind.yaml
```

Verify that the cluster and nodes are created:

```bash
kubectl cluster-info --context kind-k8prod
kubectl get nodes -o wide
```

> [!NOTE]
> `disableDefaultCNI` is set to `true` in `cluster/kind.yaml`, so nodes will remain in `NotReady` state until a CNI plugin (e.g., Cilium or Calico) is installed in the next upgrade step.

---

## 🗺️ Upgrade Roadmap

Track incremental platform additions here as the setup grows:

- [x] **Step 1:** Bootstrap Kind cluster (`1 control-plane` + `3 worker` nodes)
- [ ] **Step 2:** Install CNI plugin (network layer)
- [ ] **Step 3:** Apply base Kubernetes manifests & `practice` namespace
- [ ] **Step 4:** Deploy Database & Cache stack (`k8s/base/database&cache`)

---

## ⚡ Quick Commands

```bash
# List all Kind clusters
kind get clusters

# Check node status
kubectl get nodes

# Delete the cluster when tearing down
kind delete cluster --name k8prod
```
