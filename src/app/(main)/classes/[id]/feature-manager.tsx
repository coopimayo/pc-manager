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
import { addClassFeature, deleteClassFeature } from "./actions";
import type { ClassFeature } from "@/generated/prisma/client";
import { Plus, Trash2, Loader2 } from "lucide-react";

const LEVELS = Array.from({ length: 20 }, (_, i) => i + 1);

type Props = {
  classId: string;
  initialFeatures: ClassFeature[];
};

function FeatureRow({
  feature,
  classId,
}: {
  feature: ClassFeature;
  classId: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-start gap-3 rounded-lg border border-border p-3">
      <span className="mt-0.5 flex h-6 min-w-[2.5rem] items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground">
        L{feature.level}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold">{feature.name}</p>
        <p className="mt-0.5 text-xs text-muted-foreground whitespace-pre-wrap">{feature.description}</p>
      </div>
      <button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(() => deleteClassFeature(feature.id, classId))
        }
        className="mt-0.5 shrink-0 text-muted-foreground hover:text-destructive transition-colors disabled:opacity-40"
        aria-label="Delete feature"
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Trash2 className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}

function AddFeatureForm({
  classId,
  onDone,
}: {
  classId: string;
  onDone: () => void;
}) {
  const [name, setName] = useState("");
  const [level, setLevel] = useState(1);
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function submit() {
    if (!name.trim()) { setError("Name is required."); return; }
    if (!description.trim()) { setError("Description is required."); return; }
    setError("");
    startTransition(async () => {
      try {
        await addClassFeature({ classId, name, level, description });
        onDone();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to add feature.");
      }
    });
  }

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
      <p className="text-sm font-semibold">New Feature</p>
      <div className="grid grid-cols-[1fr_auto] gap-3">
        <div className="space-y-1">
          <label className="text-xs font-medium">Name</label>
          <Input
            placeholder="Second Wind"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium">Level</label>
          <Select value={String(level)} onValueChange={(v) => v && setLevel(Number(v))}>
            <SelectTrigger className="w-20">
              <SelectValue>{(v: string | null) => v ? `${v}` : "—"}</SelectValue>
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
          placeholder="Describe what this feature does…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex gap-2 justify-end">
        <Button variant="outline" size="sm" onClick={onDone} disabled={isPending}>
          Cancel
        </Button>
        <Button size="sm" onClick={submit} disabled={isPending}>
          {isPending && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}
          Add Feature
        </Button>
      </div>
    </div>
  );
}

export function FeatureManager({ classId, initialFeatures }: Props) {
  const [showForm, setShowForm] = useState(false);

  const byLevel = [...initialFeatures].sort((a, b) =>
    a.level !== b.level ? a.level - b.level : a.name.localeCompare(b.name)
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Features</h2>
        {!showForm && (
          <Button size="sm" variant="outline" onClick={() => setShowForm(true)}>
            <Plus className="mr-1 h-3.5 w-3.5" />
            Add Feature
          </Button>
        )}
      </div>

      {showForm && (
        <AddFeatureForm classId={classId} onDone={() => setShowForm(false)} />
      )}

      {byLevel.length === 0 && !showForm ? (
        <p className="text-sm text-muted-foreground">
          No features yet. Add the abilities this class grants at each level.
        </p>
      ) : (
        <div className="space-y-2">
          {byLevel.map((f) => (
            <FeatureRow key={f.id} feature={f} classId={classId} />
          ))}
        </div>
      )}
    </div>
  );
}
