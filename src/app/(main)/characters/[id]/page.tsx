import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Heart, Shield, Zap, Wind, Star } from "lucide-react";
import { DeleteCharacterButton } from "./delete-button";
import { LevelUpButton } from "./level-up-button";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import type {
  Character,
  CharacterClass,
  Class,
  ClassFeature,
  ClassToolProficiency,
  BackgroundToolProficiency,
  Tool,
  Subclass,
  Species,
  Subspecies,
  SpeciesFeature,
  Background,
  CharacterSkill,
  Language,
  Skill,
  AbilityScore,
  ProficiencyLevel,
} from "@/generated/prisma/client";

type CharDetail = Character & {
  classes: (CharacterClass & {
    class: Class & {
      features: ClassFeature[];
      toolProficiencies: (ClassToolProficiency & { tool: Tool })[];
    };
    subclass: Subclass | null;
  })[];
  species: (Species & { features: SpeciesFeature[] }) | null;
  subspecies: (Subspecies & { features: SpeciesFeature[] }) | null;
  background: (Background & { toolProficiencies: (BackgroundToolProficiency & { tool: Tool })[] }) | null;
  skillProficiencies: CharacterSkill[];
  languages: Language[];
};

const SKILL_ABILITY: Record<Skill, AbilityScore> = {
  ACROBATICS: "DEX",
  ANIMAL_HANDLING: "WIS",
  ARCANA: "INT",
  ATHLETICS: "STR",
  DECEPTION: "CHA",
  HISTORY: "INT",
  INSIGHT: "WIS",
  INTIMIDATION: "CHA",
  INVESTIGATION: "INT",
  MEDICINE: "WIS",
  NATURE: "INT",
  PERCEPTION: "WIS",
  PERFORMANCE: "CHA",
  PERSUASION: "CHA",
  RELIGION: "INT",
  SLEIGHT_OF_HAND: "DEX",
  STEALTH: "DEX",
  SURVIVAL: "WIS",
};

const SKILL_LABELS: Record<Skill, string> = {
  ACROBATICS: "Acrobatics",
  ANIMAL_HANDLING: "Animal Handling",
  ARCANA: "Arcana",
  ATHLETICS: "Athletics",
  DECEPTION: "Deception",
  HISTORY: "History",
  INSIGHT: "Insight",
  INTIMIDATION: "Intimidation",
  INVESTIGATION: "Investigation",
  MEDICINE: "Medicine",
  NATURE: "Nature",
  PERCEPTION: "Perception",
  PERFORMANCE: "Performance",
  PERSUASION: "Persuasion",
  RELIGION: "Religion",
  SLEIGHT_OF_HAND: "Sleight of Hand",
  STEALTH: "Stealth",
  SURVIVAL: "Survival",
};

const ABILITY_LABELS: Record<AbilityScore, string> = {
  STR: "Strength",
  DEX: "Dexterity",
  CON: "Constitution",
  INT: "Intelligence",
  WIS: "Wisdom",
  CHA: "Charisma",
};

function abilityMod(score: number) {
  return Math.floor((score - 10) / 2);
}

function fmtMod(mod: number) {
  return mod >= 0 ? `+${mod}` : String(mod);
}

function profBonus(level: number) {
  return Math.ceil(level / 4) + 1;
}

function totalLevel(classes: CharDetail["classes"]) {
  return classes.reduce((sum, c) => sum + c.level, 0);
}

function computeMaxHp(classes: CharDetail["classes"], conMod: number) {
  if (!classes.length) return 1;
  const sorted = [...classes].sort((a, b) => a.classOrder - b.classOrder);
  let hp = sorted[0].class.hitDie + conMod;
  for (const cc of sorted) {
    const startLevel = cc === sorted[0] ? 1 : 0;
    const rolled: number[] = JSON.parse(cc.hpRolls as string);
    for (let i = startLevel; i < cc.level; i++) {
      hp += (rolled[i] ?? Math.floor(cc.class.hitDie / 2) + 1) + conMod;
    }
  }
  return Math.max(1, hp);
}

function formatAlignment(alignment: string) {
  return alignment
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
}

function profIcon(level: ProficiencyLevel | undefined) {
  if (!level || level === "NONE") return "○";
  if (level === "HALF") return "◑";
  if (level === "PROFICIENT") return "●";
  return "◆";
}

export const dynamic = "force-dynamic";

