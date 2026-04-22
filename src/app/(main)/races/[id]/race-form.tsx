"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { updateSpecies } from "./actions";
import type { Language, Species } from "@/generated/prisma/client";
import { Loader2 } from "lucide-react";

const ABILITY_SCORES = ["STR", "DEX", "CON", "INT", "WIS", "CHA"] as const;
type AbilityScore = typeof ABILITY_SCORES[number];

const SIZE_OPTIONS = ["TINY", "SMALL", "MEDIUM", "LARGE", "HUGE", "GARGANTUAN"] as const;
const SIZE_LABELS: Record<string, string> = {
  TINY: "Tiny", SMALL: "Small", MEDIUM: "Medium",
  LARGE: "Large", HUGE: "Huge", GARGANTUAN: "Gargantuan",
};

type SpeciesWithLanguages = Species & { languages: Language[] };
type Props = { species: SpeciesWithLanguages; allLanguages: Language[] };

export function RaceForm({ species, allLanguages }: Props) {
  const [name, setName] = useState(species.name);
  const [description, setDescription] = useState(species.description);
  const [walkSpeed, setWalkSpeed] = useState(species.walkSpeed);
  const [sizes, setSizes] = useState<string[]>(
    () => JSON.parse(species.sizes) as string[]
  );
  const [flexibleAsi, setFlexibleAsi] = useState(species.flexibleAsi);
  const [asiMap, setAsiMap] = useState<Partial<Record<AbilityScore, number>>>(
    () => JSON.parse(species.abilityScoreIncreases) as Partial<Record<AbilityScore, number>>
  );
  const [ageDescription, setAgeDescription] = useState(species.ageDescription ?? "");
  const [alignmentDescription, setAlignmentDescription] = useState(species.alignmentDescription ?? "");
  const [languageSlugs, setLanguageSlugs] = useState<string[]>(
    () => species.languages.map((l) => l.slug)
  );
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function touch() { setSaved(false); }

  function toggleSize(s: string) {
    setSizes((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
    touch();
  }

  function setAsi(ability: AbilityScore, value: number) {
    setAsiMap((prev) => {
      const next = { ...prev };
      if (value === 0) delete next[ability];
      else next[ability] = value;
      return next;
    });
    touch();
  }

  function toggleLanguage(slug: string) {
    setLanguageSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
    touch();
  }

  function submit() {
    if (!name.trim()) { setError("Name is required."); return; }
    if (!description.trim()) { setError("Description is required."); return; }
    setError("");
    startTransition(async () => {
      try {
        await updateSpecies(species.id, {
          name,
          description,
          walkSpeed,
          sizes,
          flexibleAsi,
          abilityScoreIncreases: asiMap as Record<string, number>,
          ageDescription,
          alignmentDescription,
          languageSlugs,
        });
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
        <Input value={name} onChange={(e) => { setName(e.target.value); touch(); }} />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium">Description</label>
        <textarea
          value={description}
          onChange={(e) => { setDescription(e.target.value); touch(); }}
          rows={3}
          className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
        />
      </div>

      <Separator />

      {/* Ability Score Increases */}
      <div className="space-y-3">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Ability Score Increases</label>
          <div className="flex gap-2">
            {(["fixed", "flexible"] as const).map((mode) => {
              const active = mode === "flexible" ? flexibleAsi : !flexibleAsi;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => { setFlexibleAsi(mode === "flexible"); touch(); }}
                  className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  {mode === "fixed" ? "Fixed" : "Flexible (player chooses)"}
                </button>
              );
            })}
          </div>
        </div>
        {flexibleAsi ? (
          <p className="text-xs text-muted-foreground rounded-md border border-border bg-muted/30 px-3 py-2">
            Players choose at character creation: +2 to one ability and +1 to another, or +1 to three different abilities.
          </p>
        ) : (
          <div className="space-y-1.5">
            <p className="text-xs text-muted-foreground">Set the increase for each ability score (0 = no increase).</p>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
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
        )}
      </div>

      <Separator />

      {/* Size */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Size</label>
        <div className="flex flex-wrap gap-1.5">
          {SIZE_OPTIONS.map((s) => {
            const active = sizes.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => toggleSize(s)}
                className={`rounded-md border px-3 py-1 text-sm transition-colors ${
                  active
                    ? "border-primary bg-primary/10 text-primary font-medium"
                    : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {SIZE_LABELS[s]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Walk Speed */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Walk Speed</label>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={0}
            step={5}
            className="w-24"
            value={walkSpeed}
            onChange={(e) => { setWalkSpeed(Math.max(0, Number(e.target.value) || 0)); touch(); }}
          />
          <span className="text-sm text-muted-foreground">ft.</span>
        </div>
      </div>

      <Separator />

      {/* Age */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Age</label>
        <textarea
          placeholder="Describe how this species ages, their lifespan, and when they reach maturity…"
          value={ageDescription}
          onChange={(e) => { setAgeDescription(e.target.value); touch(); }}
          rows={2}
          className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
        />
      </div>

      {/* Alignment */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Alignment</label>
        <textarea
          placeholder="Describe the typical alignment tendencies of this species…"
          value={alignmentDescription}
          onChange={(e) => { setAlignmentDescription(e.target.value); touch(); }}
          rows={2}
          className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
        />
      </div>

      <Separator />

      {/* Languages */}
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
