"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateBackground } from "./actions";
import type { Background, Tool, ToolCategory } from "@/generated/prisma/client";
import { Loader2 } from "lucide-react";

const ALL_SKILLS: { value: string; label: string }[] = [
  { value: "ACROBATICS", label: "Acrobatics" },
  { value: "ANIMAL_HANDLING", label: "Animal Handling" },
  { value: "ARCANA", label: "Arcana" },
  { value: "ATHLETICS", label: "Athletics" },
  { value: "DECEPTION", label: "Deception" },
  { value: "HISTORY", label: "History" },
  { value: "INSIGHT", label: "Insight" },
  { value: "INTIMIDATION", label: "Intimidation" },
  { value: "INVESTIGATION", label: "Investigation" },
  { value: "MEDICINE", label: "Medicine" },
  { value: "NATURE", label: "Nature" },
  { value: "PERCEPTION", label: "Perception" },
  { value: "PERFORMANCE", label: "Performance" },
  { value: "PERSUASION", label: "Persuasion" },
  { value: "RELIGION", label: "Religion" },
  { value: "SLEIGHT_OF_HAND", label: "Sleight of Hand" },
  { value: "STEALTH", label: "Stealth" },
  { value: "SURVIVAL", label: "Survival" },
];

const CATEGORY_LABELS: Record<ToolCategory, string> = {
  ARTISAN: "Artisan's Tools",
  GAMING_SET: "Gaming Sets",
  MUSICAL_INSTRUMENT: "Musical Instruments",
  MISCELLANEOUS: "Miscellaneous",
};

const TOOL_CATEGORY_ORDER: ToolCategory[] = ["ARTISAN", "GAMING_SET", "MUSICAL_INSTRUMENT", "MISCELLANEOUS"];

type Props = { background: Background; tools: Tool[]; initialToolIds: string[] };

export function BackgroundForm({ background, tools, initialToolIds }: Props) {
  const [name, setName] = useState(background.name);
  const [description, setDescription] = useState(background.description);
  const [skills, setSkills] = useState<string[]>(
    () => JSON.parse(background.skillProficiencies) as string[]
  );
  const [toolIds, setToolIds] = useState<string[]>(initialToolIds);
  const [languageCount, setLanguageCount] = useState<0 | 1 | 2>(
    (background.languageCount as 0 | 1 | 2) ?? 0
  );
  const [equipment, setEquipment] = useState(background.equipment ?? "");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function toggleSkill(value: string) {
    setSkills((prev) =>
      prev.includes(value) ? prev.filter((s) => s !== value) : [...prev, value]
    );
    setSaved(false);
  }

  function toggleTool(id: string) {
    setToolIds((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
    setSaved(false);
  }

  function submit() {
    if (!name.trim()) { setError("Name is required."); return; }
    if (!description.trim()) { setError("Description is required."); return; }
    setError("");
    startTransition(async () => {
      try {
        await updateBackground(background.id, {
          name,
          description,
          skillProficiencies: skills,
          toolIds,
          languageCount,
          equipment,
        });
        setSaved(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to save.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Name</label>
        <Input value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium">Description</label>
        <textarea
          value={description}
          onChange={(e) => { setDescription(e.target.value); setSaved(false); }}
          rows={3}
          className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Skill Proficiencies</label>
        <p className="text-xs text-muted-foreground">Select the skills this background grants.</p>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {ALL_SKILLS.map(({ value, label }) => {
            const checked = skills.includes(value);
            return (
              <button
                key={value}
                type="button"
                onClick={() => toggleSkill(value)}
                className={`rounded-md border px-3 py-1.5 text-left text-sm transition-colors ${
                  checked
                    ? "border-primary bg-primary/10 text-primary font-medium"
                    : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Tool Proficiencies</label>
        <div className="space-y-3">
          {TOOL_CATEGORY_ORDER.map((cat) => {
            const group = tools.filter((t) => t.category === cat);
            if (!group.length) return null;
            return (
              <div key={cat} className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">{CATEGORY_LABELS[cat]}</p>
                <div className="flex flex-wrap gap-1.5">
                  {group.map((t) => {
                    const active = toolIds.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTool(t.id)}
                        className={`rounded-md border px-3 py-1 text-sm transition-colors ${
                          active
                            ? "border-primary bg-primary/10 text-primary font-medium"
                            : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                        }`}
                      >
                        {t.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Languages</label>
        <p className="text-xs text-muted-foreground">
          How many languages the player may choose freely when creating a character with this background.
        </p>
        <div className="flex gap-2">
          {([0, 1, 2] as const).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => { setLanguageCount(n); setSaved(false); }}
              className={`rounded-md border px-4 py-1.5 text-sm font-medium transition-colors ${
                languageCount === n
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium">Equipment</label>
        <textarea
          placeholder="Starting equipment granted by this background…"
          value={equipment}
          onChange={(e) => { setEquipment(e.target.value); setSaved(false); }}
          rows={4}
          className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex items-center gap-3">
        <Button onClick={submit} disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Changes
        </Button>
        {saved && <p className="text-sm text-muted-foreground">Saved.</p>}
      </div>
    </div>
  );
}
