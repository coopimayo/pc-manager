import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../../src/generated/prisma/client";

const adapter = new PrismaLibSql({ url: "file:./prisma/dev.db" });
const prisma = new PrismaClient({ adapter });

// ─── Fighter ────────────────────────────────────────────────────────────────

const FIGHTER_FEATURES: {
  slug: string;
  name: string;
  description: string;
  level: number;
  isChoice?: boolean;
  choiceCount?: number;
  choiceType?: string;
}[] = [
  {
    slug: "fighter-fighting-style",
    name: "Fighting Style",
    description:
      "You adopt a particular style of fighting as your specialty. Choose one of the following options: Archery, Defense, Dueling, Great Weapon Fighting, Protection, or Two-Weapon Fighting. You can't take a Fighting Style option more than once, even if you later get to choose again.",
    level: 1,
    isChoice: true,
    choiceCount: 1,
    choiceType: "FIGHTING_STYLE",
  },
  {
    slug: "fighter-second-wind",
    name: "Second Wind",
    description:
      "You have a limited well of stamina that you can draw on to protect yourself from harm. On your turn, you can use a bonus action to regain hit points equal to 1d10 + your fighter level. Once you use this feature, you must finish a short or long rest before you can use it again.",
    level: 1,
  },
  {
    slug: "fighter-action-surge",
    name: "Action Surge",
    description:
      "Starting at 2nd level, you can push yourself beyond your normal limits for a moment. On your turn, you can take one additional action on top of your regular action and a possible bonus action. Once you use this feature, you must finish a short or long rest before you can use it again. Starting at 17th level, you can use it twice before a rest, but only once on the same turn.",
    level: 2,
  },
  {
    slug: "fighter-martial-archetype",
    name: "Martial Archetype",
    description:
      "At 3rd level, you choose an archetype that you strive to emulate in your combat styles and techniques. The archetype you choose grants you features at 3rd level and again at 7th, 10th, 15th, and 18th level.",
    level: 3,
    isChoice: true,
    choiceCount: 1,
    choiceType: "SUBCLASS",
  },
  {
    slug: "fighter-asi-4",
    name: "Ability Score Improvement",
    description:
      "When you reach 4th level, and again at 6th, 8th, 12th, 14th, 16th, and 19th level, you can increase one ability score of your choice by 2, or you can increase two ability scores of your choice by 1 each. As normal, you can't increase an ability score above 20 using this feature.",
    level: 4,
  },
  {
    slug: "fighter-martial-versatility-4",
    name: "Martial Versatility",
    description:
      "Whenever you reach a level in this class that grants the Ability Score Improvement feature, you can replace a fighting style you know with another fighting style available to fighters. This replacement represents a shift of focus in your martial training and practice, causing you to lose the benefits of one style and gain the benefits of another style.",
    level: 4,
  },
  {
    slug: "fighter-extra-attack",
    name: "Extra Attack",
    description:
      "Beginning at 5th level, you can attack twice, instead of once, whenever you take the Attack action on your turn. The number of attacks increases to three when you reach 11th level in this class and to four when you reach 20th level in this class.",
    level: 5,
  },
  {
    slug: "fighter-asi-6",
    name: "Ability Score Improvement",
    description:
      "When you reach 6th level you can increase one ability score of your choice by 2, or you can increase two ability scores of your choice by 1 each. As normal, you can't increase an ability score above 20 using this feature.",
    level: 6,
  },
  {
    slug: "fighter-martial-versatility-6",
    name: "Martial Versatility",
    description:
      "Whenever you reach a level in this class that grants the Ability Score Improvement feature, you can replace a fighting style you know with another fighting style available to fighters.",
    level: 6,
  },
  {
    slug: "fighter-asi-8",
    name: "Ability Score Improvement",
    description:
      "When you reach 8th level you can increase one ability score of your choice by 2, or you can increase two ability scores of your choice by 1 each. As normal, you can't increase an ability score above 20 using this feature.",
    level: 8,
  },
  {
    slug: "fighter-martial-versatility-8",
    name: "Martial Versatility",
    description:
      "Whenever you reach a level in this class that grants the Ability Score Improvement feature, you can replace a fighting style you know with another fighting style available to fighters.",
    level: 8,
  },
  {
    slug: "fighter-indomitable",
    name: "Indomitable",
    description:
      "Beginning at 9th level, you can reroll a saving throw that you fail. If you do so, you must use the new roll, and you can't use this feature again until you finish a long rest. You can use this feature twice between long rests starting at 13th level and three times between long rests starting at 17th level.",
    level: 9,
  },
  {
    slug: "fighter-extra-attack-2",
    name: "Extra Attack (×2)",
    description:
      "At 11th level, you can attack three times, instead of once, whenever you take the Attack action on your turn.",
    level: 11,
  },
  {
    slug: "fighter-asi-12",
    name: "Ability Score Improvement",
    description:
      "When you reach 12th level you can increase one ability score of your choice by 2, or you can increase two ability scores of your choice by 1 each. As normal, you can't increase an ability score above 20 using this feature.",
    level: 12,
  },
  {
    slug: "fighter-martial-versatility-12",
    name: "Martial Versatility",
    description:
      "Whenever you reach a level in this class that grants the Ability Score Improvement feature, you can replace a fighting style you know with another fighting style available to fighters.",
    level: 12,
  },
  {
    slug: "fighter-indomitable-2",
    name: "Indomitable (×2)",
    description:
      "At 13th level, you can use your Indomitable feature twice between long rests.",
    level: 13,
  },
  {
    slug: "fighter-asi-14",
    name: "Ability Score Improvement",
    description:
      "When you reach 14th level you can increase one ability score of your choice by 2, or you can increase two ability scores of your choice by 1 each. As normal, you can't increase an ability score above 20 using this feature.",
    level: 14,
  },
  {
    slug: "fighter-martial-versatility-14",
    name: "Martial Versatility",
    description:
      "Whenever you reach a level in this class that grants the Ability Score Improvement feature, you can replace a fighting style you know with another fighting style available to fighters.",
    level: 14,
  },
  {
    slug: "fighter-asi-16",
    name: "Ability Score Improvement",
    description:
      "When you reach 16th level you can increase one ability score of your choice by 2, or you can increase two ability scores of your choice by 1 each. As normal, you can't increase an ability score above 20 using this feature.",
    level: 16,
  },
  {
    slug: "fighter-martial-versatility-16",
    name: "Martial Versatility",
    description:
      "Whenever you reach a level in this class that grants the Ability Score Improvement feature, you can replace a fighting style you know with another fighting style available to fighters.",
    level: 16,
  },
  {
    slug: "fighter-action-surge-2",
    name: "Action Surge (×2)",
    description:
      "At 17th level, you can use Action Surge twice before a rest, but only once on the same turn.",
    level: 17,
  },
  {
    slug: "fighter-indomitable-3",
    name: "Indomitable (×3)",
    description:
      "At 17th level, you can use your Indomitable feature three times between long rests.",
    level: 17,
  },
  {
    slug: "fighter-asi-19",
    name: "Ability Score Improvement",
    description:
      "When you reach 19th level you can increase one ability score of your choice by 2, or you can increase two ability scores of your choice by 1 each. As normal, you can't increase an ability score above 20 using this feature.",
    level: 19,
  },
  {
    slug: "fighter-martial-versatility-19",
    name: "Martial Versatility",
    description:
      "Whenever you reach a level in this class that grants the Ability Score Improvement feature, you can replace a fighting style you know with another fighting style available to fighters.",
    level: 19,
  },
  {
    slug: "fighter-extra-attack-3",
    name: "Extra Attack (×3)",
    description:
      "At 20th level, you can attack four times, instead of once, whenever you take the Attack action on your turn.",
    level: 20,
  },
];

