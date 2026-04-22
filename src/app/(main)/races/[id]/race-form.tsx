"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateSpecies } from "./actions";
import type { Language, Species } from "@/generated/prisma/client";
import { Loader2 } from "lucide-react";

type SpeciesWithLanguages = Species & { languages: Language[] };
type Props = { species: SpeciesWithLanguages; allLanguages: Language[] };

export function RaceForm({ species, allLanguages }: Props) {
  const [name, setName] = useState(species.name);
  const [description, setDescription] = useState(species.description);
  const [languageSlugs, setLanguageSlugs] = useState<string[]>(
    () => species.languages.map((l) => l.slug)
  );
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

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
        await updateSpecies(species.id, { name, description, languageSlugs });
        setSaved(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to save.");
      }
    });
  }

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
        <label className="text-sm font-medium">Languages</label>
        <p className="text-xs text-muted-foreground">Select the languages this race grants.</p>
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
