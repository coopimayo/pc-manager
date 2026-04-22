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
import { addSpeciesFeature, deleteSpeciesFeature } from "./actions";
import type { SpeciesFeature } from "@/generated/prisma/client";
import { Plus, Trash2, Loader2 } from "lucide-react";

const LEVELS = Array.from({ length: 20 }, (_, i) => i + 1);

function FeatureRow({ feature, speciesId }: { feature: SpeciesFeature; speciesId: string }) {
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
        aria-label="Delete feature"
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
      </button>
    </div>
  );
}

function AddFeatureForm({ speciesId, onDone }: { speciesId: string; onDone: () => void }) {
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
        await addSpeciesFeature({ speciesId, name, description, gainedAtLevel });
        onDone();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to add feature.");
      }
    });
  }

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
      <p className="text-sm font-semibold">New Trait</p>
      <div className="grid grid-cols-[1fr_auto] gap-3">
        <div className="space-y-1">
          <label className="text-xs font-medium">Name</label>
          <Input placeholder="Darkvision" value={name} onChange={(e) => setName(e.target.value)} />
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

export function SpeciesFeatureManager({
  speciesId,
  initialFeatures,
}: {
  speciesId: string;
  initialFeatures: SpeciesFeature[];
}) {
  const [showForm, setShowForm] = useState(false);

  const sorted = [...initialFeatures].sort((a, b) =>
    a.gainedAtLevel !== b.gainedAtLevel
      ? a.gainedAtLevel - b.gainedAtLevel
      : a.name.localeCompare(b.name)
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Traits</h2>
        {!showForm && (
          <Button size="sm" variant="outline" onClick={() => setShowForm(true)}>
            <Plus className="mr-1 h-3.5 w-3.5" /> Add Trait
          </Button>
        )}
      </div>

      {showForm && <AddFeatureForm speciesId={speciesId} onDone={() => setShowForm(false)} />}

      {sorted.length === 0 && !showForm ? (
        <p className="text-sm text-muted-foreground">
          No traits yet. Add the abilities this race grants.
        </p>
      ) : (
        <div className="space-y-2">
          {sorted.map((f) => (
            <FeatureRow key={f.id} feature={f} speciesId={speciesId} />
          ))}
        </div>
      )}
    </div>
  );
}
