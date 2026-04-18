// 2024 PHB overrides — upserts 2024-edition species and class revisions.
// Each record uses slug "name-2024" and sets supersedes to the 2014 slug.
// Manually authored since no public API covers 2024 content.
// Add more entries here as needed for expanded sourcebook coverage.

import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../../src/generated/prisma/client";

const adapter = new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

export async function seed2024Overrides() {
  console.log("  Seeding 2024 PHB overrides...");
  await seed2024Species();
  await seed2024Classes();
}

async function seed2024Species() {
  const species2024 = [
    {
      slug: "human-2024",
      name: "Human",
      supersedes: "human",
      description:
        "In the 2024 Player's Handbook, Humans retain their resourcefulness. They no longer gain fixed ASIs — instead the character's background provides the ability score improvements.",
    },
    {
      slug: "elf-2024",
      name: "Elf",
      supersedes: "elf",
      darkvision: 60,
      description:
        "The 2024 revision to Elves refines their traits. Elves retain Darkvision, Keen Senses, Fey Ancestry, and Trance but no longer provide a fixed Dexterity bonus.",
    },
    {
      slug: "dwarf-2024",
      name: "Dwarf",
      supersedes: "dwarf",
      speed: 30,
      darkvision: 120,
      description:
        "2024 Dwarves lose the speed penalty and gain a longer darkvision (120 ft). They no longer provide fixed Constitution bonuses.",
    },
    {
      slug: "halfling-2024",
      name: "Halfling",
      supersedes: "halfling",
      description:
        "2024 Halflings retain Lucky and Brave but ASIs now come from the background.",
    },
    {
      slug: "gnome-2024",
      name: "Gnome",
      supersedes: "gnome",
      darkvision: 60,
      description: "2024 Gnomes retain Gnomish Cunning and darkvision.",
    },
    {
      slug: "half-elf-2024",
      name: "Half-Elf",
      supersedes: "half-elf",
      darkvision: 60,
      description:
        "2024 Half-Elves (now grouped as Elves with a specific lineage option) retain darkvision and Fey Ancestry.",
    },
    {
      slug: "half-orc-2024",
      name: "Half-Orc",
      supersedes: "half-orc",
      darkvision: 60,
      description:
        "2024 Half-Orcs (now Orcs) retain Darkvision, Adrenaline Rush, and Relentless Endurance.",
    },
    {
      slug: "tiefling-2024",
      name: "Tiefling",
      supersedes: "tiefling",
      darkvision: 60,
      description:
        "2024 Tieflings retain Darkvision and Infernal Legacy. ASIs come from background.",
    },
    {
      slug: "dragonborn-2024",
      name: "Dragonborn",
      supersedes: "dragonborn",
      description:
        "2024 Dragonborn retain Draconic Ancestry, Breath Weapon, and Draconic Resistance. ASIs come from background.",
    },
  ];

  for (const s of species2024) {
    await prisma.species.upsert({
      where: { slug: s.slug },
      create: {
        slug: s.slug,
        name: s.name,
        source: "PHB_2024",
        edition: "EDITION_2024",
        abilityScoreIncreases: null,
        usesBackgroundAsi: true,
        sizes: JSON.stringify(["MEDIUM"]),
        speed: s.speed ?? 30,
        darkvision: s.darkvision ?? null,
        languages: JSON.stringify(["Common"]),
        description: s.description,
        supersedes: s.supersedes,
      },
      update: {},
    });
  }
}

async function seed2024Classes() {
  // Patch existing 2014 classes with 2024 subclass timing changes.
  // Most classes already have correct data from the SRD seed.
  // Key 2024 change: Ranger subclass moves to level 3 (same), Cleric stays at level 1 domain.
  // Fighter, Paladin stay at level 3.

  // Upsert 2024 versions of the full caster classes where spell lists changed.
  const classPatches = [
    { slug: "ranger", subclassChoiceLevel: 3 },
    { slug: "fighter", subclassChoiceLevel: 3 },
    { slug: "rogue", subclassChoiceLevel: 3 },
  ];

  for (const patch of classPatches) {
    const cls = await prisma.class.findUnique({ where: { slug: patch.slug } });
    if (!cls) continue;

    // For 2024 we store subclass choice level on the subclasses themselves.
    // Update all subclasses of this class to the correct choice level.
    await prisma.subclass.updateMany({
      where: { classId: cls.id, edition: "EDITION_2014" },
      data: { choiceLevel: patch.subclassChoiceLevel },
    });
  }

  console.log("  2024 class patches applied.");
}
