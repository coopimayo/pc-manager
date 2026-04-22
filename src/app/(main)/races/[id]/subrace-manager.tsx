"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { addSubrace, deleteSubrace, addSubraceFeature, deleteSpeciesFeature } from "./actions";
import type { SpeciesFeature, Subspecies } from "@/generated/prisma/client";
import { Plus, Trash2, Loader2, ChevronDown, ChevronRight } from "lucide-react";

type SubraceWithFeatures = Subspecies & { features: SpeciesFeature[] };

const ABILITY_SCORES = ["STR", "DEX", "CON", "INT", "WIS", "CHA"] as const;
type AbilityScore = (typeof ABILITY_SCORES)[number];
const LEVELS = Array.from({ length: 20 }, (_, i) => i + 1);

// ── Subrace feature row ──────────────────────────────────────────────────────

function SubraceFeatureRow({
  feature,
  speciesId,
}: {
  feature: SpeciesFeature;
  speciesId: string;
}) {
  const [isPending, startTransition] = useTransition();
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border p-3">
      <span className="mt-0.5 flex h-6 min-w-[2.5rem] items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground">
        L{feature.gainedAtLevel}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold">{feature.name}</p>
        <p className="mt-0.5 text-xs text-muted-foreground whitespace-pre-wrap">{feature.description}</p>
      </div>
      <button
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => deleteSpeciesFeature(feature.id, speciesId))}
        className="mt-0.5 shrink-0 text-muted-foreground hover:text-destructive transition-colors disabled:opacity-40"
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
      </button>
    </div>
  );
}

// ── Add subrace feature form ─────────────────────────────────────────────────

