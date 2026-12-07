# Consent service on Kubernetes

Manifests used for www.europesip.com (k3s with Traefik 3 and CloudNativePG). Change the host in
`40-ingressroute.yaml`, `ALLOWED_ORIGINS` in `30-deployment.yaml`, the storage class in `10-database.yaml` and the
`europesip.com/*` labels (they feed the cost allocation by product) for your cluster.

| File | What |
|---|---|
| `00-namespace.yaml` | Namespace `consent` with Pod Security `baseline` (warn `restricted`) and cost labels |
| `10-database.yaml` | CloudNativePG `Cluster` `consent-db`: 1 instance, 1 Gi, database and owner `consent`; secret `consent-db-app` |
| `20-configmap.yaml` | The service code (**generated**: `npm run build:k8s`) |
| `30-deployment.yaml` | `python:3.12.8-slim`, `pg8000` and its dependencies installed with pinned versions by an initContainer, non-root, read-only root filesystem, no capabilities; Service and NetworkPolicy (only Traefik) |
| `40-ingressroute.yaml` | `Host(www.europesip.com) && Path(/consent) && Method(POST)` with `rateLimit` (10/min, burst 10 per client) and `buffering` (4 KB) |

```bash
kubectl apply -f 00-namespace.yaml -f 10-database.yaml
kubectl -n consent wait --for=condition=Ready clusters.postgresql.cnpg.io/consent-db --timeout=300s
kubectl apply -f 20-configmap.yaml -f 30-deployment.yaml -f 40-ingressroute.yaml
kubectl -n consent rollout status deploy/consent-service
```

Check:

```bash
curl -si -X POST https://www.example.com/consent -H 'Content-Type: application/json' -H 'Origin: https://www.example.com' \
  -d '{"consentId":"00000000-0000-4000-8000-000000000001","revision":1,"categories":{"necessary":true,"analytics":false},"action":"reject_all"}'
kubectl -n consent exec consent-db-1 -c postgres -- psql -U postgres -d consent \
  -c "select consent_id, policy_revision, categories, action, decided_at, ip_prefix, ua_family, language from consent_record order by id desc limit 5"
```

The client address must reach Traefik (a `LoadBalancer` with `externalTrafficPolicy: Local` or the PROXY protocol);
otherwise both the rate limit and the truncated IP see the load balancer address.

Backups: the consent records are the proof of consent; include the namespace in your backup schedule (for example a
Velero schedule) or configure CloudNativePG backups to object storage.

Update the code: `npm run build:k8s && kubectl apply -f 20-configmap.yaml && kubectl -n consent rollout restart deploy/consent-service`.
Remove everything: `kubectl delete ns consent` (the volume of the database follows the reclaim policy of its storage class).
