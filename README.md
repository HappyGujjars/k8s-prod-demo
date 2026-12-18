# 🚀 Happy Platform

A local Kubernetes platform setup powered by **Kind (Kubernetes in Docker)**, **Cilium (eBPF CNI + Hubble)**, and **Kustomize**, built incrementally to mirror production-style cluster topology and workloads.

---

## 🏗️ Cluster Overview

| Property | Value |
| :--- | :--- |
| **Cluster Name** | `k8prod` |
| **Control Plane Nodes** | `1` |
| **Worker Nodes** | `3` |
| **CNI Plugin** | **Cilium** `1.20.5` (with Hubble & Hubble UI enabled; default Kind CNI disabled) |
| **API Server Endpoint** | `0.0.0.0:6443` (`127.0.0.1`, `localhost`, `k8s.local`) |
| **Target Namespace** | `practice` |

---

## 📁 Repository Structure

```text
k8s-prod-demo/
├── app/
│   ├── backend/                   # NestJS API service (TypeScript, PostgreSQL/Sequelize, Redis)
│   │   ├── src/
│   │   ├── test/
│   │   ├── Dockerfile
│   │   ├── Dockerfile-single-stage
│   │   ├── Jenkinsfile
│   │   └── package.json
│   └── frontend/                  # React + Vite web app (TypeScript, Redux Toolkit, Nginx)
│       ├── src/
│       ├── public/
│       ├── Dockerfile
│       ├── nginx.conf
│       ├── Jenkinsfile
│       └── package.json
├── cluster/
│   └── kind.yaml                  # Kind cluster topology & kubeadm SAN config
├── platform/
│   └── cilium/
│       ├── cilium-values.yaml     # Helm values (Hubble, TLS, Istio ambient prep)
│       └── setupCommand.md        # Cilium Helm installation commands
├── docs/
│   ├── DECISIONS.md               # Architecture & tooling decisions
│   └── TROUBLESHOOTING.md         # Issues, warnings & fixes encountered during setup
└── README.md
```

---

## 🧩 Application Stack

### Frontend (`app/frontend`)

- **Framework:** React `19` with Vite `6` & TypeScript
- **State & Forms:** Redux Toolkit, React Redux, Formik, Zod
- **UI & Styling:** SCSS, `lucide-react`, `sonner`
- **HTTP & Testing:** Axios, Vitest, React Testing Library
- **Containerization:** `Dockerfile` with `nginx.conf` (plus `Jenkinsfile` and `.env.example`)

### Backend (`app/backend`)

- **Framework:** NestJS `11` (Express platform) with TypeScript
- **Data Layer:** PostgreSQL (`pg`, `sequelize-typescript`, `@nestjs/sequelize`) & Redis (`ioredis`)
- **Validation & Docs:** Zod, Swagger (`@nestjs/swagger`)
- **Auth & Utilities:** `jsonwebtoken`, `bcryptjs`, `dotenv`
- **Testing:** Jest & Supertest (unit & e2e)
- **Containerization:** Multi-stage `Dockerfile` and `Dockerfile-single-stage` (plus `Jenkinsfile` and `.env.example`)

> [!TIP]
> Run local development checks inside each app folder using `npm run dev` (frontend) or `npm run start:dev` (backend), and refer to each folder's `.env.example` for environment configuration.

---

## ⚙️ Prerequisites

Make sure the following tools are installed and running on your machine:

- [Docker](https://docs.docker.com/get-docker/)
- [Kind](https://kind.sigs.k8s.io/docs/user/quick-start/#installation)
- [kubectl](https://kubernetes.io/docs/tasks/tools/)
- [Helm](https://helm.sh/docs/intro/install/) *(for installing Cilium)*
- [Node.js](https://nodejs.org/) *(optional — for running `app/frontend` and `app/backend` locally)*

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
> `disableDefaultCNI` is set to `true` in `cluster/kind.yaml`, so nodes will remain in `NotReady` state until Cilium is installed in Step 2.

### Step 2: Install Cilium CNI & Hubble

Add the Cilium Helm repository and install Cilium `1.20.5` with the custom values in `platform/cilium/cilium-values.yaml`:

```bash
helm repo add cilium https://helm.cilium.io/ && helm repo update

CILIUM_VERSION=1.20.5
helm upgrade --install cilium cilium/cilium \
  --version "$CILIUM_VERSION" \
  -n kube-system \
  -f platform/cilium/cilium-values.yaml \
  --wait
```

This configuration enables:

- **Kubernetes IPAM** (`ipam.mode: kubernetes`) with `kubeProxyReplacement: false` for Kind compatibility
- **Istio ambient compatibility** (`cni.exclusive: false` and `socketLB.hostNamespaceOnly: true`)
- **Hubble Observability** (`hubble.enabled: true`, `relay.enabled: true`, `ui.enabled: true`) with **TLS enabled** (including `hubble.relay.tls.server.enabled: true` and CronJob-based auto-rotation)

---

## 🗺️ Upgrade Roadmap

Track incremental platform additions here as the setup grows:

- [x] **Step 1:** Bootstrap Kind cluster (`1 control-plane` + `3 worker` nodes)
- [x] **Step 2:** Install Cilium CNI & Hubble observability (`platform/cilium`)
- [x] **Step 3:** Add application source code (`app/frontend` & `app/backend`)
- [ ] **Step 4:** Apply base Kubernetes manifests & `practice` namespace
- [ ] **Step 5:** Deploy Database & Cache stack (`k8s/base/database&cache`)
- [ ] **Step 6:** Containerize and deploy `frontend` & `backend` workloads

---

## 📚 Documentation

- [Architecture & Tooling Decisions](docs/DECISIONS.md) — Why Cilium and other platform choices were made
- [Troubleshooting Guide](docs/TROUBLESHOOTING.md) — Warnings, errors, and fixes encountered during setup (including Cilium Hubble TLS & Git embedded repo warnings)

---

## ⚡ Quick Commands

```bash
# List all Kind clusters
kind get clusters

# Check node status
kubectl get nodes

# Check Cilium & Hubble pods
kubectl get pods -n kube-system

# Delete the cluster when tearing down
kind delete cluster --name k8prod
```
