"use client";

import { useEffect, useState } from "react";
import { Card, Button, Input, Select, Badge } from "@/components/ui";

export default function AgentsPage() {
  const [tokens, setTokens] = useState<Array<{ id: string; name: string; scopes: string; expiresAt: string; lastUsedAt: string | null }>>([]);
  const [auditLog, setAuditLog] = useState<Array<{ toolName: string; outcome: string; agentName: string; createdAt: string }>>([]);
  const [pending, setPending] = useState<Array<{ id: string; toolName: string; payload: string; agentName: string }>>([]);
  const [newToken, setNewToken] = useState<{ rawToken?: string; mcpConfig?: object } | null>(null);
  const [form, setForm] = useState({ name: "Claude Desktop", scopes: "finance:read,finance:write", expiresInDays: "90" });

  async function load() {
    const [tokensRes, auditRes, pendingRes] = await Promise.all([
      fetch("/api/v1/agents/tokens"),
      fetch("/api/v1/agents/tokens?view=audit-log"),
      fetch("/api/v1/agents/tokens?view=pending"),
    ]);
    setTokens(await tokensRes.json());
    setAuditLog(await auditRes.json());
    setPending(await pendingRes.json());
  }

  useEffect(() => { load(); }, []);

  async function createToken(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/agents/tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        scopes: form.scopes.split(","),
        expiresInDays: parseInt(form.expiresInDays),
      }),
    });
    setNewToken(await res.json());
    load();
  }

  async function revokeToken(id: string) {
    await fetch(`/api/v1/agents/tokens/${id}`, { method: "DELETE" });
    load();
  }

  async function approve(id: string) {
    await fetch("/api/v1/agents/tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "approve", confirmationId: id }),
    });
    load();
  }

  async function reject(id: string) {
    await fetch("/api/v1/agents/tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reject", confirmationId: id }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Agent Connections</h1>
        <p className="text-slate-500">Hubungkan Claude, Cursor, atau Codex via MCP</p>
      </div>

      <Card title="Buat Agent Token">
        <form onSubmit={createToken} className="grid gap-4 md:grid-cols-3">
          <Input label="Nama Agent" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Select label="Scopes" value={form.scopes} onChange={(e) => setForm({ ...form, scopes: e.target.value })}>
            <option value="finance:read">Read Only</option>
            <option value="finance:read,finance:write">Read + Write</option>
            <option value="finance:read,finance:write,finance:admin">Full Access</option>
          </Select>
          <Input label="Expires (days)" type="number" value={form.expiresInDays} onChange={(e) => setForm({ ...form, expiresInDays: e.target.value })} />
          <Button type="submit">Generate Token</Button>
        </form>

        {newToken?.rawToken && (
          <div className="mt-4 rounded-lg bg-slate-900 p-4">
            <p className="mb-2 text-sm text-amber-400">Simpan token ini — tidak akan ditampilkan lagi!</p>
            <code className="block break-all text-xs text-emerald-400">{newToken.rawToken}</code>
            {newToken.mcpConfig && (
              <pre className="mt-4 overflow-x-auto text-xs text-slate-300">{JSON.stringify(newToken.mcpConfig, null, 2)}</pre>
            )}
          </div>
        )}
      </Card>

      {pending.length > 0 && (
        <Card title={`Pending Confirmations (${pending.length})`}>
          {pending.map((p) => (
            <div key={p.id} className="flex items-center justify-between border-b py-3 last:border-0">
              <div>
                <p className="font-medium">{p.toolName}</p>
                <p className="text-xs text-slate-500">{p.agentName}</p>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => approve(p.id)}>Approve</Button>
                <Button variant="danger" onClick={() => reject(p.id)}>Reject</Button>
              </div>
            </div>
          ))}
        </Card>
      )}

      <Card title="Active Tokens">
        {tokens.map((t) => (
          <div key={t.id} className="flex items-center justify-between border-b py-3 last:border-0">
            <div>
              <p className="font-medium">{t.name}</p>
              <p className="text-xs text-slate-500">{t.scopes} · Exp: {new Date(t.expiresAt).toLocaleDateString("id-ID")}</p>
            </div>
            <Button variant="danger" onClick={() => revokeToken(t.id)}>Revoke</Button>
          </div>
        ))}
      </Card>

      <Card title="Audit Log">
        <div className="max-h-64 overflow-y-auto space-y-2">
          {auditLog.map((log, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <span>{new Date(log.createdAt).toLocaleString("id-ID")} — {log.toolName}</span>
              <Badge variant={log.outcome === "success" ? "success" : "danger"}>{log.outcome}</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
