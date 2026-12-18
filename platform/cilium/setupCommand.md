helm repo add cilium https://helm.cilium.io/ && helm repo update
helm search repo cilium/cilium --versions | head -5     
CILIUM_VERSION=1.20.5       
source platform/versions.env
helm upgrade --install cilium cilium/cilium \
  --version "$CILIUM_VERSION" \
  -n kube-system \
  -f platform/cilium/cilium-values.yaml \
  --wait

  