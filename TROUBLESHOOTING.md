our first warning
WARNINGS:
- WARNING: TLS is not enabled for the Hubble Relay server (hubble.relay.tls.server.enabled=false).
  This means Hubble Relay communications may not be encrypted. For more information about the security
  implications and suggested controls, please see: https://docs.cilium.io/en/stable/security/threat-model/#hubble-data-attacker

Your release version is 1.20.5.

Why it come

Think we have one node and we are running 10po

Now cilium agent collect all network traffic of pods
and now  Hubble Relay collect this data in encrypted way(tls by default enable)
Now Hubble ui collect this data from ralay buy default it is not encrypted
thay why the error come