async function seedFighter() {
  const fighter = await prisma.class.upsert({
    where: { slug: "fighter" },
    update: {},
    create: {
      slug: "fighter",
      name: "Fighter",
      description:
        "A master of martial combat, skilled with a variety of weapons and armor.",
      flavorText:
        "Questing knights, conquering overlords, royal champions, elite foot soldiers, hardened mercenaries, and bandit kings—as fighters, they all share an unparalleled mastery with weapons and armor, and a thorough knowledge of the skills of combat.",
      hitDie: 10,
      armorProficiencies: JSON.stringify(["Light", "Medium", "Heavy", "Shield"]),
      weaponProficiencies: JSON.stringify(["Simple", "Martial"]),
      savingThrows: JSON.stringify(["STR", "CON"]),
      skillChoiceCount: 2,
      skillChoicePool: JSON.stringify([
        "ACROBATICS",
        "ANIMAL_HANDLING",
        "ATHLETICS",
        "HISTORY",
        "INSIGHT",
        "INTIMIDATION",
        "PERCEPTION",
        "SURVIVAL",
      ]),
      spellcastingType: "NONE",
    },
  });

  console.log(`  Upserted class: ${fighter.name}`);

  for (const f of FIGHTER_FEATURES) {
    const existing = await prisma.classFeature.findFirst({
      where: { slug: f.slug, classId: fighter.id },
    });
    const data = {
      slug: f.slug,
      name: f.name,
      description: f.description,
      level: f.level,
      classId: fighter.id,
      isChoice: f.isChoice ?? false,
      choiceCount: f.choiceCount ?? null,
      choiceType: f.choiceType ?? null,
    };
    const feature = existing
      ? await prisma.classFeature.update({ where: { id: existing.id }, data })
      : await prisma.classFeature.create({ data });
    console.log(`    ${existing ? "Updated" : "Created"} feature [L${feature.level}]: ${feature.name}`);
  }
}

