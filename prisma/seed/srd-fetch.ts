// Fetches SRD content from dnd5eapi.co and seeds the database.
// Species are seeded by species-2024.ts instead; this handles Spells, Classes, Backgrounds, Feats.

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

  const rows = spells.map((s: any) => {
    const components: string[] = [];
    if (s.components?.includes("V")) components.push("V");
    if (s.components?.includes("S")) components.push("S");
    if (s.components?.includes("M")) components.push("M");

    return {
      slug: s.index as string,
      name: s.name as string,
      level: s.level as number,
      school: (schoolMap[s.school?.index ?? "evocation"] ?? "EVOCATION") as any,
      castingTime: s.casting_time as string,
      range: s.range as string,
      components: JSON.stringify(components),
      materials: (s.material as string) ?? null,
      duration: s.duration as string,
      ritual: (s.ritual as boolean) ?? false,
      concentration: (s.concentration as boolean) ?? false,
      description: Array.isArray(s.desc) ? s.desc.join("\n\n") : (s.desc ?? ""),
      atHigherLevels: s.higher_level?.join("\n\n") ?? null,
      classAccess: JSON.stringify((s.classes ?? []).map((c: any) => c.index)),
    };
  });

  await prisma.spell.createMany({ data: rows });
  console.log(`     ✓ ${rows.length} spells`);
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
        hitDie: cls.hit_die ?? 8,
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
        featureRows.push({
          slug,
          name: feat.name ?? feat.index,
          description: "",
          classId: dbClass.id,
          level: lvl.level,
        });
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
        rows.push({
          slug,
          name: feat.name ?? feat.index,
          description: "",
          subclassId: dbSub.id,
          level: lvl.level,
        });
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
      description: bg.name as string,
      skillProficiencies: JSON.stringify(skillProfs),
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
    category: "GENERAL" as const,
    description: Array.isArray(feat.desc) ? feat.desc.join("\n") : (feat.desc ?? feat.name),
  }));

  await prisma.feat.createMany({ data: rows });
  console.log(`     ✓ ${rows.length} feats`);
}