function AddSubraceFeatureForm({
  subspeciesId,
  speciesId,
  onDone,
}: {
  subspeciesId: string;
  speciesId: string;
  onDone: () => void;
}) {
  const [name, setName] = useState("");
  const [gainedAtLevel, setGainedAtLevel] = useState(1);
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function submit() {
    if (!name.trim()) { setError("Name is required."); return; }
    if (!description.trim()) { setError("Description is required."); return; }
    setError("");
    startTransition(async () => {
      try {
        await addSubraceFeature({ subspeciesId, speciesId, name, description, gainedAtLevel });
        onDone();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to add trait.");
      }
    });
  }

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
      <p className="text-sm font-semibold">New Trait</p>
      <div className="grid grid-cols-[1fr_auto] gap-3">
        <div className="space-y-1">
          <label className="text-xs font-medium">Name</label>
          <Input placeholder="Stonecunning" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium">Level</label>
          <Select value={String(gainedAtLevel)} onValueChange={(v) => v && setGainedAtLevel(Number(v))}>
            <SelectTrigger className="w-20">
              <SelectValue>{(v: string | null) => v ?? "—"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {LEVELS.map((l) => (
                <SelectItem key={l} value={String(l)}>{l}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1">
        <label className="text-xs font-medium">Description</label>
        <textarea
          placeholder="Describe what this trait does…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex gap-2 justify-end">
        <Button variant="outline" size="sm" onClick={onDone} disabled={isPending}>Cancel</Button>
        <Button size="sm" onClick={submit} disabled={isPending}>
          {isPending && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}
          Add Trait
        </Button>
      </div>
    </div>
  );
}

// ── Single subrace card ──────────────────────────────────────────────────────

function SubraceCard({
  subrace,
  speciesId,
}: {
  subrace: SubraceWithFeatures;
  speciesId: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showFeatureForm, setShowFeatureForm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const asi = JSON.parse(subrace.abilityScoreIncrease) as Partial<Record<AbilityScore, number>>;
  const asiEntries = Object.entries(asi).filter(([, v]) => v && v > 0);

  const sortedFeatures = [...subrace.features].sort((a, b) =>
    a.gainedAtLevel !== b.gainedAtLevel
      ? a.gainedAtLevel - b.gainedAtLevel
      : a.name.localeCompare(b.name)
  );

  return (
    <div className="rounded-lg border border-border">
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer select-none"
        onClick={() => setExpanded((v) => !v)}
      >
        {expanded ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">{subrace.name}</p>
          {asiEntries.length > 0 && (
            <p className="text-xs text-muted-foreground">
              {asiEntries.map(([a, v]) => `${a} +${v}`).join(", ")}
            </p>
          )}
        </div>
        <button
          type="button"
          disabled={isPending}
          onClick={(e) => {
            e.stopPropagation();
            startTransition(() => deleteSubrace(subrace.id, speciesId));
          }}
          className="shrink-0 text-muted-foreground hover:text-destructive transition-colors disabled:opacity-40"
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
        </button>
      </div>

      {expanded && (
        <div className="border-t border-border px-4 py-4 space-y-4">
          {subrace.description && (
            <p className="text-sm text-muted-foreground">{subrace.description}</p>
          )}

          {/* Traits */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Traits</p>
              {!showFeatureForm && (
                <Button size="sm" variant="outline" onClick={() => setShowFeatureForm(true)}>
                  <Plus className="mr-1 h-3.5 w-3.5" /> Add Trait
                </Button>
              )}
            </div>
            {showFeatureForm && (
              <AddSubraceFeatureForm
                subspeciesId={subrace.id}
                speciesId={speciesId}
                onDone={() => setShowFeatureForm(false)}
              />
            )}
            {sortedFeatures.length === 0 && !showFeatureForm ? (
              <p className="text-xs text-muted-foreground">No traits yet.</p>
            ) : (
              <div className="space-y-2">
                {sortedFeatures.map((f) => (
                  <SubraceFeatureRow key={f.id} feature={f} speciesId={speciesId} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Add subrace form ─────────────────────────────────────────────────────────

function AddSubraceForm({
  speciesId,
  onDone,
}: {
  speciesId: string;
  onDone: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [asiMap, setAsiMap] = useState<Partial<Record<AbilityScore, number>>>({});
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function setAsi(ability: AbilityScore, value: number) {
    setAsiMap((prev) => {
      const next = { ...prev };
      if (value === 0) delete next[ability];
      else next[ability] = value;
      return next;
    });
  }

  function submit() {
    if (!name.trim()) { setError("Name is required."); return; }
    setError("");
    startTransition(async () => {
      try {
        await addSubrace(speciesId, {
          name,
          description,
          abilityScoreIncrease: asiMap as Record<string, number>,
        });
        onDone();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to add subrace.");
      }
    });
  }

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-4">
      <p className="text-sm font-semibold">New Subrace</p>

      <div className="space-y-1.5">
        <label className="text-xs font-medium">Name</label>
        <Input placeholder="Hill Dwarf" value={name} onChange={(e) => setName(e.target.value)} />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium">Description</label>
        <textarea
          placeholder="A brief description…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium">Ability Score Increase</label>
        <p className="text-xs text-muted-foreground">Set the bonus this subrace grants (0 = none).</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {ABILITY_SCORES.map((ability) => (
            <div key={ability} className="space-y-1 text-center">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{ability}</label>
              <Input
                type="number"
                min={0}
                max={4}
                value={asiMap[ability] ?? 0}
                onChange={(e) => setAsi(ability, Math.max(0, Math.min(4, Number(e.target.value) || 0)))}
                className="text-center"
              />
            </div>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2 justify-end">
        <Button variant="outline" size="sm" onClick={onDone} disabled={isPending}>Cancel</Button>
        <Button size="sm" onClick={submit} disabled={isPending}>
          {isPending && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}
          Add Subrace
        </Button>
      </div>
    </div>
  );
}

// ── Manager (public export) ──────────────────────────────────────────────────

export function SubraceManager({
  speciesId,
  initialSubraces,
}: {
  speciesId: string;
  initialSubraces: SubraceWithFeatures[];
}) {
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Subraces</h2>
        {!showForm && (
          <Button size="sm" variant="outline" onClick={() => setShowForm(true)}>
            <Plus className="mr-1 h-3.5 w-3.5" /> Add Subrace
          </Button>
        )}
      </div>

      {showForm && (
        <AddSubraceForm speciesId={speciesId} onDone={() => setShowForm(false)} />
      )}

      {initialSubraces.length === 0 && !showForm ? (
        <p className="text-sm text-muted-foreground">
          No subraces yet. Once added, characters must pick a subrace instead of this race directly.
        </p>
      ) : (
        <div className="space-y-2">
          {initialSubraces.map((sub) => (
            <SubraceCard key={sub.id} subrace={sub} speciesId={speciesId} />
          ))}
        </div>
      )}
    </div>
  );
}
