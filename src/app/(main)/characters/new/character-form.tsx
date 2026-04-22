"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  createCharacter,
  createNewClass,
  createNewSpecies,
  createNewBackground,
  type CreateCharacterInput,
} from "./actions";
import type {
  Species,
  Subspecies,
  Class,
  Background,
  Alignment,
  Language,
} from "@/generated/prisma/client";
import { ChevronLeft, ChevronRight, Loader2, Plus, X } from "lucide-react";

const HIT_DICE = [4, 6, 8, 10, 12] as const;

function CreateClassForm({
  onCreated,
  onCancel,
}: {
  onCreated: (c: Class) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [hitDie, setHitDie] = useState(8);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function submit() {
    if (!name.trim()) { setError("Name is required."); return; }
    if (!description.trim()) { setError("Description is required."); return; }
    setError("");
    startTransition(async () => {
      try {
        const created = await createNewClass({ name, description, hitDie });
        onCreated(created);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to create class.");
      }
    });
  }

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">New Class</p>
        <button type="button" onClick={onCancel} className="text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-medium">Name</label>
        <Input placeholder="Fighter" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-medium">Hit Die</label>
        <Select value={String(hitDie)} onValueChange={(v) => v && setHitDie(Number(v))}>
          <SelectTrigger className="w-full">
            <SelectValue>{(v: string | null) => v ? `d${v}` : "Select…"}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {HIT_DICE.map((d) => (
              <SelectItem key={d} value={String(d)}>d{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-medium">Description</label>
        <textarea
          placeholder="A brief description of this class…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex gap-2 justify-end">
        <Button variant="outline" size="sm" onClick={onCancel} disabled={isPending}>Cancel</Button>
        <Button size="sm" onClick={submit} disabled={isPending}>
          {isPending && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}
          Save Class
        </Button>
      </div>
    </div>
  );
}

function CreateSpeciesForm({
  onCreated,
  onCancel,
}: {
  onCreated: (s: Species) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [walkSpeed, setWalkSpeed] = useState(30);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function submit() {
    if (!name.trim()) { setError("Name is required."); return; }
    if (!description.trim()) { setError("Description is required."); return; }
    setError("");
    startTransition(async () => {
      try {
        const created = await createNewSpecies({ name, description, walkSpeed });
        onCreated(created);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to create species.");
      }
    });
  }

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">New Species</p>
        <button type="button" onClick={onCancel} className="text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-medium">Name</label>
        <Input placeholder="Human" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-medium">Walk Speed (ft)</label>
        <Input
          type="number"
          min={0}
          step={5}
          value={walkSpeed}
          onChange={(e) => setWalkSpeed(Math.max(0, Number(e.target.value) || 0))}
        />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-medium">Description</label>
        <textarea
          placeholder="A brief description of this species…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex gap-2 justify-end">
        <Button variant="outline" size="sm" onClick={onCancel} disabled={isPending}>Cancel</Button>
        <Button size="sm" onClick={submit} disabled={isPending}>
          {isPending && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}
          Save Species
        </Button>
      </div>
    </div>
  );
}

function CreateBackgroundForm({
  onCreated,
  onCancel,
}: {
  onCreated: (b: Background) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function submit() {
    if (!name.trim()) { setError("Name is required."); return; }
    if (!description.trim()) { setError("Description is required."); return; }
    setError("");
    startTransition(async () => {
      try {
        const created = await createNewBackground({ name, description });
        onCreated(created);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to create background.");
      }
    });
  }

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">New Background</p>
        <button type="button" onClick={onCancel} className="text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-medium">Name</label>
        <Input placeholder="Acolyte" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-medium">Description</label>
        <textarea
          placeholder="A brief description of this background…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex gap-2 justify-end">
        <Button variant="outline" size="sm" onClick={onCancel} disabled={isPending}>Cancel</Button>
        <Button size="sm" onClick={submit} disabled={isPending}>
          {isPending && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}
          Save Background
        </Button>
      </div>
    </div>
  );
}

const STEPS = ["Basics", "Class", "Origins", "Ability Scores"] as const;

const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8] as const;

const ALIGNMENTS: { value: Alignment; label: string }[] = [
  { value: "LAWFUL_GOOD", label: "Lawful Good" },
  { value: "NEUTRAL_GOOD", label: "Neutral Good" },
  { value: "CHAOTIC_GOOD", label: "Chaotic Good" },
  { value: "LAWFUL_NEUTRAL", label: "Lawful Neutral" },
  { value: "TRUE_NEUTRAL", label: "True Neutral" },
  { value: "CHAOTIC_NEUTRAL", label: "Chaotic Neutral" },
  { value: "LAWFUL_EVIL", label: "Lawful Evil" },
  { value: "NEUTRAL_EVIL", label: "Neutral Evil" },
  { value: "CHAOTIC_EVIL", label: "Chaotic Evil" },
  { value: "UNALIGNED", label: "Unaligned" },
];

const STAT_KEYS = [
  { key: "baseStr" as const, label: "STR", full: "Strength" },
  { key: "baseDex" as const, label: "DEX", full: "Dexterity" },
  { key: "baseCon" as const, label: "CON", full: "Constitution" },
  { key: "baseInt" as const, label: "INT", full: "Intelligence" },
  { key: "baseWis" as const, label: "WIS", full: "Wisdom" },
  { key: "baseCha" as const, label: "CHA", full: "Charisma" },
];

type StatKey = (typeof STAT_KEYS)[number]["key"];

type SpeciesWithSubraces = Species & { subspecies: Subspecies[] };

type Props = {
  species: SpeciesWithSubraces[];
  classes: Class[];
  backgrounds: Background[];
  allLanguages: Language[];
};

function modifier(score: number) {
  const mod = Math.floor((score - 10) / 2);
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export function CharacterCreateForm({ species, classes, backgrounds, allLanguages }: Props) {
  const [step, setStep] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  // Step 1: Basics
  const [name, setName] = useState("");

  // Step 2: Class
  const [classId, setClassId] = useState("");
  const [classLevel, setClassLevel] = useState(1);
  const [extraClasses, setExtraClasses] = useState<Class[]>([]);
  const [showNewClass, setShowNewClass] = useState(false);

  // Step 3: Origins
  const [speciesId, setSpeciesId] = useState("");
  const [subspeciesId, setSubspeciesId] = useState("");
  const [backgroundId, setBackgroundId] = useState("");
  const [alignment, setAlignment] = useState<Alignment | "">("");
  const [extraSpecies, setExtraSpecies] = useState<SpeciesWithSubraces[]>([]);
  const [showNewSpecies, setShowNewSpecies] = useState(false);
  const [extraBackgrounds, setExtraBackgrounds] = useState<Background[]>([]);
  const [showNewBackground, setShowNewBackground] = useState(false);
  const [chosenLanguageSlugs, setChosenLanguageSlugs] = useState<string[]>([]);
  const [flexibleAsiMode, setFlexibleAsiMode] = useState<"2+1" | "1+1+1">("2+1");
  const [flexibleAsiPicks, setFlexibleAsiPicks] = useState<string[]>([]);

  const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);
  const allClasses = [...classes, ...extraClasses].sort(byName);
  const allSpecies = [...species, ...extraSpecies].sort(byName);
  const allBackgrounds = [...backgrounds, ...extraBackgrounds].sort(byName);

  const selectedBackground = allBackgrounds.find((b) => b.id === backgroundId) ?? null;
  const selectedSpecies = allSpecies.find((s) => s.id === speciesId) ?? null;
  function selectSpecies(id: string) {
    setSpeciesId(id);
    setSubspeciesId("");
    setFlexibleAsiPicks([]);
  }

  function selectSubrace(parentId: string, subId: string) {
    setSpeciesId(parentId);
    setSubspeciesId(subId);
    setFlexibleAsiPicks([]);
  }
  const requiredLanguages = selectedBackground?.languageCount ?? 0;
  const standardLanguages = allLanguages.filter((l) => !l.isExotic && l.slug !== "common");
  const exoticLanguages = allLanguages.filter((l) => l.isExotic);

  const flexibleAsiRequired = flexibleAsiMode === "2+1" ? 2 : 3;

  function toggleLanguage(slug: string) {
    setChosenLanguageSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= requiredLanguages) return prev;
      return [...prev, slug];
    });
  }

  function toggleFlexibleAsiPick(ability: string) {
    setFlexibleAsiPicks((prev) => {
      if (prev.includes(ability)) return prev.filter((a) => a !== ability);
      if (prev.length >= flexibleAsiRequired) return prev;
      return [...prev, ability];
    });
  }

  function resolvedSpeciesAsiChoices(): Record<string, number> | undefined {
    if (!selectedSpecies?.flexibleAsi) return undefined;
    if (flexibleAsiMode === "2+1") {
      if (flexibleAsiPicks.length < 2) return undefined;
      return { [flexibleAsiPicks[0]]: 2, [flexibleAsiPicks[1]]: 1 };
    }
    if (flexibleAsiPicks.length < 3) return undefined;
    return Object.fromEntries(flexibleAsiPicks.map((a) => [a, 1]));
  }

  // Step 4: Ability scores
  const [scoreMode, setScoreMode] = useState<"standard" | "custom">("standard");
  const [assignments, setAssignments] = useState<Record<StatKey, number | null>>({
    baseStr: null,
    baseDex: null,
    baseCon: null,
    baseInt: null,
    baseWis: null,
    baseCha: null,
  });
  const [custom, setCustom] = useState<Record<StatKey, number>>({
    baseStr: 10,
    baseDex: 10,
    baseCon: 10,
    baseInt: 10,
    baseWis: 10,
    baseCha: 10,
  });

  const assignedValues = Object.values(assignments).filter((v) => v !== null) as number[];

  function assignStat(key: StatKey, value: string) {
    setAssignments((prev) => ({
      ...prev,
      [key]: value === "" ? null : Number(value),
    }));
  }

  function validateStep(): boolean {
    const errs: Partial<Record<string, string>> = {};
    if (step === 0 && !name.trim()) {
      errs.name = "Name is required.";
    }
    if (step === 1 && !classId) {
      errs.classId = "Please select a class.";
    }
    if (step === 2) {
      if (!speciesId) errs.speciesId = "Please select a species.";
      else if (selectedSpecies && selectedSpecies.subspecies.length > 0 && !subspeciesId)
        errs.speciesId = "Please select a subrace.";
      if (!backgroundId) errs.backgroundId = "Please select a background.";
      if (!alignment) errs.alignment = "Please select an alignment.";
      if (requiredLanguages > 0 && chosenLanguageSlugs.length < requiredLanguages) {
        errs.languages = `Choose ${requiredLanguages} language${requiredLanguages > 1 ? "s" : ""}.`;
      }
      if (selectedSpecies?.flexibleAsi && flexibleAsiPicks.length < flexibleAsiRequired) {
        errs.flexibleAsi = `Choose ${flexibleAsiRequired} ability score${flexibleAsiRequired > 1 ? "s" : ""} for your ASI.`;
      }
    }
    if (step === 3 && scoreMode === "standard") {
      const unassigned = STAT_KEYS.filter((s) => assignments[s.key] === null);
      if (unassigned.length > 0) {
        errs.scores = `Assign all 6 ability scores before continuing.`;
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function next() {
    if (validateStep()) setStep((s) => s + 1);
  }

  function back() {
    setErrors({});
    setStep((s) => s - 1);
  }

  function resolvedScores(): Pick<
    CreateCharacterInput,
    "baseStr" | "baseDex" | "baseCon" | "baseInt" | "baseWis" | "baseCha"
  > {
    if (scoreMode === "custom") return custom;
    return {
      baseStr: assignments.baseStr ?? 10,
      baseDex: assignments.baseDex ?? 10,
      baseCon: assignments.baseCon ?? 10,
      baseInt: assignments.baseInt ?? 10,
      baseWis: assignments.baseWis ?? 10,
      baseCha: assignments.baseCha ?? 10,
    };
  }

  function submit() {
    if (!validateStep()) return;
    startTransition(async () => {
      await createCharacter({
        name: name.trim(),
        alignment: alignment as Alignment,
        speciesId,
        subspeciesId: subspeciesId || undefined,
        backgroundId,
        languageSlugs: chosenLanguageSlugs,
        speciesAsiChoices: resolvedSpeciesAsiChoices(),
        classId,
        classLevel,
        ...resolvedScores(),
      });
    });
  }

  const selectedClass = allClasses.find((c) => c.id === classId);

  return (
    <div className="space-y-6">
      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-2">
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                i < step
                  ? "bg-primary text-primary-foreground"
                  : i === step
                  ? "bg-primary text-primary-foreground ring-2 ring-primary/30"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {i + 1}
            </div>
            <span
              className={`hidden text-sm sm:block ${
                i === step ? "font-medium" : "text-muted-foreground"
              }`}
            >
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <div className="mx-1 h-px w-6 bg-border sm:w-10" />
            )}
          </div>
        ))}
      </div>

      <Card>
        <CardContent className="space-y-6 pt-6">
          {/* ── Step 0: Basics ── */}
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Basic Information</h2>
              <div className="space-y-2">
                <label className="text-sm font-medium">Character Name</label>
                <Input
                  placeholder="Aric Thunderstone"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={!!errors.name}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name}</p>
                )}
              </div>
            </div>
          )}

          {/* ── Step 1: Class ── */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Class</h2>
              <div className="space-y-2">
                <label className="text-sm font-medium">Class</label>
                <Select value={classId} onValueChange={(v) => v && setClassId(v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue>
                      {(v: string | null) =>
                        v ? allClasses.find((c) => c.id === v)?.name : "Select a class…"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {allClasses.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.classId && (
                  <p className="text-sm text-destructive">{errors.classId}</p>
                )}
              </div>
              {selectedClass && (
                <p className="text-sm text-muted-foreground">
                  Hit die: d{selectedClass.hitDie}
                </p>
              )}
              {!showNewClass && (
                <button
                  type="button"
                  onClick={() => setShowNewClass(true)}
                  className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create new class
                </button>
              )}
              {showNewClass && (
                <CreateClassForm
                  onCreated={(c) => {
                    setExtraClasses((prev) => [...prev, c]);
                    setClassId(c.id);
                    setShowNewClass(false);
                  }}
                  onCancel={() => setShowNewClass(false)}
                />
              )}
              <div className="space-y-2">
                <label className="text-sm font-medium">Starting Level</label>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setClassLevel((l) => Math.max(1, l - 1))}
                    disabled={classLevel <= 1}
                  >
                    −
                  </Button>
                  <span className="w-8 text-center font-semibold">{classLevel}</span>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setClassLevel((l) => Math.min(20, l + 1))}
                    disabled={classLevel >= 20}
                  >
                    +
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* ── Step 2: Origins ── */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Origins</h2>
              <div className="space-y-2">
                <label className="text-sm font-medium">Species</label>
                <div className="space-y-2">
                  {allSpecies.map((s) => {
                    const hasSubs = s.subspecies.length > 0;
                    if (!hasSubs) {
                      const selected = speciesId === s.id && !subspeciesId;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => selectSpecies(s.id)}
                          className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                            selected
                              ? "border-primary bg-primary/10 text-primary font-medium"
                              : "border-border text-foreground hover:border-primary/40"
                          }`}
                        >
                          {s.name}
                        </button>
                      );
                    }
                    return (
                      <div key={s.id} className="rounded-lg border border-border">
                        <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                          {s.name}
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 px-3 pb-3">
                          {s.subspecies.map((sub) => {
                            const selected = speciesId === s.id && subspeciesId === sub.id;
                            return (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => selectSubrace(s.id, sub.id)}
                                className={`rounded-md border px-3 py-2 text-left text-sm transition-colors ${
                                  selected
                                    ? "border-primary bg-primary/10 text-primary font-medium"
                                    : "border-border text-foreground hover:border-primary/40"
                                }`}
                              >
                                {sub.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
                {errors.speciesId && (
                  <p className="text-sm text-destructive">{errors.speciesId}</p>
                )}
              </div>
              {!showNewSpecies && (
                <button
                  type="button"
                  onClick={() => setShowNewSpecies(true)}
                  className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create new species
                </button>
              )}
              {showNewSpecies && (
                <CreateSpeciesForm
                  onCreated={(s) => {
                    setExtraSpecies((prev) => [...prev, { ...s, subspecies: [] }]);
                    selectSpecies(s.id);
                    setShowNewSpecies(false);
                  }}
                  onCancel={() => setShowNewSpecies(false)}
                />
              )}
              {selectedSpecies?.flexibleAsi && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Ability Score Increase{" "}
                    <span className="text-muted-foreground font-normal">
                      ({flexibleAsiPicks.length}/{flexibleAsiRequired} chosen)
                    </span>
                  </label>
                  <div className="flex gap-2">
                    {(["2+1", "1+1+1"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => { setFlexibleAsiMode(mode); setFlexibleAsiPicks([]); }}
                        className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
                          flexibleAsiMode === mode
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                        }`}
                      >
                        {mode === "2+1" ? "+2 / +1" : "+1 / +1 / +1"}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {flexibleAsiMode === "2+1"
                      ? "Choose 2 abilities — first gets +2, second gets +1."
                      : "Choose 3 abilities — each gets +1."}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(["STR", "DEX", "CON", "INT", "WIS", "CHA"] as const).map((ability) => {
                      const idx = flexibleAsiPicks.indexOf(ability);
                      const chosen = idx !== -1;
                      const atLimit = !chosen && flexibleAsiPicks.length >= flexibleAsiRequired;
                      const label =
                        chosen && flexibleAsiMode === "2+1"
                          ? idx === 0 ? `${ability} +2` : `${ability} +1`
                          : chosen
                          ? `${ability} +1`
                          : ability;
                      return (
                        <button
                          key={ability}
                          type="button"
                          onClick={() => toggleFlexibleAsiPick(ability)}
                          disabled={atLimit}
                          className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                            chosen
                              ? "border-primary bg-primary/10 text-primary font-medium"
                              : atLimit
                              ? "border-border text-muted-foreground/40 cursor-not-allowed"
                              : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                  {errors.flexibleAsi && (
                    <p className="text-sm text-destructive">{errors.flexibleAsi}</p>
                  )}
                </div>
              )}
              <div className="space-y-2">
                <label className="text-sm font-medium">Background</label>
                <Select value={backgroundId} onValueChange={(v) => { if (v) { setBackgroundId(v); setChosenLanguageSlugs([]); } }}>
                  <SelectTrigger className="w-full">
                    <SelectValue>
                      {(v: string | null) =>
                        v ? allBackgrounds.find((b) => b.id === v)?.name : "Select background…"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {allBackgrounds.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.backgroundId && (
                  <p className="text-sm text-destructive">{errors.backgroundId}</p>
                )}
              </div>
              {!showNewBackground && (
                <button
                  type="button"
                  onClick={() => setShowNewBackground(true)}
                  className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create new background
                </button>
              )}
              {showNewBackground && (
                <CreateBackgroundForm
                  onCreated={(b) => {
                    setExtraBackgrounds((prev) => [...prev, b]);
                    setBackgroundId(b.id);
                    setChosenLanguageSlugs([]);
                    setShowNewBackground(false);
                  }}
                  onCancel={() => setShowNewBackground(false)}
                />
              )}
              {requiredLanguages > 0 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Languages{" "}
                    <span className="text-muted-foreground font-normal">
                      ({chosenLanguageSlugs.length}/{requiredLanguages} chosen)
                    </span>
                  </label>
                  <p className="text-xs text-muted-foreground">
                    Your background grants {requiredLanguages === 1 ? "1 language" : "2 languages"} of your choice.
                  </p>
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Standard</p>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                      {standardLanguages.map((lang) => {
                        const chosen = chosenLanguageSlugs.includes(lang.slug);
                        const atLimit = !chosen && chosenLanguageSlugs.length >= requiredLanguages;
                        return (
                          <button
                            key={lang.slug}
                            type="button"
                            onClick={() => toggleLanguage(lang.slug)}
                            disabled={atLimit}
                            className={`rounded-md border px-3 py-1.5 text-left text-sm transition-colors ${
                              chosen
                                ? "border-primary bg-primary/10 text-primary font-medium"
                                : atLimit
                                ? "border-border text-muted-foreground/40 cursor-not-allowed"
                                : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                            }`}
                          >
                            {lang.name}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Exotic</p>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                      {exoticLanguages.map((lang) => {
                        const chosen = chosenLanguageSlugs.includes(lang.slug);
                        const atLimit = !chosen && chosenLanguageSlugs.length >= requiredLanguages;
                        return (
                          <button
                            key={lang.slug}
                            type="button"
                            onClick={() => toggleLanguage(lang.slug)}
                            disabled={atLimit}
                            className={`rounded-md border px-3 py-1.5 text-left text-sm transition-colors ${
                              chosen
                                ? "border-primary bg-primary/10 text-primary font-medium"
                                : atLimit
                                ? "border-border text-muted-foreground/40 cursor-not-allowed"
                                : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                            }`}
                          >
                            {lang.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {errors.languages && (
                    <p className="text-sm text-destructive">{errors.languages}</p>
                  )}
                </div>
              )}
              <div className="space-y-2">
                <label className="text-sm font-medium">Alignment</label>
                <Select
                  value={alignment}
                  onValueChange={(v) => v && setAlignment(v as Alignment)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue>
                      {(v: string | null) =>
                        v ? ALIGNMENTS.find((a) => a.value === v)?.label : "Select alignment…"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {ALIGNMENTS.map((a) => (
                      <SelectItem key={a.value} value={a.value}>
                        {a.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.alignment && (
                  <p className="text-sm text-destructive">{errors.alignment}</p>
                )}
              </div>
            </div>
          )}

          {/* ── Step 3: Ability Scores ── */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Ability Scores</h2>
                <div className="flex rounded-lg border text-sm">
                  <button
                    type="button"
                    onClick={() => setScoreMode("standard")}
                    className={`px-3 py-1 transition-colors ${
                      scoreMode === "standard"
                        ? "bg-primary text-primary-foreground rounded-l-lg"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Standard Array
                  </button>
                  <button
                    type="button"
                    onClick={() => setScoreMode("custom")}
                    className={`px-3 py-1 transition-colors ${
                      scoreMode === "custom"
                        ? "bg-primary text-primary-foreground rounded-r-lg"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Custom
                  </button>
                </div>
              </div>

              {scoreMode === "standard" ? (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Assign each value from the standard array to one ability score.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {STANDARD_ARRAY.map((v) => (
                      <span
                        key={v}
                        className={`rounded-md border px-3 py-1 text-sm font-semibold ${
                          assignedValues.includes(v)
                            ? "border-border bg-muted text-muted-foreground line-through"
                            : "border-primary/40 bg-primary/5 text-primary"
                        }`}
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {STAT_KEYS.map(({ key, label, full }) => (
                      <div key={key} className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground">
                          {label} · {full}
                        </label>
                        <Select
                          value={assignments[key] !== null ? String(assignments[key]) : ""}
                          onValueChange={(v) => assignStat(key, v ?? "")}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue>
                              {(v: string | null) =>
                                v ? `${v} (${modifier(Number(v))})` : "—"}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {STANDARD_ARRAY.filter(
                              (v) =>
                                v === assignments[key] ||
                                !assignedValues.includes(v)
                            ).map((v) => (
                              <SelectItem key={v} value={String(v)}>
                                {v} ({modifier(v)})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {assignments[key] !== null && (
                          <p className="text-center text-xs text-muted-foreground">
                            mod {modifier(assignments[key]!)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                  {errors.scores && (
                    <p className="text-sm text-destructive">{errors.scores}</p>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {STAT_KEYS.map(({ key, label, full }) => (
                    <div key={key} className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">
                        {label} · {full}
                      </label>
                      <Input
                        type="number"
                        min={1}
                        max={30}
                        value={custom[key]}
                        onChange={(e) =>
                          setCustom((prev) => ({
                            ...prev,
                            [key]: Math.min(30, Math.max(1, Number(e.target.value) || 10)),
                          }))
                        }
                      />
                      <p className="text-center text-xs text-muted-foreground">
                        mod {modifier(custom[key])}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={back} disabled={step === 0 || isPending}>
          <ChevronLeft className="mr-1 h-4 w-4" />
          Back
        </Button>

        {step < STEPS.length - 1 ? (
          <Button onClick={next} disabled={isPending}>
            Next
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={submit} disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Character
          </Button>
        )}
      </div>
    </div>
  );
}