// ─── Tools ──────────────────────────────────────────────────────────────────

type ToolSeed = { slug: string; name: string; category: string; costGp: number | null; weightLb: number | null };

const TOOLS: ToolSeed[] = [
  // Artisan's tools
  { slug: "alchemists-supplies",    name: "Alchemist's supplies",    category: "ARTISAN", costGp: 50,   weightLb: 8    },
  { slug: "brewers-supplies",       name: "Brewer's supplies",       category: "ARTISAN", costGp: 20,   weightLb: 9    },
  { slug: "calligraphers-supplies", name: "Calligrapher's supplies", category: "ARTISAN", costGp: 10,   weightLb: 5    },
  { slug: "carpenters-tools",       name: "Carpenter's tools",       category: "ARTISAN", costGp: 8,    weightLb: 6    },
  { slug: "cartographers-tools",    name: "Cartographer's tools",    category: "ARTISAN", costGp: 15,   weightLb: 6    },
  { slug: "cobblers-tools",         name: "Cobbler's tools",         category: "ARTISAN", costGp: 5,    weightLb: 5    },
  { slug: "cooks-utensils",         name: "Cook's utensils",         category: "ARTISAN", costGp: 1,    weightLb: 8    },
  { slug: "glassblowers-tools",     name: "Glassblower's tools",     category: "ARTISAN", costGp: 30,   weightLb: 5    },
  { slug: "jewelers-tools",         name: "Jeweler's tools",         category: "ARTISAN", costGp: 25,   weightLb: 2    },
  { slug: "leatherworkers-tools",   name: "Leatherworker's tools",   category: "ARTISAN", costGp: 5,    weightLb: 5    },
  { slug: "masons-tools",           name: "Mason's tools",           category: "ARTISAN", costGp: 10,   weightLb: 8    },
  { slug: "painters-supplies",      name: "Painter's supplies",      category: "ARTISAN", costGp: 10,   weightLb: 5    },
  { slug: "potters-tools",          name: "Potter's tools",          category: "ARTISAN", costGp: 10,   weightLb: 3    },
  { slug: "smiths-tools",           name: "Smith's tools",           category: "ARTISAN", costGp: 20,   weightLb: 8    },
  { slug: "tinkers-tools",          name: "Tinker's tools",          category: "ARTISAN", costGp: 50,   weightLb: 10   },
  { slug: "weavers-tools",          name: "Weaver's tools",          category: "ARTISAN", costGp: 1,    weightLb: 5    },
  { slug: "woodcarvers-tools",      name: "Woodcarver's tools",      category: "ARTISAN", costGp: 1,    weightLb: 5    },
  // Gaming sets
  { slug: "dice-set",               name: "Dice set",                category: "GAMING_SET", costGp: 0.1,  weightLb: null },
  { slug: "dragonchess-set",        name: "Dragonchess set",         category: "GAMING_SET", costGp: 1,    weightLb: 0.5  },
  { slug: "playing-card-set",       name: "Playing card set",        category: "GAMING_SET", costGp: 0.5,  weightLb: null },
  { slug: "three-dragon-ante-set",  name: "Three-Dragon Ante set",   category: "GAMING_SET", costGp: 1,    weightLb: null },
  // Musical instruments
  { slug: "bagpipes",               name: "Bagpipes",                category: "MUSICAL_INSTRUMENT", costGp: 30,   weightLb: 6    },
  { slug: "drum",                   name: "Drum",                    category: "MUSICAL_INSTRUMENT", costGp: 6,    weightLb: 3    },
  { slug: "dulcimer",               name: "Dulcimer",                category: "MUSICAL_INSTRUMENT", costGp: 25,   weightLb: 10   },
  { slug: "flute",                  name: "Flute",                   category: "MUSICAL_INSTRUMENT", costGp: 2,    weightLb: 1    },
  { slug: "lute",                   name: "Lute",                    category: "MUSICAL_INSTRUMENT", costGp: 35,   weightLb: 2    },
  { slug: "lyre",                   name: "Lyre",                    category: "MUSICAL_INSTRUMENT", costGp: 30,   weightLb: 2    },
  { slug: "horn",                   name: "Horn",                    category: "MUSICAL_INSTRUMENT", costGp: 3,    weightLb: 2    },
  { slug: "pan-flute",              name: "Pan flute",               category: "MUSICAL_INSTRUMENT", costGp: 12,   weightLb: 2    },
  { slug: "shawm",                  name: "Shawm",                   category: "MUSICAL_INSTRUMENT", costGp: 2,    weightLb: 1    },
  { slug: "viol",                   name: "Viol",                    category: "MUSICAL_INSTRUMENT", costGp: 30,   weightLb: 1    },
  // Miscellaneous
  { slug: "disguise-kit",           name: "Disguise kit",            category: "MISCELLANEOUS", costGp: 25,   weightLb: 3    },
  { slug: "forgery-kit",            name: "Forgery kit",             category: "MISCELLANEOUS", costGp: 15,   weightLb: 5    },
  { slug: "herbalism-kit",          name: "Herbalism kit",           category: "MISCELLANEOUS", costGp: 5,    weightLb: 3    },
  { slug: "navigators-tools",       name: "Navigator's tools",       category: "MISCELLANEOUS", costGp: 25,   weightLb: 2    },
  { slug: "poisoners-kit",          name: "Poisoner's kit",          category: "MISCELLANEOUS", costGp: 50,   weightLb: 2    },
  { slug: "thieves-tools",          name: "Thieves' tools",          category: "MISCELLANEOUS", costGp: 25,   weightLb: 1    },
];

