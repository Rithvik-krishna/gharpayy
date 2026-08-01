import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/lib/store";
import { ConfidenceBar, IntentChip, StageBadge } from "@/components/atoms";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMemo, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import type { LeadStage } from "@/lib/types";
import { useMountedNow } from "@/hooks/use-now";

export const Route = createFileRoute("/leads")({
  head: () => ({
    meta: [{ title: "Leads — Gharpayy" }, { name: "description", content: "Every lead, ranked by deal probability, one click into the control panel." }],
  }),
  component: LeadsPage,
});

function LeadsPage() {
  const { leads, tcms, selectLead, logCall, sendMessage } = useApp();
  const [, mounted] = useMountedNow();
  const [q, setQ] = useState("");
  const [stage, setStage] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"confidence" | "moveIn" | "updated">("confidence");

  const filtered = useMemo(() => {
    const list = leads.filter((l) => {
      if (q) {
        const term = q.trim().toLowerCase();
        const nameMatch = l.name.toLowerCase().includes(term);
        const phoneMatch = l.phone.includes(term);
        const emailMatch = l.email?.toLowerCase().includes(term);
        const companyMatch = l.company?.toLowerCase().includes(term);
        const sourceMatch = l.source.toLowerCase().includes(term);
        const areaMatch = l.preferredArea.toLowerCase().includes(term);
        const budgetMatch = String(l.budget).includes(term);
        const tagsMatch = l.tags?.some((t) => t.toLowerCase().includes(term));
        
        if (
          !nameMatch &&
          !phoneMatch &&
          !emailMatch &&
          !companyMatch &&
          !sourceMatch &&
          !areaMatch &&
          !budgetMatch &&
          !tagsMatch
        ) {
          return false;
        }
      }
      if (stage !== "all" && l.stage !== stage) return false;
      return true;
    });
    list.sort((a, b) => {
      if (sortBy === "confidence") return b.confidence - a.confidence;
      if (sortBy === "moveIn") return +new Date(a.moveInDate) - +new Date(b.moveInDate);
      return +new Date(b.updatedAt) - +new Date(a.updatedAt);
    });
    return list;
  }, [leads, q, stage, sortBy]);

  return (
    <AppShell>
      <div className="space-y-4">
        <header className="flex items-end justify-between flex-wrap gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight">Leads</h1>
            <p className="text-sm text-muted-foreground">{filtered.length} of {leads.length} · ranked by deal probability</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, email, tags…" className="h-9 w-64 text-sm" />
            <Select value={stage} onValueChange={setStage}>
              <SelectTrigger className="h-9 w-44 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All stages</SelectItem>
                {(["new","contacted","interested","qualified","negotiation","won","lost"] as LeadStage[]).map((s) => (
                  <SelectItem key={s} value={s} className="capitalize">{s.replace("-", " ")}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
              <SelectTrigger className="h-9 w-44 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="confidence">Sort: Confidence</SelectItem>
                <SelectItem value="moveIn">Sort: Move-in date</SelectItem>
                <SelectItem value="updated">Sort: Last updated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </header>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="grid grid-cols-12 px-4 py-2 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold border-b border-border bg-muted/40">
            <div className="col-span-3">Lead / Assigned</div>
            <div className="col-span-2">Stage</div>
            <div className="col-span-2">Intent · score</div>
            <div className="col-span-2">Area · budget</div>
            <div className="col-span-2">Quick Actions</div>
            <div className="col-span-1 text-right">Updated</div>
          </div>
          <div className="divide-y divide-border">
            {filtered.map((l) => {
              const tcm = tcms.find((t) => t.id === l.assignedTcmId);
              return (
                <div key={l.id} className="w-full text-left grid grid-cols-12 px-4 py-3 items-center hover:bg-accent/5 transition-colors">
                  <button
                    onClick={() => selectLead(l.id)}
                    className="col-span-3 text-left focus:outline-none"
                  >
                    <div className="font-medium text-sm text-foreground">{l.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {l.phone} · {tcm?.name ?? "—"}
                    </div>
                  </button>
                  <div className="col-span-2"><StageBadge stage={l.stage} /></div>
                  <div className="col-span-2 flex items-center gap-2">
                    <IntentChip intent={l.intent} />
                    <ConfidenceBar value={l.confidence} />
                  </div>
                  <div className="col-span-2 text-xs">
                    <div>{l.preferredArea}</div>
                    <div className="text-muted-foreground">₹{(l.budget / 1000).toFixed(0)}k</div>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => { logCall(l.id); toast.success(`Call logged for ${l.name}`); }}
                      className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                      title="Log Call"
                    >
                      <span className="text-xs">☎</span>
                    </button>
                    <a
                      href={`https://api.whatsapp.com/send?phone=${l.phone.replace(/[^0-9+]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => sendMessage(l.id, "WhatsApp template sent")}
                      className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors flex items-center"
                      title="WhatsApp Check-in"
                    >
                      <span className="text-xs">💬</span>
                    </a>
                    <a
                      href={`mailto:${l.email || "hello@gharpayy.com"}`}
                      className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors flex items-center"
                      title="Email Lead"
                    >
                      <span className="text-xs">✉</span>
                    </a>
                    <button
                      onClick={() => selectLead(l.id, "activities")}
                      className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                      title="Add Note / Timeline"
                    >
                      <span className="text-xs">📝</span>
                    </button>
                  </div>
                  <div className="col-span-1 text-right text-[11px] text-muted-foreground">
                    {mounted ? formatDistanceToNow(new Date(l.updatedAt), { addSuffix: true }) : "—"}
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="text-center py-12 text-sm text-muted-foreground">No leads match.</div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
