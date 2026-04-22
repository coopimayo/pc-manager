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
import { updateBackground } from "./actions";
import type { Background, Tool, ToolCategory, Language } from "@/generated/prisma/client";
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

type BackgroundWithLanguages = Background & { languages: Language[] };
type Props = { background: BackgroundWithLanguages; tools: Tool[]; allLanguages: Language[] };

export function BackgroundForm({ background, tools, allLanguages }: Props) {
  const [name, setName] = useState(background.name);
  const [description, setDescription] = useState(background.description);
  const [skills, setSkills] = useState<string[]>(
    () => JSON.parse(background.skillProficiencies) as string[]
  );
  const [toolId, setToolId] = useState(background.toolId ?? "");
  const [languageSlugs, setLanguageSlugs] = useState<string[]>(
    () => background.languages.map((l) => l.slug)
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

  function toggleLanguage(slug: string) {
    setLanguageSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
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
          toolId: toolId || null,
          languageSlugs,
          equipment,
        });
        setSaved(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to save.");
      }
    });
  }

  const categories = (["ARTISAN", "GAMING_SET", "MUSICAL_INSTRUMENT", "MISCELLANEOUS"] as ToolCategory[]);
  const byCategory = Object.fromEntries(
    categories.map((cat) => [cat, tools.filter((t) => t.category === cat)])
  ) as Record<ToolCategory, Tool[]>;

  const standardLanguages = allLanguages.filter((l) => !l.isExotic);
  const exoticLanguages = allLanguages.filter((l) => l.isExotic);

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

      <div className="space-y-1.5">
        <label className="text-sm font-medium">Tool Proficiency</label>
        <Select value={toolId || "__none__"} onValueChange={(v) => { setToolId(!v || v === "__none__" ? "" : v); setSaved(false); }}>
          <SelectTrigger className="w-full">
            <SelectValue>
              {(v: string | null) =>
                v && v !== "__none__"
                  ? tools.find((t) => t.id === v)?.name ?? "—"
                  : "None"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__none__">None</SelectItem>
            {categories.map((cat) =>
              byCategory[cat].length > 0 ? (
                <div key={cat}>
                  <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                    {CATEGORY_LABELS[cat]}
                  </div>
                  {byCategory[cat].map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </div>
              ) : null
            )}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Languages</label>
        <p className="text-xs text-muted-foreground">Select the languages this background grants.</p>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Standard</p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {standardLanguages.map((lang) => {
                const checked = languageSlugs.includes(lang.slug);
                return (
                  <button
                    key={lang.slug}
                    type="button"
                    onClick={() => toggleLanguage(lang.slug)}
                    className={`rounded-md border px-3 py-1.5 text-left text-sm transition-colors ${
                      checked
                        ? "border-primary bg-primary/10 text-primary font-medium"
                        : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    {lang.name}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Exotic</p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {exoticLanguages.map((lang) => {
                const checked = languageSlugs.includes(lang.slug);
                return (
                  <button
                    key={lang.slug}
                    type="button"
                    onClick={() => toggleLanguage(lang.slug)}
                    className={`rounded-md border px-3 py-1.5 text-left text-sm transition-colors ${
                      checked
                        ? "border-primary bg-primary/10 text-primary font-medium"
                        : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    {lang.name}
                  </button>
                );
              })}
            </div>
          </div>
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