async function seedTools() {
  for (const t of TOOLS) {
    await prisma.tool.upsert({
      where: { slug: t.slug },
      update: { name: t.name, costGp: t.costGp, weightLb: t.weightLb },
      create: { slug: t.slug, name: t.name, category: t.category as never, costGp: t.costGp, weightLb: t.weightLb },
    });
  }
  console.log(`  Upserted ${TOOLS.length} tools`);
}

// ─── Languages ──────────────────────────────────────────────────────────────

type LanguageSeed = {
  slug: string;
  name: string;
  typicalSpeakers: string | null;
  script: string | null;
  isExotic: boolean;
};

const LANGUAGES: LanguageSeed[] = [
  // Standard
  { slug: "common",   name: "Common",   typicalSpeakers: "Humans",            script: "Common",   isExotic: false },
  { slug: "dwarvish", name: "Dwarvish", typicalSpeakers: "Dwarves",           script: "Dwarvish", isExotic: false },
  { slug: "elvish",   name: "Elvish",   typicalSpeakers: "Elves",             script: "Elvish",   isExotic: false },
  { slug: "giant",    name: "Giant",    typicalSpeakers: "Ogres, Giants",     script: "Dwarvish", isExotic: false },
  { slug: "gnomish",  name: "Gnomish",  typicalSpeakers: "Gnomes",            script: "Dwarvish", isExotic: false },
  { slug: "goblin",   name: "Goblin",   typicalSpeakers: "Goblinoids",        script: "Dwarvish", isExotic: false },
  { slug: "halfling", name: "Halfling", typicalSpeakers: "Halflings",         script: "Common",   isExotic: false },
  { slug: "orc",      name: "Orc",      typicalSpeakers: "Orcs",              script: "Dwarvish", isExotic: false },
  // Exotic
  { slug: "abyssal",      name: "Abyssal",      typicalSpeakers: "Demons",               script: "Infernal",  isExotic: true },
  { slug: "celestial",    name: "Celestial",    typicalSpeakers: "Celestials",           script: "Celestial", isExotic: true },
  { slug: "draconic",     name: "Draconic",     typicalSpeakers: "Dragons, dragonborn",  script: "Draconic",  isExotic: true },
  { slug: "deep-speech",  name: "Deep Speech",  typicalSpeakers: "Aboleths, cloakers",   script: null,        isExotic: true },
  { slug: "infernal",     name: "Infernal",     typicalSpeakers: "Devils",               script: "Infernal",  isExotic: true },
  { slug: "primordial",   name: "Primordial",   typicalSpeakers: "Elementals",           script: "Dwarvish",  isExotic: true },
  { slug: "sylvan",       name: "Sylvan",       typicalSpeakers: "Fey creatures",        script: "Elvish",    isExotic: true },
  { slug: "undercommon",  name: "Undercommon",  typicalSpeakers: "Underworld traders",   script: "Elvish",    isExotic: true },
];

async function seedLanguages() {
  for (const l of LANGUAGES) {
    await prisma.language.upsert({
      where: { slug: l.slug },
      update: { name: l.name, typicalSpeakers: l.typicalSpeakers, script: l.script, isExotic: l.isExotic },
      create: l,
    });
  }
  console.log(`  Upserted ${LANGUAGES.length} languages`);
}

async function main() {
  console.log("Seeding…");
  await seedTools();
  await seedFighter();
  await seedLanguages();
  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
