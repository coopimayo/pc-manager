"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Loader2 } from "lucide-react";
import { createNewClass } from "../characters/new/actions";

const HIT_DICE = [4, 6, 8, 10, 12] as const;

export function CreateClassButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [hitDie, setHitDie] = useState(8);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function reset() {
    setName("");
    setDescription("");
    setHitDie(8);
    setError("");
    setOpen(false);
  }

  function submit() {
    if (!name.trim()) { setError("Name is required."); return; }
    if (!description.trim()) { setError("Description is required."); return; }
    setError("");
    startTransition(async () => {
      try {
        const created = await createNewClass({ name, description, hitDie });
        router.push(`/classes/${created.id}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to create class.");
      }
    });
  }

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4 mr-1" /> New Class
      </Button>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
      <p className="text-sm font-medium">New Class</p>
      <Input
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoFocus
      />
      <textarea
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
        className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
      />
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Hit Die</span>
        <div className="flex gap-1">
          {HIT_DICE.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setHitDie(d)}
              className={`rounded-md border px-2.5 py-1 text-sm transition-colors ${
                hitDie === d
                  ? "border-primary bg-primary/10 text-primary font-medium"
                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              d{d}
            </button>
          ))}
        </div>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex gap-2">
        <Button size="sm" onClick={submit} disabled={isPending}>
          {isPending && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}
          Create
        </Button>
        <Button size="sm" variant="ghost" onClick={reset} disabled={isPending}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
