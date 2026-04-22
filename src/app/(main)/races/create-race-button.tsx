"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Loader2 } from "lucide-react";
import { createNewSpecies } from "../characters/new/actions";

export function CreateRaceButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [walkSpeed, setWalkSpeed] = useState(30);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function reset() {
    setName("");
    setDescription("");
    setWalkSpeed(30);
    setError("");
    setOpen(false);
  }

  function submit() {
    if (!name.trim()) { setError("Name is required."); return; }
    if (!description.trim()) { setError("Description is required."); return; }
    setError("");
    startTransition(async () => {
      try {
        const created = await createNewSpecies({ name, description, walkSpeed });
        router.push(`/races/${created.id}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to create race.");
      }
    });
  }

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4 mr-1" /> New Race
      </Button>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
      <p className="text-sm font-medium">New Race</p>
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
        <span className="text-sm text-muted-foreground">Walk Speed</span>
        <Input
          type="number"
          min={0}
          step={5}
          className="w-20"
          value={walkSpeed}
          onChange={(e) => setWalkSpeed(Math.max(0, Number(e.target.value) || 0))}
        />
        <span className="text-sm text-muted-foreground">ft.</span>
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
