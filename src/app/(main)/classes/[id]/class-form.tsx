"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateClass } from "./actions";
import type { Class, Tool, ToolCategory } from "@/generated/prisma/client";
import { Loader2 } from "lucide-react";

const HIT_DICE = [4, 6, 8, 10, 12] as const;

const ARMOR_OPTIONS = ["Light", "Medium", "Heavy", "Shield"];
const WEAPON_OPTIONS = ["Simple", "Martial"];
const ABILITY_SCORES = ["STR", "DEX", "CON", "INT", "WIS", "CHA"];
const SPELLCASTING_TYPES = [
  { value: "NONE", label: "None" },
  { value: "FULL", label: "Full (Wizard, Cleric…)" },
  { value: "HALF", label: "Half (Paladin, Ranger…)" },
  { value: "THIRD", label: "Third (Eldritch Knight…)" },
  { value: "PACT_MAGIC", label: "Pact Magic (Warlock)" },
];
const ALL_SKILLS = [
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

function ToggleGroup({
  options,
  selected,
  onChange,
}: {
  options: { value: string; label?: string }[] | string[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const normalised = (options as (string | { value: string; label?: string })[]).map(
    (o) => (typeof o === "string" ? { value: o, label: o } : { value: o.value, label: o.label ?? o.value })
  );
  return (
    <div className="flex flex-wrap gap-1.5">
      {normalised.map(({ value, label }) => {
        const active = selected.includes(value);
        return (
          <button
            key={value}
            type="button"
            onClick={() =>
              onChange(active ? selected.filter((s) => s !== value) : [...selected, value])
            }
            className={`rounded-md border px-3 py-1 text-sm transition-colors ${
              active
                ? "border-primary bg-primary/10 text-primary font-medium"
                : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

const CATEGORY_LABELS: Record<ToolCategory, string> = {
  ARTISAN: "Artisan's Tools",
  GAMING_SET: "Gaming Sets",
  MUSICAL_INSTRUMENT: "Musical Instruments",
  MISCELLANEOUS: "Miscellaneous",
};
const TOOL_CATEGORY_ORDER: ToolCategory[] = ["ARTISAN", "GAMING_SET", "MUSICAL_INSTRUMENT", "MISCELLANEOUS"];

type Props = { cls: Class; tools: Tool[]; initialToolIds: string[] };

export function ClassInfoForm({ cls, tools, initialToolIds }: Props) {
  const [name, setName] = useState(cls.name);
  const [description, setDescription] = useState(cls.description);
  const [hitDie, setHitDie] = useState(cls.hitDie);
  const [armorProfs, setArmorProfs] = useState<string[]>(() => JSON.parse(cls.armorProficiencies));
  const [weaponProfs, setWeaponProfs] = useState<string[]>(() => JSON.parse(cls.weaponProficiencies));
  const [toolIds, setToolIds] = useState<string[]>(initialToolIds);
  const [savingThrows, setSavingThrows] = useState<string[]>(() => JSON.parse(cls.savingThrows));
  const [skillChoiceCount, setSkillChoiceCount] = useState(cls.skillChoiceCount);
  const [skillPool, setSkillPool] = useState<string[]>(() => JSON.parse(cls.skillChoicePool));
  const [spellcastingType, setSpellcastingType] = useState(cls.spellcastingType as string);
  const [spellcastingAbility, setSpellcastingAbility] = useState<string>(
    cls.spellcastingAbility ?? ""
  );
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function touch() { setSaved(false); }

  function submit() {
    if (!name.trim()) { setError("Name is required."); return; }
    if (!description.trim()) { setError("Description is required."); return; }
    setError("");
    startTransition(async () => {
      try {
        await updateClass(cls.id, {
          name,
          description,
          hitDie,
          armorProficiencies: armorProfs,
          weaponProficiencies: weaponProfs,
          toolIds,
          savingThrows,
          skillChoiceCount,
          skillChoicePool: skillPool,
          spellcastingType,
          spellcastingAbility: spellcastingAbility || null,
        });
        setSaved(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to save.");
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Name */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Name</label>
        <Input value={name} onChange={(e) => { setName(e.target.value); touch(); }} />
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Description</label>
        <textarea
          value={description}
          onChange={(e) => { setDescription(e.target.value); touch(); }}
          rows={3}
          className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
        />
      </div>

      {/* Hit Die */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Hit Die</label>
        <Select value={String(hitDie)} onValueChange={(v) => { if (v) { setHitDie(Number(v)); touch(); } }}>
          <SelectTrigger className="w-32">
            <SelectValue>{(v: string | null) => v ? `d${v}` : "—"}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {HIT_DICE.map((d) => (
              <SelectItem key={d} value={String(d)}>d{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Separator />

      {/* Saving Throws */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Saving Throws</label>
        <ToggleGroup
          options={ABILITY_SCORES}
          selected={savingThrows}
          onChange={(v) => { setSavingThrows(v); touch(); }}
        />
      </div>

      {/* Armor Proficiencies */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Armor Proficiencies</label>
        <ToggleGroup
          options={ARMOR_OPTIONS}
          selected={armorProfs}
          onChange={(v) => { setArmorProfs(v); touch(); }}
        />
      </div>

      {/* Weapon Proficiencies */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Weapon Proficiencies</label>
        <ToggleGroup
          options={WEAPON_OPTIONS}
          selected={weaponProfs}
          onChange={(v) => { setWeaponProfs(v); touch(); }}
        />
      </div>

      {/* Tool Proficiencies */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Tool Proficiencies</label>
        <div className="space-y-3">
          {TOOL_CATEGORY_ORDER.map((cat) => {
            const group = tools.filter((t) => t.category === cat);
            if (!group.length) return null;
            return (
              <div key={cat} className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">{CATEGORY_LABELS[cat]}</p>
                <ToggleGroup
                  options={group.map((t) => ({ value: t.id, label: t.name }))}
                  selected={toolIds}
                  onChange={(v) => { setToolIds(v); touch(); }}
                />
              </div>
            );
          })}
        </div>
      </div>

      <Separator />

      {/* Skill choices */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Number of Skill Choices</label>
          <Input
            type="number"
            min={0}
            max={18}
            className="w-24"
            value={skillChoiceCount}
            onChange={(e) => { setSkillChoiceCount(Math.max(0, Number(e.target.value) || 0)); touch(); }}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Skill Choice Pool</label>
          <p className="text-xs text-muted-foreground">Skills the player can choose from.</p>
          <ToggleGroup
            options={ALL_SKILLS}
            selected={skillPool}
            onChange={(v) => { setSkillPool(v); touch(); }}
          />
        </div>
      </div>

      <Separator />

      {/* Spellcasting */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Spellcasting</label>
          <Select value={spellcastingType} onValueChange={(v) => { if (v) { setSpellcastingType(v); touch(); } }}>
            <SelectTrigger className="w-64">
              <SelectValue>
                {(v: string | null) => SPELLCASTING_TYPES.find((t) => t.value === v)?.label ?? "—"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {SPELLCASTING_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {spellcastingType !== "NONE" && (
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Spellcasting Ability</label>
            <ToggleGroup
              options={ABILITY_SCORES}
              selected={spellcastingAbility ? [spellcastingAbility] : []}
              onChange={(v) => { setSpellcastingAbility(v.find((s) => s !== spellcastingAbility) ?? ""); touch(); }}
            />
          </div>
        )}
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
