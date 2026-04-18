// Fetches SRD content from dnd5eapi.co and seeds the database.
// Uses bulk list fetches + batched inserts to avoid overwhelming the system.

import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../../src/generated/prisma/client";

const adapter = new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

const BASE = "https://www.dnd5eapi.co/api/2014";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`GET ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchAllDetails<T>(endpoint: string, batchSize = 20, delayMs = 300): Promise<T[]> {
  const list = await get<{ results: { index: string }[] }>(endpoint);
  const slugs = list.results.map((r) => r.index);
  const results: T[] = [];
  for (let i = 0; i < slugs.length; i += batchSize) {
    const batch = slugs.slice(i, i + batchSize);
    const details = await Promise.all(batch.map((s) => get<T>(`${endpoint}/${s}`)));
    results.push(...details);
    if (i + batchSize < slugs.length) await sleep(delayMs);
  }
  return results;
}

export async function seedSrdData() {
  console.log("  → Spells (~5-10s)…");
  await seedSpells();
  console.log("  → Equipment…");
  await seedEquipment();
  console.log("  → Species / Races…");
  await seedSpecies();
  console.log("  → Classes + Features…");
  await seedClasses();
  console.log("  → Backgrounds…");
  await seedBackgrounds();
  console.log("  → Feats…");
  await seedFeats();
}

// ─── SPELLS ──────────────────────────────────────────────────────────────────

async function seedSpells() {
  if (await prisma.spell.count() > 0) { console.log("     ✓ already seeded"); return; }

  const spells = await fetchAllDetails<any>("/spells", 30, 200);

  const schoolMap: Record<string, string> = {
    abjuration: "ABJURATION", conjuration: "CONJURATION", divination: "DIVINATION",
    enchantment: "ENCHANTMENT", evocation: "EVOCATION", illusion: "ILLUSION",
    necromancy: "NECROMANCY", transmutation: "TRANSMUTATION",
  };
  const ctUnitMap: Record<string, string> = {
    action: "ACTION", "bonus action": "BONUS_ACTION", reaction: "REACTION",
    minute: "MINUTE", minutes: "MINUTE", hour: "HOUR", hours: "HOUR",
  };

  const rows = spells.map((s: any) => {
    const ctParts = (s.casting_time as string).toLowerCase().split(" ");
    const ctValue = parseInt(ctParts[0]) || 1;
    const ctUnitRaw = ctParts.slice(1).join(" ").replace(/s$/, "");
    const ctUnit = ctUnitMap[ctUnitRaw] ?? "ACTION";
    const durationType = (() => {
      const d = (s.duration as string).toLowerCase();
      if (d === "instantaneous") return "INSTANTANEOUS";
      if (d.includes("round")) return "ROUNDS";
      if (d.includes("minute")) return "MINUTES";
      if (d.includes("hour")) return "HOURS";
      if (d.includes("day")) return "DAYS";
      if (d.includes("dispelled") || d.includes("until")) return "UNTIL_DISPELLED";
      return "SPECIAL";
    })();
    const components: string[] = [];
    if (s.components?.includes("V")) components.push("V");
    if (s.components?.includes("S")) components.push("S");
    if (s.components?.includes("M")) components.push("M");

    return {
      slug: s.index as string,
      name: s.name as string,
      source: "SRD" as const,
      edition: "EDITION_2014" as const,
      level: s.level as number,
      school: (schoolMap[s.school?.index ?? "evocation"] ?? "EVOCATION") as any,
      castingTimeValue: ctValue,
      castingTimeUnit: ctUnit as any,
      castingTimeCondition: (ctUnit === "REACTION" ? ctParts.slice(2).join(" ") || undefined : undefined),
      rangeUnit: (s.range as string) ?? undefined,
      components: JSON.stringify(components),
      materialComponent: (s.material as string) ?? undefined,
      concentrationRequired: (s.concentration as boolean) ?? false,
      ritual: (s.ritual as boolean) ?? false,
      durationType: durationType as any,
      description: Array.isArray(s.desc) ? s.desc.join("\n\n") : (s.desc ?? ""),
      atHigherLevels: s.higher_level?.join("\n\n") ?? undefined,
      classesWithAccess: JSON.stringify((s.classes ?? []).map((c: any) => c.index)),
    };
  });

  await prisma.spell.createMany({ data: rows });
  console.log(`     ✓ ${rows.length} spells`);
}

// ─── EQUIPMENT ───────────────────────────────────────────────────────────────

async function seedEquipment() {
  if (await prisma.equipment.count() > 0) { console.log("     ✓ already seeded"); return; }

  const items = await fetchAllDetails<any>("/equipment", 30, 200);

  const catMap: Record<string, string> = {
    "adventuring-gear": "ADVENTURING_GEAR", armor: "ARMOR", weapon: "WEAPON",
    tools: "TOOL", mounts: "MOUNT", vehicles: "VEHICLE",
  };
  const weaponTypeMap: Record<string, string> = {
    "simple-melee": "SIMPLE_MELEE", "simple-ranged": "SIMPLE_RANGED",
    "martial-melee": "MARTIAL_MELEE", "martial-ranged": "MARTIAL_RANGED",
  };
  const dmgMap: Record<string, string> = {
    bludgeoning: "BLUDGEONING", piercing: "PIERCING", slashing: "SLASHING",
    acid: "ACID", cold: "COLD", fire: "FIRE", force: "FORCE",
    lightning: "LIGHTNING", necrotic: "NECROTIC", poison: "POISON",
    psychic: "PSYCHIC", radiant: "RADIANT", thunder: "THUNDER",
  };
  const armorTypeMap: Record<string, string> = {
    "light-armor": "LIGHT", "light armor": "LIGHT",
    "medium-armor": "MEDIUM", "medium armor": "MEDIUM",
    "heavy-armor": "HEAVY", "heavy armor": "HEAVY",
    shield: "SHIELD",
  };

  const rows = items.map((item: any) => {
    const catKey = item.equipment_category?.index ?? "adventuring-gear";
    const weaponCat = item.weapon_category_range
      ? `${(item.weapon_category ?? "").toLowerCase()}-${(item.weapon_range ?? "").toLowerCase()}`
      : null;
    const armorCat = (item.armor_category ?? "").toLowerCase().replace(" ", "-");
    const dexMod = item.armor_class?.dex_bonus
      ? item.armor_class.max_bonus != null ? "max_2" : "full"
      : item.armor_class ? "none" : undefined;
    const costGp = item.cost
      ? item.cost.unit === "gp" ? item.cost.quantity
        : item.cost.unit === "sp" ? item.cost.quantity / 10
        : item.cost.quantity / 100
      : undefined;

    return {
      slug: item.index as string,
      name: item.name as string,
      source: "SRD" as const,
      edition: "EDITION_2014" as const,
      category: (catMap[catKey] ?? "ADVENTURING_GEAR") as any,
      costGp,
      weightLbs: (item.weight as number) ?? undefined,
      description: item.desc?.join("\n") ?? undefined,
      weaponType: weaponCat ? ((weaponTypeMap[weaponCat] ?? undefined) as any) : undefined,
      damageDice: item.damage?.damage_dice ?? undefined,
      damageType: item.damage?.damage_type?.index
        ? ((dmgMap[item.damage.damage_type.index] ?? undefined) as any) : undefined,
      twoHandedDamage: item.two_handed_damage?.damage_dice ?? undefined,
      properties: JSON.stringify((item.properties ?? []).map((p: any) => p.index)),
      rangeNormal: item.range?.normal ?? undefined,
      rangeLong: item.range?.long ?? undefined,
      armorType: armorCat ? ((armorTypeMap[armorCat] ?? undefined) as any) : undefined,
      armorClass: item.armor_class?.base ?? undefined,
      armorBonus: item.armor_category === "Shield" ? 2 : undefined,
      dexModifier: dexMod,
      stealthDisadvantage: (item.stealth_disadvantage as boolean) ?? false,
      minStrength: item.str_minimum ?? undefined,
    };
  });

  await prisma.equipment.createMany({ data: rows });
  console.log(`     ✓ ${rows.length} equipment items`);
}

// ─── SPECIES / RACES ─────────────────────────────────────────────────────────

async function seedSpecies() {
  if (await prisma.species.count() > 0) { console.log("     ✓ already seeded"); return; }

  const races = await fetchAllDetails<any>("/races", 10, 200);
  const abilityMap: Record<string, string> = {
    str: "STR", dex: "DEX", con: "CON", int: "INT", wis: "WIS", cha: "CHA",
  };

  for (const race of races) {
    const asi: Record<string, number> = {};
    for (const b of race.ability_bonuses ?? []) asi[abilityMap[b.ability_score.index]] = b.bonus;

    const species = await prisma.species.create({
      data: {
        slug: race.index,
        name: race.name,
        source: "PHB",
        edition: "EDITION_2014",
        // undefined omits the field (stays null in DB) — avoids Prisma JsonNull type issue
        ...(Object.keys(asi).length ? { abilityScoreIncreases: asi } : {}),
        usesBackgroundAsi: false,
        sizes: JSON.stringify([race.size?.toUpperCase() ?? "MEDIUM"]),
        speed: race.speed ?? 30,
        languages: JSON.stringify((race.languages ?? []).map((l: any) => l.name)),
        description: race.age ?? race.name,
      },
    });

    const traitRows = (race.traits ?? []).map((t: any) => ({
      id: `${species.id}-${t.index}`,
      name: t.name ?? t.index,
      description: "",
      speciesId: species.id,
    }));
    if (traitRows.length) await prisma.speciesTrait.createMany({ data: traitRows });

    for (const subraceRef of race.subraces ?? []) {
      const sub = await get<any>(`/subraces/${subraceRef.index}`);
      const subAsi: Record<string, number> = {};
      for (const b of sub.ability_bonuses ?? []) subAsi[abilityMap[b.ability_score.index]] = b.bonus;
      await prisma.subspecies.create({
        data: {
          slug: sub.index,
          name: sub.name,
          source: "PHB",
          edition: "EDITION_2014",
          parentSpeciesId: species.id,
          ...(Object.keys(subAsi).length ? { abilityScoreIncreases: subAsi } : {}),
        },
      });
    }
    await sleep(100);
  }
  console.log(`     ✓ ${races.length} species`);
}

// ─── CLASSES ─────────────────────────────────────────────────────────────────

async function seedClasses() {
  if (await prisma.class.count() > 0) { console.log("     ✓ already seeded"); return; }

  const classes = await fetchAllDetails<any>("/classes", 12, 100);
  const spellcastingMap: Record<string, string> = {
    wizard: "FULL", sorcerer: "FULL", cleric: "FULL", druid: "FULL", bard: "FULL",
    warlock: "PACT_MAGIC", paladin: "HALF", ranger: "HALF",
  };
  const spellAbilityMap: Record<string, string> = {
    wizard: "INT", sorcerer: "CHA", cleric: "WIS", druid: "WIS",
    bard: "CHA", warlock: "CHA", paladin: "CHA", ranger: "WIS",
  };
  const abilityMap: Record<string, string> = {
    str: "STR", dex: "DEX", con: "CON", int: "INT", wis: "WIS", cha: "CHA",
  };

  for (const cls of classes) {
    const savingThrows = (cls.saving_throws ?? []).map(
      (s: any) => abilityMap[s.index] ?? s.index.toUpperCase()
    );
    const dbClass = await prisma.class.create({
      data: {
        slug: cls.index,
        name: cls.name,
        source: "PHB",
        edition: "EDITION_2014",
        hitDie: cls.hit_die ?? 8,
        primaryAbilities: JSON.stringify([]),
        savingThrows: JSON.stringify(savingThrows),
        armorProficiencies: JSON.stringify([]),
        weaponProficiencies: JSON.stringify([]),
        toolProficiencies: JSON.stringify([]),
        skillChoiceCount: cls.proficiency_choices?.[0]?.choose ?? 2,
        skillChoicePool: JSON.stringify([]),
        spellcastingType: (spellcastingMap[cls.index] ?? "NONE") as any,
        ...(spellAbilityMap[cls.index] ? { spellcastingAbility: spellAbilityMap[cls.index] as any } : {}),
        description: cls.name,
      },
    });

    const levelsRes = await get<any[]>(`/classes/${cls.index}/levels`);
    const featureRows: any[] = [];
    const seen = new Set<string>();
    for (const lvl of Array.isArray(levelsRes) ? levelsRes : []) {
      for (const feat of lvl.features ?? []) {
        const slug = `${cls.index}-${feat.index}`;
        if (seen.has(slug)) continue;
        seen.add(slug);
        featureRows.push({ slug, name: feat.name ?? feat.index, description: "", classId: dbClass.id, level: lvl.level, source: "PHB", edition: "EDITION_2014" });
      }
    }
    if (featureRows.length) await prisma.classFeature.createMany({ data: featureRows });
    await sleep(100);
  }

  const subclasses = await fetchAllDetails<any>("/subclasses", 10, 200);
  for (const sc of subclasses) {
    const parentClass = await prisma.class.findUnique({ where: { slug: sc.class?.index } });
    if (!parentClass) continue;
    const dbSub = await prisma.subclass.create({
      data: {
        slug: sc.index,
        name: sc.name,
        source: "PHB",
        edition: "EDITION_2014",
        classId: parentClass.id,
        choiceLevel: 3,
        description: Array.isArray(sc.desc) ? sc.desc.join("\n") : (sc.desc ?? sc.name),
      },
    });
    const scLevels = await get<any[]>(`/subclasses/${sc.index}/levels`).catch(() => []);
    const rows: any[] = [];
    const seen = new Set<string>();
    for (const lvl of Array.isArray(scLevels) ? scLevels : []) {
      for (const feat of lvl.features ?? []) {
        const slug = `${sc.index}-${feat.index}`;
        if (seen.has(slug)) continue;
        seen.add(slug);
        rows.push({ slug, name: feat.name ?? feat.index, description: "", subclassId: dbSub.id, level: lvl.level, source: "PHB", edition: "EDITION_2014" });
      }
    }
    if (rows.length) await prisma.classFeature.createMany({ data: rows });
    await sleep(50);
  }
  console.log(`     ✓ ${classes.length} classes + ${subclasses.length} subclasses`);
}

// ─── BACKGROUNDS ─────────────────────────────────────────────────────────────

async function seedBackgrounds() {
  if (await prisma.background.count() > 0) { console.log("     ✓ already seeded"); return; }

  const backgrounds = await fetchAllDetails<any>("/backgrounds", 15, 200);
  const skillEnumMap: Record<string, string> = {
    acrobatics: "ACROBATICS", "animal-handling": "ANIMAL_HANDLING", arcana: "ARCANA",
    athletics: "ATHLETICS", deception: "DECEPTION", history: "HISTORY",
    insight: "INSIGHT", intimidation: "INTIMIDATION", investigation: "INVESTIGATION",
    medicine: "MEDICINE", nature: "NATURE", perception: "PERCEPTION",
    performance: "PERFORMANCE", persuasion: "PERSUASION", religion: "RELIGION",
    "sleight-of-hand": "SLEIGHT_OF_HAND", stealth: "STEALTH", survival: "SURVIVAL",
  };

  const rows = backgrounds.map((bg: any) => {
    const skillProfs = (bg.starting_proficiencies ?? [])
      .filter((p: any) => p.index.startsWith("skill-"))
      .map((p: any) => skillEnumMap[p.index.replace("skill-", "")] ?? p.index.replace("skill-", "").toUpperCase());
    return {
      slug: bg.index as string,
      name: bg.name as string,
      source: "PHB" as const,
      edition: "EDITION_2014" as const,
      skillProficiencies: JSON.stringify(skillProfs),
      feature: bg.feature?.name ?? bg.name,
      featureDescription: Array.isArray(bg.feature?.desc) ? bg.feature.desc.join("\n") : (bg.feature?.desc ?? ""),
      description: bg.name,
      personalityTraits: JSON.stringify((bg.personality_traits?.from?.options ?? []).map((o: any) => o.string ?? "").filter(Boolean)),
      ideals: JSON.stringify((bg.ideals?.from?.options ?? []).map((o: any) => o.desc ?? "").filter(Boolean)),
      bonds: JSON.stringify((bg.bonds?.from?.options ?? []).map((o: any) => o.string ?? "").filter(Boolean)),
      flaws: JSON.stringify((bg.flaws?.from?.options ?? []).map((o: any) => o.string ?? "").filter(Boolean)),
    };
  });

  await prisma.background.createMany({ data: rows });
  console.log(`     ✓ ${rows.length} backgrounds`);
}

// ─── FEATS ───────────────────────────────────────────────────────────────────

async function seedFeats() {
  if (await prisma.feat.count() > 0) { console.log("     ✓ already seeded"); return; }

  const feats = await fetchAllDetails<any>("/feats", 20, 200);
  const rows = feats.map((feat: any) => ({
    slug: feat.index as string,
    name: feat.name as string,
    source: "PHB" as const,
    edition: "EDITION_2014" as const,
    category: "GENERAL" as const,
    description: Array.isArray(feat.desc) ? feat.desc.join("\n") : (feat.desc ?? feat.name),
  }));

  await prisma.feat.createMany({ data: rows });
  console.log(`     ✓ ${rows.length} feats`);
}
