"use client";

import { useState, useTransition } from "react";
import { TrendingUp, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  DialogTrigger,
} from "@/components/ui/dialog";
import { levelUpClass, addClassToCharacter } from "./actions";

type ExistingClass = {
  id: string;
  level: number;
  class: { id: string; name: string };
};

type AvailableClass = { id: string; name: string };

type Props = {
  characterId: string;
  existingClasses: ExistingClass[];
  allClasses: AvailableClass[];
};

export function LevelUpButton({ characterId, existingClasses, allClasses }: Props) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"choose" | "new-class">("choose");
  const [selectedNewClassId, setSelectedNewClassId] = useState("");
  const [isPending, startTransition] = useTransition();

  const takenClassIds = new Set(existingClasses.map((c) => c.class.id));
  const availableNewClasses = allClasses.filter((c) => !takenClassIds.has(c.id));

  function handleLevelUp(characterClassId: string) {
    startTransition(async () => {
      await levelUpClass(characterClassId, characterId);
      setOpen(false);
    });
  }

  function handleAddClass() {
    if (!selectedNewClassId) return;
    startTransition(async () => {
      await addClassToCharacter(characterId, selectedNewClassId);
      setOpen(false);
      setMode("choose");
      setSelectedNewClassId("");
    });
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setMode("choose");
      setSelectedNewClassId("");
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <TrendingUp className="h-4 w-4" />
        Level Up
      </DialogTrigger>

      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Level Up</DialogTitle>
          <DialogDescription>
            {mode === "choose"
              ? "Advance a level in one of your current classes, or add a new class."
              : "Choose a class to multiclass into at level 1."}
          </DialogDescription>
        </DialogHeader>

        {mode === "choose" ? (
          <div className="space-y-3">
            {existingClasses.map((cc) => (
              <button
                key={cc.id}
                type="button"
                disabled={isPending}
                onClick={() => handleLevelUp(cc.id)}
                className="flex w-full items-center justify-between rounded-lg border border-border px-4 py-3 text-left transition-colors hover:border-primary/40 hover:bg-primary/5 disabled:opacity-50"
              >
                <div>
                  <p className="font-medium">{cc.class.name}</p>
                  <p className="text-sm text-muted-foreground">Level {cc.level} → {cc.level + 1}</p>
                </div>
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                ) : (
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                )}
              </button>
            ))}

            <button
              type="button"
              disabled={isPending}
              onClick={() => setMode("new-class")}
              className="flex w-full items-center gap-3 rounded-lg border border-dashed border-border px-4 py-3 text-left text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span className="text-sm">Add a new class (multiclass)</span>
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {availableNewClasses.length === 0 ? (
              <p className="text-sm text-muted-foreground rounded-lg border border-border px-4 py-3">
                This character already has every available class. Add more classes in the Classes tab.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {availableNewClasses.map((c) => {
                  const selected = selectedNewClassId === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedNewClassId(c.id)}
                      className={`rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors ${
                        selected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-foreground hover:border-primary/40"
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          {mode === "new-class" ? (
            <>
              <Button variant="ghost" onClick={() => setMode("choose")} disabled={isPending}>
                Back
              </Button>
              <Button onClick={handleAddClass} disabled={!selectedNewClassId || isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add Class
              </Button>
            </>
          ) : (
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