export default async function CharacterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [character, allClasses] = await Promise.all([
    prisma.character.findUnique({
      where: { id },
      include: {
        classes: {
          include: {
            class: {
              include: {
                features: { where: { subclassId: null }, orderBy: { level: "asc" } },
                toolProficiencies: { include: { tool: true } },
              },
            },
            subclass: true,
          },
          orderBy: { classOrder: "asc" },
        },
        species: { include: { features: { orderBy: [{ gainedAtLevel: "asc" }, { name: "asc" }] } } },
        subspecies: { include: { features: { orderBy: [{ gainedAtLevel: "asc" }, { name: "asc" }] } } },
        background: { include: { toolProficiencies: { include: { tool: true } } } },
        skillProficiencies: true,
        languages: { orderBy: { name: "asc" } },
      },
    }) as Promise<CharDetail | null>,
    prisma.class.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);


  if (!character) notFound();

  const level = totalLevel(character.classes);
  const pb = profBonus(level);

  const baseScores: Record<AbilityScore, number> = {
    STR: character.baseStr,
    DEX: character.baseDex,
    CON: character.baseCon,
    INT: character.baseInt,
    WIS: character.baseWis,
    CHA: character.baseCha,
  };

  const speciesAsi: Partial<Record<AbilityScore, number>> = (() => {
    if (!character.species) return {};
    if (character.species.flexibleAsi)
      return character.speciesAsiChoices
        ? (JSON.parse(character.speciesAsiChoices) as Partial<Record<AbilityScore, number>>)
        : {};
    return JSON.parse(character.species.abilityScoreIncreases) as Partial<Record<AbilityScore, number>>;
  })();

  const subraceAsi: Partial<Record<AbilityScore, number>> = character.subspecies
    ? (JSON.parse(character.subspecies.abilityScoreIncrease) as Partial<Record<AbilityScore, number>>)
    : {};

  const backgroundAsi: Partial<Record<AbilityScore, number>> = character.backgroundAsiChoices
    ? (JSON.parse(character.backgroundAsiChoices) as Partial<Record<AbilityScore, number>>)
    : {};

  const ALL_SCORES = ["STR", "DEX", "CON", "INT", "WIS", "CHA"] as AbilityScore[];
  const scores = Object.fromEntries(
    ALL_SCORES.map((a) => [
      a,
      baseScores[a] + (speciesAsi[a] ?? 0) + (subraceAsi[a] ?? 0) + (backgroundAsi[a] ?? 0),
    ])
  ) as Record<AbilityScore, number>;

  const mods = Object.fromEntries(
    Object.entries(scores).map(([k, v]) => [k, abilityMod(v)])
  ) as Record<AbilityScore, number>;

  const maxHp = character.maxHpOverride ?? computeMaxHp(character.classes, mods.CON);
  const hpPct = Math.min(100, Math.max(0, (character.currentHp / maxHp) * 100));
  const speed = character.speedOverride ?? character.species?.walkSpeed ?? 30;

  const primaryClass = [...character.classes].sort((a, b) => a.classOrder - b.classOrder)[0];
  const saveProficiencies: AbilityScore[] = primaryClass
    ? (JSON.parse(primaryClass.class.savingThrows) as AbilityScore[])
    : [];

  const backgroundSkills: string[] = character.background
    ? (JSON.parse(character.background.skillProficiencies) as string[])
    : [];

  const skillMap = Object.fromEntries(
    character.skillProficiencies.map((sp) => [sp.skill, sp.level])
  ) as Partial<Record<Skill, ProficiencyLevel>>;

  function effectiveProficiency(skill: Skill): { level: ProficiencyLevel; source: "character" | "background" | null } {
    const explicit = skillMap[skill];
    if (explicit && explicit !== "NONE") return { level: explicit, source: "character" };
    if (backgroundSkills.includes(skill)) return { level: "PROFICIENT", source: "background" };
    return { level: "NONE", source: null };
  }

  function skillBonus(skill: Skill) {
    const base = mods[SKILL_ABILITY[skill]];
    const { level: prof } = effectiveProficiency(skill);
    if (prof === "HALF") return base + Math.floor(pb / 2);
    if (prof === "PROFICIENT") return base + pb;
    if (prof === "EXPERTISE") return base + pb * 2;
    return base;
  }

  const armorProfs = [...new Set(
    character.classes.flatMap((cc) => JSON.parse(cc.class.armorProficiencies) as string[])
  )];
  const weaponProfs = [...new Set(
    character.classes.flatMap((cc) => JSON.parse(cc.class.weaponProficiencies) as string[])
  )];
  const toolProfsSeen = new Set<string>();
  const toolProfs: Tool[] = [];
  for (const cc of character.classes) {
    for (const tp of cc.class.toolProficiencies) {
      if (!toolProfsSeen.has(tp.tool.id)) {
        toolProfsSeen.add(tp.tool.id);
        toolProfs.push(tp.tool);
      }
    }
  }
  for (const bp of character.background?.toolProficiencies ?? []) {
    if (!toolProfsSeen.has(bp.tool.id)) {
      toolProfsSeen.add(bp.tool.id);
      toolProfs.push(bp.tool);
    }
  }

  const languages = ["Common", ...character.languages.map((l) => l.name)];

  const classLabel =
    character.classes.length > 0
      ? character.classes
          .map(
            (c) =>
              `${c.class.name} ${c.level}${c.subclass ? ` (${c.subclass.name})` : ""}`
          )
          .join(" / ")
      : "No class";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          All Characters
        </Link>

        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">{character.name}</h1>
            <p className="mt-1 text-muted-foreground">{classLabel}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {level > 0 && <Badge>Level {level}</Badge>}
            {character.inspiration && (
              <Badge variant="outline" className="gap-1">
                <Star className="h-3 w-3" /> Inspired
              </Badge>
            )}
            <LevelUpButton
              characterId={character.id}
              existingClasses={character.classes}
              allClasses={allClasses}
            />
            <DeleteCharacterButton id={character.id} name={character.name} />
          </div>
        </div>

        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {character.species && (
            <span>
              {character.subspecies
                ? `${character.species.name} (${character.subspecies.name})`
                : character.species.name}
            </span>
          )}
          {character.background && (
            <span>{character.background.name} background</span>
          )}
          {character.alignment && (
            <span>{formatAlignment(character.alignment)}</span>
          )}
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="spells">Spells</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Ability scores */}
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {(Object.entries(scores) as [AbilityScore, number][]).map(
              ([ability, score]) => (
                <Card key={ability} className="text-center">
                  <CardHeader className="p-2 pb-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {ability}
                    </p>
                  </CardHeader>
                  <CardContent className="p-2 pt-1">
                    <p className="text-2xl font-bold">{fmtMod(mods[ability])}</p>
                    <p className="text-xs text-muted-foreground">{score}</p>
                  </CardContent>
                </Card>
              )
            )}
          </div>

          {/* Combat stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card>
              <CardHeader className="px-4 pb-1 pt-3">
                <CardTitle className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Heart className="h-3.5 w-3.5" /> Hit Points
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-3">
                <p className="text-2xl font-bold">
                  {character.currentHp}
                  <span className="text-sm font-normal text-muted-foreground">
                    {" "}/ {maxHp}
                  </span>
                </p>
                {character.tempHp > 0 && (
                  <p className="text-xs text-muted-foreground">
                    +{character.tempHp} temp
                  </p>
                )}
                <Progress value={hpPct} className="mt-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="px-4 pb-1 pt-3">
                <CardTitle className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Shield className="h-3.5 w-3.5" /> Armor Class
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-3">
                <p className="text-2xl font-bold">
                  {10 + mods.DEX + character.armorClassBonus}
                </p>
                <p className="text-xs text-muted-foreground">Unarmored</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="px-4 pb-1 pt-3">
                <CardTitle className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Zap className="h-3.5 w-3.5" /> Initiative
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-3">
                <p className="text-2xl font-bold">
                  {fmtMod(mods.DEX + character.initiativeBonus)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="px-4 pb-1 pt-3">
                <CardTitle className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Wind className="h-3.5 w-3.5" /> Speed
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-3">
                <p className="text-2xl font-bold">{speed}</p>
                <p className="text-xs text-muted-foreground">ft.</p>
              </CardContent>
            </Card>
          </div>

          {/* Saving throws + passives */}
          <div className="grid gap-3 sm:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Saving Throws</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5">
                {(Object.keys(scores) as AbilityScore[]).map((ability) => {
                  const isProficient = saveProficiencies.includes(ability);
                  const bonus = isProficient
                    ? mods[ability] + pb
                    : mods[ability];
                  return (
                    <div
                      key={ability}
                      className="flex items-center justify-between text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={
                            isProficient
                              ? "text-primary"
                              : "text-muted-foreground"
                          }
                        >
                          {isProficient ? "●" : "○"}
                        </span>
                        <span>{ABILITY_LABELS[ability]}</span>
                      </div>
                      <span className="font-medium tabular-nums">
                        {fmtMod(bonus)}
                      </span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Proficiency & Passives</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Proficiency Bonus</span>
                  <span className="font-bold">{fmtMod(pb)}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Passive Perception</span>
                  <span className="font-medium tabular-nums">
                    {10 + skillBonus("PERCEPTION")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    Passive Investigation
                  </span>
                  <span className="font-medium tabular-nums">
                    {10 + skillBonus("INVESTIGATION")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Passive Insight</span>
                  <span className="font-medium tabular-nums">
                    {10 + skillBonus("INSIGHT")}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
          {/* Proficiencies & Languages */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Proficiencies &amp; Languages</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {armorProfs.length > 0 && (
                <div className="flex gap-2">
                  <span className="w-28 shrink-0 text-muted-foreground">Armor</span>
                  <span>{armorProfs.join(", ")}</span>
                </div>
              )}
              {weaponProfs.length > 0 && (
                <div className="flex gap-2">
                  <span className="w-28 shrink-0 text-muted-foreground">Weapons</span>
                  <span>{weaponProfs.join(", ")}</span>
                </div>
              )}
              {toolProfs.length > 0 && (
                <div className="flex gap-2">
                  <span className="w-28 shrink-0 text-muted-foreground">Tools</span>
                  <span>{toolProfs.map((t) => t.name).join(", ")}</span>
                </div>
              )}
              <div className="flex gap-2">
                <span className="w-28 shrink-0 text-muted-foreground">Languages</span>
                <span>{languages.join(", ")}</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="skills">
          <Card>
            <CardContent className="pt-4">
              <div className="grid gap-1 sm:grid-cols-2">
                {(Object.keys(SKILL_LABELS) as Skill[]).map((skill) => {
                  const { level: prof, source } = effectiveProficiency(skill);
                  const bonus = skillBonus(skill);
                  return (
                    <div
                      key={skill}
                      className="flex items-center justify-between rounded-md px-2 py-1 text-sm hover:bg-muted/50"
                    >
                      <div className="flex items-center gap-2">
                        <span className={prof !== "NONE" ? "text-primary" : "text-muted-foreground"}>
                          {profIcon(prof)}
                        </span>
                        <span>{SKILL_LABELS[skill]}</span>
                        <span className="text-xs text-muted-foreground">
                          ({SKILL_ABILITY[skill]})
                        </span>
                        {source === "background" && (
                          <span className="text-xs text-muted-foreground italic">bg</span>
                        )}
                      </div>
                      <span className="font-medium tabular-nums">{fmtMod(bonus)}</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="space-y-4">
          {character.species && character.species.features.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                {character.species.name}
              </h3>
              <div className="space-y-2">
                {character.species.features.map((f) => (
                  <Card key={f.id}>
                    <CardContent className="flex items-start gap-3 py-3">
                      <span className="mt-0.5 flex h-6 min-w-[2.5rem] items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground">
                        L{f.gainedAtLevel}
                      </span>
                      <div>
                        <p className="text-sm font-semibold">{f.name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground whitespace-pre-wrap">{f.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
          {character.subspecies && character.subspecies.features.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                {character.subspecies.name}
              </h3>
              <div className="space-y-2">
                {character.subspecies.features.map((f) => (
                  <Card key={f.id}>
                    <CardContent className="flex items-start gap-3 py-3">
                      <span className="mt-0.5 flex h-6 min-w-[2.5rem] items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground">
                        L{f.gainedAtLevel}
                      </span>
                      <div>
                        <p className="text-sm font-semibold">{f.name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground whitespace-pre-wrap">{f.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
          {character.classes.map((cc) => {
            const unlocked = cc.class.features.filter((f) => f.level <= cc.level);
            return (
              <div key={cc.id}>
                <h3 className="mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  {cc.class.name}
                </h3>
                {unlocked.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No features defined for this class yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {unlocked.map((f) => (
                      <Card key={f.id}>
                        <CardContent className="flex items-start gap-3 py-3">
                          <span className="mt-0.5 flex h-6 min-w-[2.5rem] items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground">
                            L{f.level}
                          </span>
                          <div>
                            <p className="text-sm font-semibold">{f.name}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground whitespace-pre-wrap">
                              {f.description}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          {character.classes.length === 0 && (
            <p className="text-sm text-muted-foreground">No class assigned.</p>
          )}
        </TabsContent>

        <TabsContent value="spells">
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
            <p className="text-muted-foreground">
              Spell management coming in a future update.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="inventory">
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
            <p className="text-muted-foreground">
              Inventory management coming in a future update.
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
