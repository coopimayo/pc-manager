// Additional species from all published 5e sourcebooks beyond the 2024 PHB core.
// PHB 2014 · EEPC · Volo's/MotM · MToF · Eberron · Ravnica · Theros ·
// Ravenloft · Witchlight · Strixhaven · Spelljammer · Dragonlance · misc.

import "dotenv/config";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../../src/generated/prisma/client";
import type { EffectType, AbilityScore } from "../../src/generated/prisma/client";

const adapter = new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

type EffectInput = {
  type: EffectType;
  value: string;
  castingAbility?: AbilityScore;
  requiredLevel?: number;
  notes?: string;
};

type FeatureInput = {
  name: string;
  description: string;
  gainedAtLevel?: number;
  isChoice?: boolean;
  choiceCount?: number;
  effects?: EffectInput[];
};

type SubspeciesData = {
  slug: string;
  name: string;
  description?: string;
  extraWalkSpeed?: number;
  extraFlySpeed?: number;
  extraDarkvision?: number;
  features?: FeatureInput[];
};

type SpeciesData = {
  slug: string;
  name: string;
  description: string;
  flavorText?: string;
  creatureTypes?: string[];
  sizes?: string[];
  walkSpeed?: number;
  flySpeed?: number;
  swimSpeed?: number;
  climbSpeed?: number;
  darkvision?: number;
  features: FeatureInput[];
  subspecies?: SubspeciesData[];
};

async function createFeatures(
  features: FeatureInput[],
  parentId: { speciesId?: string; subspeciesId?: string }
) {
  for (const f of features) {
    const feature = await prisma.speciesFeature.create({
      data: {
        name: f.name,
        description: f.description,
        gainedAtLevel: f.gainedAtLevel ?? 1,
        isChoice: f.isChoice ?? false,
        choiceCount: f.choiceCount ?? null,
        ...parentId,
      },
    });
    if (f.effects?.length) {
      await prisma.featureEffect.createMany({
        data: f.effects.map((e) => ({
          type: e.type,
          value: e.value,
          castingAbility: e.castingAbility ?? null,
          requiredLevel: e.requiredLevel ?? 1,
          notes: e.notes ?? null,
          speciesFeatureId: feature.id,
        })),
      });
    }
  }
}

async function seedSpecies(data: SpeciesData) {
  if (await prisma.species.findUnique({ where: { slug: data.slug } })) return;
  const s = await prisma.species.create({
    data: {
      slug: data.slug,
      name: data.name,
      description: data.description,
      flavorText: data.flavorText ?? null,
      creatureTypes: JSON.stringify(data.creatureTypes ?? ["HUMANOID"]),
      sizes: JSON.stringify(data.sizes ?? ["MEDIUM"]),
      walkSpeed: data.walkSpeed ?? 30,
      flySpeed: data.flySpeed ?? null,
      swimSpeed: data.swimSpeed ?? null,
      climbSpeed: data.climbSpeed ?? null,
      darkvision: data.darkvision ?? null,
    },
  });
  await createFeatures(data.features, { speciesId: s.id });
  for (const sub of data.subspecies ?? []) {
    const created = await prisma.subspecies.create({
      data: {
        slug: sub.slug,
        name: sub.name,
        description: sub.description ?? null,
        parentSpeciesId: s.id,
        extraWalkSpeed: sub.extraWalkSpeed ?? null,
        extraFlySpeed: sub.extraFlySpeed ?? null,
        extraDarkvision: sub.extraDarkvision ?? null,
      },
    });
    if (sub.features?.length) {
      await createFeatures(sub.features, { subspeciesId: created.id });
    }
  }
}

// ─── PHB 2014 ────────────────────────────────────────────────────────────────

const HALF_ELF: SpeciesData = {
  slug: "half-elf",
  name: "Half-Elf",
  description: "Walking in two worlds but truly belonging to neither, half-elves combine what some say are the best qualities of their elf and human parents: human curiosity, creativity, and ambition tempered by the refined senses, love of nature, and artistic tastes of the elves.",
  flavorText: "Half-elves mature at the same rate humans do and live to about 180 years old.",
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Fey Ancestry",
      description: "You have Advantage on saving throws against being Charmed, and magic can't put you to sleep.",
      effects: [
        { type: "ADVANTAGE_ON", value: "Saving throws against being Charmed" },
        { type: "FEATURE_SPECIAL", value: "magic-sleep-immunity" },
      ],
    },
    {
      name: "Skill Versatility",
      description: "You gain proficiency in two skills of your choice.",
      isChoice: true,
      choiceCount: 2,
      effects: [{ type: "FEATURE_SPECIAL", value: "skill-versatility-choice" }],
    },
  ],
};

const HALF_ORC: SpeciesData = {
  slug: "half-orc",
  name: "Half-Orc",
  description: "Half-orcs graced with a orcish parent's size and strength, and a human parent's capacity to diversify and rise in society, are a formidable presence wherever they appear.",
  flavorText: "Half-orcs typically live to around 75 years.",
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Menacing",
      description: "You gain proficiency in the Intimidation skill.",
      effects: [{ type: "PROFICIENCY_SKILL", value: "INTIMIDATION" }],
    },
    {
      name: "Relentless Endurance",
      description: "When you are reduced to 0 Hit Points but not killed outright, you can drop to 1 Hit Point instead. Once per Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "relentless-endurance" }],
    },
    {
      name: "Savage Attacks",
      description: "When you score a Critical Hit with a melee weapon attack, you can roll one of the weapon's damage dice one additional time and add it to the extra damage of the critical hit.",
      effects: [{ type: "FEATURE_SPECIAL", value: "savage-attacks" }],
    },
  ],
};

// ─── ELEMENTAL EVIL ──────────────────────────────────────────────────────────

const AARAKOCRA: SpeciesData = {
  slug: "aarakocra",
  name: "Aarakocra",
  description: "Sequestered in high mountains atop tall trees, aarakocra evoke both the wonder and the danger of climbing to dizzying heights. They are avian humanoids with feathered wings who soar through the sky with ease.",
  flavorText: "Aarakocra can live to be over 30 years old but rarely survive the dangers of the high peaks.",
  sizes: ["MEDIUM", "SMALL"],
  walkSpeed: 30,
  flySpeed: 30,
  features: [
    {
      name: "Flight",
      description: "You have a Fly Speed equal to your Speed. To use this Speed, you can't be wearing Medium or Heavy armor.",
      effects: [{ type: "FLY_SPEED", value: "30" }],
    },
    {
      name: "Talons",
      description: "You have Talons that you can use to make Unarmed Strikes. When you hit with them, the strike deals 1d6 + STR Slashing damage instead of normal Bludgeoning damage.",
      effects: [{ type: "FEATURE_SPECIAL", value: "talons-natural-weapon" }],
    },
    {
      name: "Wind Caller",
      description: "Starting at 3rd level, you can cast Gust of Wind once per Long Rest using this trait. Constitution is your spellcasting ability.",
      gainedAtLevel: 3,
      effects: [{ type: "SPELL_GRANT", value: "gust-of-wind", castingAbility: "CON", requiredLevel: 3 }],
    },
  ],
};

const AIR_GENASI: SpeciesData = {
  slug: "genasi-air",
  name: "Air Genasi",
  description: "Tracing their ancestry to djinn of the Elemental Plane of Air, air genasi walk with an easy grace. Their skin ranges from pale blue to stormy gray, and their hair often billows as if in a constant unseen breeze.",
  flavorText: "Air genasi speak quickly and flit from topic to topic like the winds they embody.",
  sizes: ["MEDIUM", "SMALL"],
  walkSpeed: 35,
  features: [
    {
      name: "Speed",
      description: "Your Speed is 35 feet.",
      effects: [{ type: "SPEED_BONUS", value: "5" }],
    },
    {
      name: "Unending Breath",
      description: "You can hold your breath indefinitely while you're not incapacitated.",
      effects: [{ type: "FEATURE_SPECIAL", value: "unending-breath" }],
    },
    {
      name: "Lightning Resistance",
      description: "You have Resistance to Lightning damage.",
      effects: [{ type: "RESISTANCE", value: "LIGHTNING" }],
    },
    {
      name: "Mingle with the Wind",
      description: "You know the Shocking Grasp cantrip. Starting at 3rd level, you can cast Feather Fall once per Long Rest. Starting at 5th level, you can also cast Levitate once per Long Rest. Constitution is your spellcasting ability for these spells.",
      effects: [
        { type: "SPELL_GRANT", value: "shocking-grasp", castingAbility: "CON" },
        { type: "SPELL_GRANT", value: "feather-fall", castingAbility: "CON", requiredLevel: 3 },
        { type: "SPELL_GRANT", value: "levitate", castingAbility: "CON", requiredLevel: 5 },
      ],
    },
  ],
};

const EARTH_GENASI: SpeciesData = {
  slug: "genasi-earth",
  name: "Earth Genasi",
  description: "Tracing their ancestry to dao of the Elemental Plane of Earth, earth genasi are as solid and enduring as stone. Their skin may be earthy brown, sandy yellow, or rocky gray; their hair is often dark.",
  flavorText: "Earth genasi are patient and methodical, preferring to think before acting.",
  sizes: ["MEDIUM", "SMALL"],
  features: [
    {
      name: "Earth Walk",
      description: "You can move across Difficult Terrain made of earth or stone without expending extra movement.",
      effects: [{ type: "FEATURE_SPECIAL", value: "earth-walk" }],
    },
    {
      name: "Merge with Stone",
      description: "You know the Blade Ward cantrip. Starting at 3rd level, you can cast Pass Without Trace once per Long Rest. Starting at 5th level, you can also cast Erupting Earth once per Long Rest. Constitution is your spellcasting ability for these spells.",
      effects: [
        { type: "SPELL_GRANT", value: "blade-ward", castingAbility: "CON" },
        { type: "SPELL_GRANT", value: "pass-without-trace", castingAbility: "CON", requiredLevel: 3 },
        { type: "SPELL_GRANT", value: "erupting-earth", castingAbility: "CON", requiredLevel: 5 },
      ],
    },
  ],
};

const FIRE_GENASI: SpeciesData = {
  slug: "genasi-fire",
  name: "Fire Genasi",
  description: "Tracing their ancestry to efreet of the Elemental Plane of Fire, fire genasi carry the heat of smoldering coals in their hearts. Their skin often carries reddish or orange tones, and their hair may flicker like flames.",
  flavorText: "Fire genasi are passionate and quick to anger, burning bright in all they do.",
  sizes: ["MEDIUM", "SMALL"],
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Fire Resistance",
      description: "You have Resistance to Fire damage.",
      effects: [{ type: "RESISTANCE", value: "FIRE" }],
    },
    {
      name: "Reach to the Blaze",
      description: "You know the Produce Flame cantrip. Starting at 3rd level, you can cast Burning Hands once per Long Rest. Starting at 5th level, you can also cast Flame Blade once per Long Rest. Constitution is your spellcasting ability for these spells.",
      effects: [
        { type: "SPELL_GRANT", value: "produce-flame", castingAbility: "CON" },
        { type: "SPELL_GRANT", value: "burning-hands", castingAbility: "CON", requiredLevel: 3 },
        { type: "SPELL_GRANT", value: "flame-blade", castingAbility: "CON", requiredLevel: 5 },
      ],
    },
  ],
};

const WATER_GENASI: SpeciesData = {
  slug: "genasi-water",
  name: "Water Genasi",
  description: "Tracing their ancestry to marids of the Elemental Plane of Water, water genasi have a fluid, adaptable quality to their personalities. Their skin often has blue or green undertones, and their hair may move as if submerged.",
  flavorText: "Water genasi are calm on the surface but powerful and unpredictable beneath.",
  sizes: ["MEDIUM", "SMALL"],
  darkvision: 60,
  swimSpeed: 30,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Amphibious",
      description: "You can breathe both air and water.",
      effects: [{ type: "FEATURE_SPECIAL", value: "amphibious" }],
    },
    {
      name: "Swim Speed",
      description: "You have a Swim Speed equal to your Speed.",
      effects: [{ type: "FEATURE_SPECIAL", value: "swim-speed-equal-to-speed" }],
    },
    {
      name: "Acid Resistance",
      description: "You have Resistance to Acid damage.",
      effects: [{ type: "RESISTANCE", value: "ACID" }],
    },
    {
      name: "Call to the Wave",
      description: "You know the Acid Splash cantrip. Starting at 3rd level, you can cast Create or Destroy Water once per Long Rest. Starting at 5th level, you can also cast Water Walk once per Long Rest. Constitution is your spellcasting ability for these spells.",
      effects: [
        { type: "SPELL_GRANT", value: "acid-splash", castingAbility: "CON" },
        { type: "SPELL_GRANT", value: "create-or-destroy-water", castingAbility: "CON", requiredLevel: 3 },
        { type: "SPELL_GRANT", value: "water-walk", castingAbility: "CON", requiredLevel: 5 },
      ],
    },
  ],
};

// ─── VOLO'S / MONSTERS OF THE MULTIVERSE ─────────────────────────────────────

const FIRBOLG: SpeciesData = {
  slug: "firbolg",
  name: "Firbolg",
  description: "Firbolg are a forest-dwelling, reclusive people, known to be among the most powerful of the fey-touched races. Distant cousins to giants, they tend toward peace and harmony with the natural world.",
  flavorText: "Firbolg prefer to remain hidden in their forests, emerging only when necessary to defend their homes or aid those in need.",
  features: [
    {
      name: "Firbolg Magic",
      description: "You can cast Detect Magic and Disguise Self each once per Long Rest using this trait. When you use Disguise Self, you can appear up to 3 feet shorter than normal. Intelligence is your spellcasting ability.",
      effects: [
        { type: "SPELL_GRANT", value: "detect-magic", castingAbility: "INT" },
        { type: "SPELL_GRANT", value: "disguise-self", castingAbility: "INT" },
      ],
    },
    {
      name: "Hidden Step",
      description: "As a Bonus Action, you can magically turn Invisible until the start of your next turn or until you attack, deal damage, or force someone to make a saving throw. Once you use this trait, you can't use it again until you finish a Short or Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "hidden-step" }],
    },
    {
      name: "Powerful Build",
      description: "You count as one size larger when determining your carrying capacity and the weight you can push, drag, or lift.",
      effects: [{ type: "FEATURE_SPECIAL", value: "powerful-build" }],
    },
    {
      name: "Speech of Beast and Leaf",
      description: "You have the ability to communicate in a limited manner with Beasts, Plants, and vegetation. They can understand the meaning of your words, though you have no special ability to understand them in return.",
      effects: [{ type: "FEATURE_SPECIAL", value: "speech-of-beast-and-leaf" }],
    },
  ],
};

const KENKU: SpeciesData = {
  slug: "kenku",
  name: "Kenku",
  description: "Kenku are a feathered people who lack the ability to speak in their own voices, instead communicating through mimicry of sounds and voices they have heard. Haunted by a long-forgotten curse, they wander the world as skilled thieves and tricksters.",
  flavorText: "Kenku live for about 60 years.",
  features: [
    {
      name: "Expert Forgery",
      description: "You can duplicate other creatures' handwriting and craftwork. You have Advantage on checks made to produce forgeries or duplicates of existing objects.",
      effects: [{ type: "ADVANTAGE_ON", value: "Checks made to produce forgeries or duplicates" }],
    },
    {
      name: "Kenku Recall",
      description: "Thanks to your supernaturally good memory, you have proficiency in two skills of your choice from Acrobatics, Deception, Insight, Investigation, Perception, Sleight of Hand, or Stealth.",
      isChoice: true,
      choiceCount: 2,
      effects: [{ type: "FEATURE_SPECIAL", value: "kenku-skill-choice" }],
    },
    {
      name: "Mimicry",
      description: "You can accurately mimic sounds you have heard, including voices. A creature that hears the sounds can tell they are imitations with a successful Insight check opposed by your Deception check.",
      effects: [{ type: "FEATURE_SPECIAL", value: "mimicry" }],
    },
  ],
};

const LIZARDFOLK: SpeciesData = {
  slug: "lizardfolk",
  name: "Lizardfolk",
  description: "Lizardfolk are cold-blooded beings who see the world through the lens of biology and survival. Their detached pragmatism and alien worldview can disturb other creatures, but lizardfolk are not inherently dangerous — they simply experience the world differently.",
  flavorText: "Lizardfolk can live to be over 60 years old, but most are killed by predators or in battle before reaching that age.",
  swimSpeed: 30,
  features: [
    {
      name: "Bite",
      description: "You have a fanged maw that you can use to make Unarmed Strikes. When you hit with it, the strike deals 1d6 + STR Piercing damage instead of normal Bludgeoning damage.",
      effects: [{ type: "FEATURE_SPECIAL", value: "bite-natural-weapon" }],
    },
    {
      name: "Cunning Artisan",
      description: "As part of a Short Rest, you can harvest bone and hide from a slain beast, construct, dragon, monstrosity, or plant and create one of the following items: a shield, a club, a javelin, or 1d4 darts or blowgun needles.",
      effects: [{ type: "FEATURE_SPECIAL", value: "cunning-artisan" }],
    },
    {
      name: "Hold Breath",
      description: "You can hold your breath for up to 15 minutes at a time.",
      effects: [{ type: "FEATURE_SPECIAL", value: "hold-breath-15-min" }],
    },
    {
      name: "Hunter's Lore",
      description: "You gain proficiency in two of the following skills: Animal Handling, Nature, Perception, Stealth, or Survival.",
      isChoice: true,
      choiceCount: 2,
      effects: [{ type: "FEATURE_SPECIAL", value: "hunters-lore-skill-choice" }],
    },
    {
      name: "Natural Armor",
      description: "You have tough, scaly skin. When you aren't wearing armor, your base AC is 13 + DEX modifier. You can use your natural armor to determine your AC if the armor you wear would leave you with a lower AC.",
      effects: [{ type: "FEATURE_SPECIAL", value: "natural-armor-13" }],
    },
    {
      name: "Hungry Jaws",
      description: "In battle, you can throw yourself into a feeding frenzy. As a Bonus Action, you can make a special attack with your Bite. If the attack hits, it deals its normal damage and you gain Temporary Hit Points equal to your CON modifier (minimum 1). Once per Short or Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "hungry-jaws" }],
    },
    {
      name: "Swim Speed",
      description: "You have a Swim Speed of 30 feet.",
      effects: [{ type: "FEATURE_SPECIAL", value: "swim-30" }],
    },
  ],
};

const TABAXI: SpeciesData = {
  slug: "tabaxi",
  name: "Tabaxi",
  description: "Hailing from a distant land of jungles and mountains, tabaxi are feline humanoids driven by curiosity and a fascination with all things novel. They collect stories, artifacts, and oddities, then move on once their curiosity is satisfied.",
  flavorText: "Tabaxi can live as long as humans, though their curiosity often leads them into dangerous situations.",
  darkvision: 60,
  climbSpeed: 20,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Feline Agility",
      description: "Your reflexes and agility allow you to move with a burst of speed. When you move on your turn in combat, you can double your Speed until the end of the turn. Once you use this trait, you can't use it again until you move 0 feet on one of your turns.",
      effects: [{ type: "FEATURE_SPECIAL", value: "feline-agility" }],
    },
    {
      name: "Cat's Claws",
      description: "You have Claws that you can use to make Unarmed Strikes. When you hit with them, the strike deals 1d6 + STR Slashing damage instead of normal Bludgeoning damage. You also have a Climb Speed equal to your Speed.",
      effects: [{ type: "FEATURE_SPECIAL", value: "cats-claws-natural-weapon" }],
    },
    {
      name: "Cat's Talent",
      description: "You have proficiency in the Perception and Stealth skills.",
      effects: [
        { type: "PROFICIENCY_SKILL", value: "PERCEPTION" },
        { type: "PROFICIENCY_SKILL", value: "STEALTH" },
      ],
    },
  ],
};

const TRITON: SpeciesData = {
  slug: "triton",
  name: "Triton",
  description: "Tritons guard the ocean depths, building small settlements beside deep trenches, sunken ruins, and other places far removed from the surface world. Long ago, the tritons entered the sea in response to the threat of evil elementals.",
  flavorText: "Tritons live to be about 200 years old.",
  darkvision: 60,
  swimSpeed: 30,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Amphibious",
      description: "You can breathe both air and water.",
      effects: [{ type: "FEATURE_SPECIAL", value: "amphibious" }],
    },
    {
      name: "Control Air and Water",
      description: "You can cast Fog Cloud with this trait. Starting at 3rd level, you can cast Gust of Wind once per Long Rest. Starting at 5th level, you can also cast Wall of Water once per Long Rest. Constitution is your spellcasting ability.",
      effects: [
        { type: "SPELL_GRANT", value: "fog-cloud", castingAbility: "CON" },
        { type: "SPELL_GRANT", value: "gust-of-wind", castingAbility: "CON", requiredLevel: 3 },
        { type: "SPELL_GRANT", value: "wall-of-water", castingAbility: "CON", requiredLevel: 5 },
      ],
    },
    {
      name: "Emissary of the Sea",
      description: "Aquatic beasts have an extraordinary affinity with your people. You can communicate simple ideas with Beasts that have a Swim Speed. They can understand your meaning, though you have no special ability to understand them.",
      effects: [{ type: "FEATURE_SPECIAL", value: "emissary-of-the-sea" }],
    },
    {
      name: "Guardians of the Depths",
      description: "Adapted to even the most extreme ocean depths, you have Resistance to Cold damage.",
      effects: [{ type: "RESISTANCE", value: "COLD" }],
    },
  ],
};

const YUAN_TI: SpeciesData = {
  slug: "yuan-ti",
  name: "Yuan-ti",
  description: "Yuan-ti are snake-human hybrids, the result of ancient rituals that transformed humans into something more sinister. They move through society as infiltrators, appearing mostly human but possessed of serpentine features and magic.",
  flavorText: "Yuan-ti are calculating and patient, biding their time until the perfect moment to strike.",
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Magic Resistance",
      description: "You have Advantage on saving throws against spells and other magical effects.",
      effects: [{ type: "ADVANTAGE_ON", value: "Saving throws against spells and magical effects" }],
    },
    {
      name: "Poison Immunity",
      description: "You are immune to Poison damage and the Poisoned condition.",
      effects: [
        { type: "IMMUNITY", value: "POISON" },
        { type: "FEATURE_SPECIAL", value: "poisoned-condition-immunity" },
      ],
    },
    {
      name: "Serpentine Spellcasting",
      description: "You know the Poison Spray cantrip. You can cast Animal Friendship an unlimited number of times targeting only snakes. Starting at 3rd level, you can also cast Suggestion once per Long Rest. Charisma is your spellcasting ability.",
      effects: [
        { type: "SPELL_GRANT", value: "poison-spray", castingAbility: "CHA" },
        { type: "SPELL_GRANT", value: "animal-friendship", castingAbility: "CHA" },
        { type: "SPELL_GRANT", value: "suggestion", castingAbility: "CHA", requiredLevel: 3 },
      ],
    },
  ],
};

const BUGBEAR: SpeciesData = {
  slug: "bugbear",
  name: "Bugbear",
  description: "Neither bug nor bear, bugbears are the hulking cousins of goblins and hobgoblins. They are long-limbed and hairy, possessing great strength and a natural talent for stealth and ambush.",
  flavorText: "Bugbears tend to be solitary hunters, emerging at night to stalk and ambush prey.",
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Fey Ancestry",
      description: "You have Advantage on saving throws you make to avoid or end the Charmed condition on yourself.",
      effects: [{ type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Charmed condition" }],
    },
    {
      name: "Long-Limbed",
      description: "When you make a melee attack on your turn, your reach for it is 5 feet greater than normal.",
      effects: [{ type: "FEATURE_SPECIAL", value: "long-limbed" }],
    },
    {
      name: "Powerful Build",
      description: "You count as one size larger when determining your carrying capacity and the weight you can push, drag, or lift.",
      effects: [{ type: "FEATURE_SPECIAL", value: "powerful-build" }],
    },
    {
      name: "Sneaky",
      description: "You have proficiency in the Stealth skill.",
      effects: [{ type: "PROFICIENCY_SKILL", value: "STEALTH" }],
    },
    {
      name: "Surprise Attack",
      description: "If you hit a creature with an attack roll, the creature takes an extra 2d6 damage if it hasn't taken a turn yet in the current combat. You can use this trait only once per combat.",
      effects: [{ type: "FEATURE_SPECIAL", value: "surprise-attack" }],
    },
  ],
};

const GOBLIN: SpeciesData = {
  slug: "goblin",
  name: "Goblin",
  description: "Goblins are small, black-hearted creatures who lair in despoiled dungeons and other dismal settings. Individually weak, goblins gather in large — sometimes overwhelming — numbers and use the strength of their groups to overwhelm opponents.",
  flavorText: "Goblins are short-lived, rarely surviving past 60 years of age.",
  sizes: ["SMALL"],
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Fey Ancestry",
      description: "You have Advantage on saving throws you make to avoid or end the Charmed condition on yourself.",
      effects: [{ type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Charmed condition" }],
    },
    {
      name: "Fury of the Small",
      description: "When you damage a creature with an attack or a spell and the creature's size is larger than yours, you can cause the attack or spell to deal extra damage to the creature. The extra damage equals your Proficiency Bonus. Once per Short or Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "fury-of-the-small" }],
    },
    {
      name: "Nimble Escape",
      description: "You can take the Disengage or Hide action as a Bonus Action on each of your turns.",
      effects: [{ type: "FEATURE_SPECIAL", value: "nimble-escape" }],
    },
  ],
};

const HOBGOBLIN: SpeciesData = {
  slug: "hobgoblin",
  name: "Hobgoblin",
  description: "Hobgoblins are fierce warriors who organize themselves into militaristic societies. Unlike their goblin cousins, hobgoblins are disciplined and strategic, driven by a rigid hierarchy and love of conquest.",
  flavorText: "Hobgoblins live about as long as humans.",
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Fey Ancestry",
      description: "You have Advantage on saving throws you make to avoid or end the Charmed condition on yourself.",
      effects: [{ type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Charmed condition" }],
    },
    {
      name: "Martial Training",
      description: "You are proficient with two martial weapons of your choice and with light armor.",
      isChoice: true,
      choiceCount: 2,
      effects: [
        { type: "PROFICIENCY_ARMOR", value: "Light" },
        { type: "FEATURE_SPECIAL", value: "martial-weapon-choice" },
      ],
    },
    {
      name: "Saving Face",
      description: "Hobgoblins are careful not to show weakness. If you miss with an attack roll or fail an ability check or saving throw, you can gain a bonus to the roll equal to the number of allies you can see within 30 feet (max +5). Once per Short or Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "saving-face" }],
    },
  ],
};

const KOBOLD: SpeciesData = {
  slug: "kobold",
  name: "Kobold",
  description: "Kobolds are small draconic creatures that dwell in underground burrows. They are highly social, communal, and industrious, working together in tight-knit groups. Their connection to dragons gives them a fierce pride despite their small stature.",
  flavorText: "Kobolds live up to 120 years, though few reach that age.",
  sizes: ["SMALL"],
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Draconic Cry",
      description: "As a Bonus Action, you let out a cry at your enemies to sap their confidence. Until the start of your next turn, you and your allies have Advantage on attack rolls against any of your enemies within 10 feet of you. Once per Short or Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "draconic-cry" }],
    },
    {
      name: "Kobold Legacy",
      description: "Kobolds' connection to dragons grants one of the following benefits of your choice: Craftiness (proficiency in one skill), Defiance (Advantage on saves vs. Frightened), or Draconic Sorcery (know one cantrip from the Sorcerer list).",
      isChoice: true,
      choiceCount: 1,
      effects: [{ type: "FEATURE_SPECIAL", value: "kobold-legacy-choice" }],
    },
  ],
};

// ─── MORDENKAINEN'S TOME OF FOES ─────────────────────────────────────────────

const GITH: SpeciesData = {
  slug: "gith",
  name: "Gith",
  description: "The gith are a people with a history marked by conflict — first as slaves of the illithids, then as warriors who overthrew their captors, and finally as a species divided between two divergent philosophies.",
  flavorText: "Gith are lean and tall, with angular features that reflect their long history of discipline and survival.",
  darkvision: 60,
  features: [
    {
      name: "Astral Knowledge",
      description: "You can mystically access a reservoir of experience. When you finish a Long Rest, you gain proficiency in one skill of your choice and with one weapon or tool of your choice, selected from the Gith skill and weapon options. You lose these proficiencies when you use this trait again.",
      effects: [{ type: "FEATURE_SPECIAL", value: "astral-knowledge" }],
    },
  ],
  subspecies: [
    {
      slug: "githyanki",
      name: "Githyanki",
      description: "Githyanki are disciplined warriors who dwell on the Astral Plane and wage eternal war against the mind flayers. They are proud, militant, and fierce.",
      extraDarkvision: 0,
      features: [
        {
          name: "Darkvision",
          description: "You have Darkvision with a range of 60 feet.",
          effects: [{ type: "DARKVISION", value: "60" }],
        },
        {
          name: "Githyanki Psionics",
          description: "You know the Mage Hand cantrip, and the hand is invisible. Starting at 3rd level, you can cast Misty Step once per Long Rest. Starting at 5th level, you can also cast Telekinesis once per Long Rest. Intelligence is your spellcasting ability.",
          effects: [
            { type: "SPELL_GRANT", value: "mage-hand", castingAbility: "INT" },
            { type: "SPELL_GRANT", value: "misty-step", castingAbility: "INT", requiredLevel: 3 },
            { type: "SPELL_GRANT", value: "telekinesis", castingAbility: "INT", requiredLevel: 5 },
          ],
        },
        {
          name: "Martial Prodigy",
          description: "You have proficiency with light and medium armor and with shortswords, longswords, and greatswords.",
          effects: [
            { type: "PROFICIENCY_ARMOR", value: "Light" },
            { type: "PROFICIENCY_ARMOR", value: "Medium" },
            { type: "PROFICIENCY_WEAPON", value: "Shortsword" },
            { type: "PROFICIENCY_WEAPON", value: "Longsword" },
            { type: "PROFICIENCY_WEAPON", value: "Greatsword" },
          ],
        },
      ],
    },
    {
      slug: "githzerai",
      name: "Githzerai",
      description: "Githzerai are monastic philosophers who dwell in the chaos of Limbo. Through mental discipline they impose order on chaos and hone their psionic powers.",
      extraDarkvision: 0,
      features: [
        {
          name: "Darkvision",
          description: "You have Darkvision with a range of 60 feet.",
          effects: [{ type: "DARKVISION", value: "60" }],
        },
        {
          name: "Githzerai Psionics",
          description: "You know the Mage Hand cantrip, and the hand is invisible. Starting at 3rd level, you can cast Shield once per Long Rest. Starting at 5th level, you can also cast Detect Thoughts once per Long Rest. Wisdom is your spellcasting ability.",
          effects: [
            { type: "SPELL_GRANT", value: "mage-hand", castingAbility: "WIS" },
            { type: "SPELL_GRANT", value: "shield", castingAbility: "WIS", requiredLevel: 3 },
            { type: "SPELL_GRANT", value: "detect-thoughts", castingAbility: "WIS", requiredLevel: 5 },
          ],
        },
        {
          name: "Mental Discipline",
          description: "Your innate psychic defenses grant you Advantage on saving throws you make to avoid or end the Charmed and Frightened conditions.",
          effects: [
            { type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Charmed condition" },
            { type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Frightened condition" },
          ],
        },
        {
          name: "Psychic Resilience",
          description: "You have Resistance to Psychic damage.",
          effects: [{ type: "RESISTANCE", value: "PSYCHIC" }],
        },
      ],
    },
  ],
};

const ELADRIN: SpeciesData = {
  slug: "eladrin",
  name: "Eladrin",
  description: "Eladrin are elves of the Feywild, a realm of beauty, unpredictable emotion, and boundless magic. An eladrin's mood can shift with the seasons, and their appearance subtly changes to reflect their emotional state.",
  flavorText: "Eladrin can live to be over 750 years old and are known for their emotional volatility and fey temperament.",
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Fey Ancestry",
      description: "You have Advantage on saving throws you make to avoid or end the Charmed condition. Magic can't put you to sleep.",
      effects: [
        { type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Charmed condition" },
        { type: "FEATURE_SPECIAL", value: "magic-sleep-immunity" },
      ],
    },
    {
      name: "Trance",
      description: "You don't need to sleep. You can finish a Long Rest in 4 hours if you spend those hours in a trancelike meditation.",
      effects: [{ type: "FEATURE_SPECIAL", value: "trance" }],
    },
    {
      name: "Fey Step",
      description: "As a Bonus Action, you can magically teleport up to 30 feet to an unoccupied space you can see. You can use this trait a number of times equal to your Proficiency Bonus, regaining all uses when you finish a Long Rest. When you reach 3rd level, your Fey Step gains an additional effect based on your season.",
      effects: [{ type: "FEATURE_SPECIAL", value: "fey-step" }],
    },
  ],
  subspecies: [
    {
      slug: "eladrin-spring",
      name: "Spring Eladrin",
      description: "Spring eladrin are suffused with the hope and joy of spring, and their Fey Step can charm a nearby creature.",
      features: [
        {
          name: "Spring's Fey Step",
          description: "When you use your Fey Step, one creature of your choice that you can see within 5 feet of you before you teleport must succeed on a Wisdom saving throw (DC = 8 + PB + CHA) or be Charmed by you until the end of your next turn.",
          gainedAtLevel: 3,
          effects: [{ type: "FEATURE_SPECIAL", value: "fey-step-spring", requiredLevel: 3 }],
        },
        {
          name: "Comeliness",
          description: "You can cast Calm Emotions once per Long Rest. Charisma is your spellcasting ability.",
          effects: [{ type: "SPELL_GRANT", value: "calm-emotions", castingAbility: "CHA" }],
        },
      ],
    },
    {
      slug: "eladrin-summer",
      name: "Summer Eladrin",
      description: "Summer eladrin burn with the passion and fury of midsummer, and their Fey Step scorches nearby enemies.",
      features: [
        {
          name: "Summer's Fey Step",
          description: "Immediately after you use your Fey Step, each creature of your choice that you can see within 5 feet of where you teleported from takes Fire damage equal to your Charisma modifier (minimum 1).",
          gainedAtLevel: 3,
          effects: [{ type: "FEATURE_SPECIAL", value: "fey-step-summer", requiredLevel: 3 }],
        },
        {
          name: "Fire Resistance",
          description: "You have Resistance to Fire damage.",
          effects: [{ type: "RESISTANCE", value: "FIRE" }],
        },
      ],
    },
    {
      slug: "eladrin-autumn",
      name: "Autumn Eladrin",
      description: "Autumn eladrin are contemplative and serene, like the melancholy beauty of fall. Their Fey Step can cause nearby creatures to become frightened.",
      features: [
        {
          name: "Autumn's Fey Step",
          description: "Immediately after you use your Fey Step, up to two creatures of your choice that you can see within 10 feet of where you teleported to must succeed on a Wisdom saving throw (DC = 8 + PB + CHA) or be Frightened of you until the end of your next turn.",
          gainedAtLevel: 3,
          effects: [{ type: "FEATURE_SPECIAL", value: "fey-step-autumn", requiredLevel: 3 }],
        },
        {
          name: "Beguiling",
          description: "You can cast Sleep once per Long Rest. Charisma is your spellcasting ability.",
          effects: [{ type: "SPELL_GRANT", value: "sleep", castingAbility: "CHA" }],
        },
      ],
    },
    {
      slug: "eladrin-winter",
      name: "Winter Eladrin",
      description: "Winter eladrin are bitter and cold as the darkest days of winter. Their Fey Step can incapacitate nearby creatures.",
      features: [
        {
          name: "Winter's Fey Step",
          description: "When you use your Fey Step, one creature of your choice that you can see within 5 feet of you before you teleport must succeed on a Wisdom saving throw (DC = 8 + PB + CHA) or be Incapacitated until the end of your next turn.",
          gainedAtLevel: 3,
          effects: [{ type: "FEATURE_SPECIAL", value: "fey-step-winter", requiredLevel: 3 }],
        },
        {
          name: "Cold Resistance",
          description: "You have Resistance to Cold damage.",
          effects: [{ type: "RESISTANCE", value: "COLD" }],
        },
      ],
    },
  ],
};

const SEA_ELF: SpeciesData = {
  slug: "sea-elf",
  name: "Sea Elf",
  description: "Sea elves fell in love with the wild beauty of the ocean in the ancient days of the multiverse. While other elves traveled to the Feywild or carved out kingdoms in the forests and mountains, sea elves navigated the seas and came to live in the ocean's depths.",
  flavorText: "Sea elves have adapted to life underwater over millennia, developing webbed fingers and gills.",
  darkvision: 60,
  swimSpeed: 30,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Fey Ancestry",
      description: "You have Advantage on saving throws you make to avoid or end the Charmed condition. Magic can't put you to sleep.",
      effects: [
        { type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Charmed condition" },
        { type: "FEATURE_SPECIAL", value: "magic-sleep-immunity" },
      ],
    },
    {
      name: "Child of the Sea",
      description: "You have a Swim Speed of 30 feet and can breathe both air and water.",
      effects: [{ type: "FEATURE_SPECIAL", value: "amphibious" }],
    },
    {
      name: "Friend of the Sea",
      description: "Using gestures and sounds, you can communicate simple ideas to any Beast that has a Swim Speed.",
      effects: [{ type: "FEATURE_SPECIAL", value: "friend-of-the-sea" }],
    },
    {
      name: "Trance",
      description: "You don't need to sleep. You can finish a Long Rest in 4 hours if you spend those hours in a trancelike meditation.",
      effects: [{ type: "FEATURE_SPECIAL", value: "trance" }],
    },
  ],
};

const SHADAR_KAI: SpeciesData = {
  slug: "shadar-kai",
  name: "Shadar-kai",
  description: "Shadar-kai are elves native to the Shadowfell. Over the centuries, the shadow realm has transformed them, giving them ashen skin, white or silver hair, and the ability to pass between the Material Plane and the Shadowfell.",
  flavorText: "Shadar-kai serve the Raven Queen, the mysterious goddess of death, in exchange for protection from the worst of the Shadowfell's effects.",
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Fey Ancestry",
      description: "You have Advantage on saving throws you make to avoid or end the Charmed condition. Magic can't put you to sleep.",
      effects: [
        { type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Charmed condition" },
        { type: "FEATURE_SPECIAL", value: "magic-sleep-immunity" },
      ],
    },
    {
      name: "Necrotic Resistance",
      description: "You have Resistance to Necrotic damage.",
      effects: [{ type: "RESISTANCE", value: "NECROTIC" }],
    },
    {
      name: "Blessing of the Raven Queen",
      description: "As a Bonus Action, you can magically teleport up to 30 feet to an unoccupied space you can see. Until the end of your next turn, you appear ghostly and gain Resistance to all damage. Once per Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "blessing-of-the-raven-queen" }],
    },
    {
      name: "Trance",
      description: "You don't need to sleep. You can finish a Long Rest in 4 hours if you spend those hours in a trancelike meditation.",
      effects: [{ type: "FEATURE_SPECIAL", value: "trance" }],
    },
  ],
};

const DUERGAR: SpeciesData = {
  slug: "duergar",
  name: "Duergar",
  description: "Duergar are dwarves of the Underdark, also called gray dwarves. Long ago, a group of dwarves was enslaved by mind flayers, and those dwarves — cut off from the mortal world — eventually developed psionic abilities and a deep suspicion of all other creatures.",
  flavorText: "Duergar are stoic, suspicious, and industrious, bearing a deep hatred for illithids and a wariness toward surface dwellers.",
  darkvision: 120,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 120 feet.",
      effects: [{ type: "DARKVISION", value: "120" }],
    },
    {
      name: "Dwarven Resilience",
      description: "You have Resistance to Poison damage and Advantage on saving throws to avoid or end the Poisoned condition.",
      effects: [
        { type: "RESISTANCE", value: "POISON" },
        { type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Poisoned condition" },
      ],
    },
    {
      name: "Duergar Magic",
      description: "Starting at 3rd level, you can cast Enlarge/Reduce on yourself once per Long Rest (Enlarge only). Starting at 5th level, you can also cast Invisibility on yourself once per Long Rest. Intelligence is your spellcasting ability.",
      effects: [
        { type: "SPELL_GRANT", value: "enlarge-reduce", castingAbility: "INT", requiredLevel: 3 },
        { type: "SPELL_GRANT", value: "invisibility", castingAbility: "INT", requiredLevel: 5 },
      ],
    },
    {
      name: "Psionic Fortitude",
      description: "You have Advantage on saving throws you make to avoid or end the Charmed or Stunned condition.",
      effects: [
        { type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Charmed condition" },
        { type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Stunned condition" },
      ],
    },
  ],
};

const DEEP_GNOME: SpeciesData = {
  slug: "deep-gnome",
  name: "Deep Gnome (Svirfneblin)",
  description: "Deep gnomes, also known as svirfneblin, are the Underdark kin of surface gnomes. They are somber, distrustful, and survivalistic, having spent generations adapting to the dangers of the deep places of the world.",
  flavorText: "Deep gnomes can live to be 500 years old. Unlike their surface cousins, they are reserved and rarely smile.",
  sizes: ["SMALL"],
  darkvision: 120,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 120 feet.",
      effects: [{ type: "DARKVISION", value: "120" }],
    },
    {
      name: "Gift of the Svirfneblin",
      description: "Starting at 3rd level, you can cast Disguise Self once per Long Rest. Starting at 5th level, you can also cast Nondetection once per Long Rest, without requiring a material component. Intelligence is your spellcasting ability.",
      effects: [
        { type: "SPELL_GRANT", value: "disguise-self", castingAbility: "INT", requiredLevel: 3 },
        { type: "SPELL_GRANT", value: "nondetection", castingAbility: "INT", requiredLevel: 5 },
      ],
    },
    {
      name: "Gnomish Magic Resistance",
      description: "You have Advantage on Intelligence, Wisdom, and Charisma saving throws against spells.",
      effects: [
        { type: "ADVANTAGE_ON", value: "Intelligence saving throws against spells" },
        { type: "ADVANTAGE_ON", value: "Wisdom saving throws against spells" },
        { type: "ADVANTAGE_ON", value: "Charisma saving throws against spells" },
      ],
    },
    {
      name: "Stone Camouflage",
      description: "You have Advantage on Dexterity (Stealth) checks to hide in rocky terrain.",
      effects: [{ type: "ADVANTAGE_ON", value: "Stealth checks to hide in rocky terrain" }],
    },
  ],
};

// ─── EBERRON ─────────────────────────────────────────────────────────────────

const CHANGELING: SpeciesData = {
  slug: "changeling",
  name: "Changeling",
  description: "Changelings are subtle shapeshifters capable of changing their appearance at will. In humanoid form, they share the world with other peoples, hiding in plain sight. Many changelings use this ability to make their way as grifters, spies, or assassins.",
  flavorText: "Changelings have no true form. Some consider their ever-changing face a blessing; others, a curse.",
  sizes: ["MEDIUM", "SMALL"],
  features: [
    {
      name: "Changeling Instincts",
      description: "You gain proficiency in two of the following skills of your choice: Deception, Insight, Intimidation, or Persuasion.",
      isChoice: true,
      choiceCount: 2,
      effects: [{ type: "FEATURE_SPECIAL", value: "changeling-skill-choice" }],
    },
    {
      name: "Shapechanger",
      description: "As a Magic action, you change your appearance and your voice. You determine the specifics of the changes, including your coloration, hair length, and sex. You can also adjust your height and weight, but not so much that your size changes. You can make yourself appear as a member of another humanoid species, though none of your game statistics change. You can't duplicate the appearance of a creature you've never seen. You revert to your true appearance when you die.",
      effects: [{ type: "FEATURE_SPECIAL", value: "shapechanger" }],
    },
  ],
};

const KALASHTAR: SpeciesData = {
  slug: "kalashtar",
  name: "Kalashtar",
  description: "The kalashtar are a compound people created from the union of humanity and renegade spirits from the plane of dreams — the quori. They are often perceived as wise and serene, possessing an inner duality that gives them mental fortitude.",
  flavorText: "Kalashtar speak Common and Quori, and each carries a fragment of a quori spirit within them.",
  features: [
    {
      name: "Dual Mind",
      description: "You have Advantage on all Wisdom saving throws.",
      effects: [{ type: "ADVANTAGE_ON", value: "Wisdom saving throws" }],
    },
    {
      name: "Mental Discipline",
      description: "You have Resistance to Psychic damage.",
      effects: [{ type: "RESISTANCE", value: "PSYCHIC" }],
    },
    {
      name: "Mind Link",
      description: "You can speak telepathically to any creature within 60 feet of you that you can see. The creature understands you only if you share a language. You can communicate this way with one creature at a time.",
      effects: [{ type: "FEATURE_SPECIAL", value: "mind-link-telepathy" }],
    },
    {
      name: "Psychic Glamour",
      description: "Choose one of the following skills: Insight, Intimidation, Performance, or Persuasion. You have proficiency in the chosen skill.",
      isChoice: true,
      choiceCount: 1,
      effects: [{ type: "FEATURE_SPECIAL", value: "psychic-glamour-skill-choice" }],
    },
    {
      name: "Severed from Dreams",
      description: "Kalashtar sleep, but they don't connect to the plane of dreams as other creatures do. Instead, their minds draw from the memories of their otherworldly spirit. You are immune to any spell or effect that requires you to dream, including the Dream spell, though you are affected by spells and effects that put creatures to sleep.",
      effects: [{ type: "FEATURE_SPECIAL", value: "severed-from-dreams" }],
    },
  ],
};

const SHIFTER: SpeciesData = {
  slug: "shifter",
  name: "Shifter",
  description: "Shifters are sometimes called the weretouched, as many believe they are the descendants of humans and lycanthropes. They can briefly enhance themselves with the power of the beast within, gaining animalistic features for a short time.",
  flavorText: "Shifters have a feral, bestial quality to them even in their unshifted form.",
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Shifting",
      description: "As a Bonus Action, you can assume a more bestial appearance. This transformation lasts for 1 minute, until you die, or until you revert to your normal appearance as a Bonus Action. When you shift, you gain Temporary Hit Points equal to 2 × your Proficiency Bonus. You can shift a number of times equal to your Proficiency Bonus per Long Rest. Your subtype determines additional benefits while shifted.",
      effects: [{ type: "FEATURE_SPECIAL", value: "shifting" }],
    },
  ],
  subspecies: [
    {
      slug: "shifter-beasthide",
      name: "Beasthide",
      description: "Beasthide shifters typically manifest traits reminiscent of a boar or bear — creatures associated with toughness and endurance.",
      features: [
        {
          name: "Beasthide Shifting",
          description: "While shifted, you gain +1 to your AC due to your thick hide.",
          effects: [{ type: "FEATURE_SPECIAL", value: "beasthide-shift-ac" }],
        },
        {
          name: "Natural Athlete",
          description: "You have proficiency in the Athletics skill.",
          effects: [{ type: "PROFICIENCY_SKILL", value: "ATHLETICS" }],
        },
      ],
    },
    {
      slug: "shifter-longtooth",
      name: "Longtooth",
      description: "Longtooth shifters have prominent teeth reminiscent of a wolf or other predator, and their shifting enhances these fangs.",
      features: [
        {
          name: "Longtooth Shifting",
          description: "While shifted, you have elongated fangs. As a Bonus Action, you can make an Unarmed Strike with them (1d6 + STR Piercing). If you hit a creature with them, you can move it up to 5 feet to an unoccupied space.",
          effects: [{ type: "FEATURE_SPECIAL", value: "longtooth-fangs" }],
        },
        {
          name: "Fierce",
          description: "You have proficiency in the Intimidation skill.",
          effects: [{ type: "PROFICIENCY_SKILL", value: "INTIMIDATION" }],
        },
      ],
    },
    {
      slug: "shifter-swiftstride",
      name: "Swiftstride",
      description: "Swiftstride shifters are graceful and quick, manifesting traits reminiscent of a cat or deer.",
      features: [
        {
          name: "Swiftstride Shifting",
          description: "While shifted, your Speed increases by 10 feet. Additionally, you can move up to 10 feet as a Reaction when a creature ends its turn adjacent to you.",
          effects: [
            { type: "FEATURE_SPECIAL", value: "swiftstride-shift" },
            { type: "SPEED_BONUS", value: "10", notes: "Only while shifted" },
          ],
        },
        {
          name: "Graceful",
          description: "You have proficiency in the Acrobatics skill.",
          effects: [{ type: "PROFICIENCY_SKILL", value: "ACROBATICS" }],
        },
      ],
    },
    {
      slug: "shifter-wildhunt",
      name: "Wildhunt",
      description: "Wildhunt shifters have a keen sense of smell and tracking ability, manifesting traits reminiscent of a wolf or other hunting animal.",
      features: [
        {
          name: "Wildhunt Shifting",
          description: "While shifted, you have Advantage on Wisdom checks, and no creature within 30 feet of you can make an attack roll with Advantage against you unless you are incapacitated.",
          effects: [
            { type: "ADVANTAGE_ON", value: "Wisdom checks while shifted" },
            { type: "FEATURE_SPECIAL", value: "wildhunt-shift" },
          ],
        },
        {
          name: "Mark the Scent",
          description: "As a Bonus Action, you can mark one creature you can see within 10 feet. Until the end of your next long rest, your Proficiency Bonus is doubled for Perception and Survival checks to find the marked creature, and you always know the location of the marked creature if it is within 60 feet.",
          effects: [{ type: "FEATURE_SPECIAL", value: "mark-the-scent" }],
        },
      ],
    },
  ],
};

const WARFORGED: SpeciesData = {
  slug: "warforged",
  name: "Warforged",
  description: "Warforged are made from wood and metal, built as weapons of war and granted the ability to think, feel, and grow. With the end of the war they once served, warforged now search for purpose and peace in a world they were not made for.",
  flavorText: "Warforged are living constructs — they don't age, don't eat or drink, and don't sleep in the traditional sense.",
  sizes: ["MEDIUM", "SMALL"],
  features: [
    {
      name: "Constructed Resilience",
      description: "You have Advantage on saving throws against being Poisoned and Resistance to Poison damage. You are immune to disease. You don't need to eat, drink, or breathe. You don't need to sleep, and magic can't put you to sleep.",
      effects: [
        { type: "RESISTANCE", value: "POISON" },
        { type: "ADVANTAGE_ON", value: "Saving throws against being Poisoned" },
        { type: "FEATURE_SPECIAL", value: "constructed-resilience" },
      ],
    },
    {
      name: "Sentry's Rest",
      description: "When you take a Long Rest, you must spend at least 6 hours in an inactive, motionless state rather than sleeping. In this state, you appear inert, but it doesn't render you unconscious, and you can see and hear as normal.",
      effects: [{ type: "FEATURE_SPECIAL", value: "sentrys-rest" }],
    },
    {
      name: "Integrated Protection",
      description: "Your body has built-in defensive layers, which can be enhanced with armor: Natural Armor (AC = 13 + DEX, proficiency required), Armorsmith's (AC = 13 + PB, integrated armor), or Plating (AC = 16, integrated plate). You gain proficiency with light, medium, and heavy armor.",
      effects: [
        { type: "PROFICIENCY_ARMOR", value: "Light" },
        { type: "PROFICIENCY_ARMOR", value: "Medium" },
        { type: "PROFICIENCY_ARMOR", value: "Heavy" },
        { type: "FEATURE_SPECIAL", value: "integrated-protection" },
      ],
    },
    {
      name: "Specialized Design",
      description: "You gain one skill proficiency and one tool proficiency of your choice.",
      isChoice: true,
      choiceCount: 1,
      effects: [{ type: "FEATURE_SPECIAL", value: "specialized-design-choice" }],
    },
  ],
};

// ─── RAVNICA / THEROS ─────────────────────────────────────────────────────────

const CENTAUR: SpeciesData = {
  slug: "centaur",
  name: "Centaur",
  description: "Centaurs are proud nomads of the plains who view themselves as a force of nature rather than a civilized people. They have the upper body of a humanoid and the lower body of a horse.",
  flavorText: "Centaurs live for about 60 years. They are known for their ferocious combat style and disdain for weakness.",
  creatureTypes: ["FEY"],
  sizes: ["MEDIUM"],
  walkSpeed: 40,
  features: [
    {
      name: "Charge",
      description: "If you move at least 30 feet straight toward a target and then hit it with a melee weapon attack on the same turn, you can immediately follow that attack with a Bonus Action to make one attack with your Hooves against the same target.",
      effects: [{ type: "FEATURE_SPECIAL", value: "centaur-charge" }],
    },
    {
      name: "Equine Build",
      description: "You count as one size larger when determining your carrying capacity and the weight you can push or drag. Also, any climb that requires hands and feet is especially difficult for you because of your equine lower body.",
      effects: [{ type: "FEATURE_SPECIAL", value: "equine-build" }],
    },
    {
      name: "Hooves",
      description: "You have Hooves that you can use to make Unarmed Strikes. When you hit with them, the strike deals 1d6 + STR Bludgeoning damage instead of normal Bludgeoning damage.",
      effects: [{ type: "FEATURE_SPECIAL", value: "hooves-natural-weapon" }],
    },
    {
      name: "Natural Affinity",
      description: "Your fey connection to nature gives you proficiency in one of the following skills of your choice: Animal Handling, Medicine, Nature, or Survival.",
      isChoice: true,
      choiceCount: 1,
      effects: [{ type: "FEATURE_SPECIAL", value: "natural-affinity-skill-choice" }],
    },
  ],
};

const LEONIN: SpeciesData = {
  slug: "leonin",
  name: "Leonin",
  description: "The leonin guard the shining lands of Oreskos, a golden plain where a fierce lion-headed people hold sway. Most leonin have never left their homeland, but some choose to take their formidable talents into the wider world.",
  flavorText: "Leonin live for about 80 years. Their pride is fierce, and they rarely forget a slight or a debt.",
  darkvision: 60,
  walkSpeed: 35,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Claws",
      description: "You have Claws that you can use to make Unarmed Strikes. When you hit with them, the strike deals 1d4 + STR Slashing damage instead of normal Bludgeoning damage.",
      effects: [{ type: "FEATURE_SPECIAL", value: "claws-natural-weapon" }],
    },
    {
      name: "Hunter's Instincts",
      description: "You have proficiency in one of the following skills of your choice: Athletics, Intimidation, Perception, or Survival.",
      isChoice: true,
      choiceCount: 1,
      effects: [{ type: "FEATURE_SPECIAL", value: "hunters-instincts-skill-choice" }],
    },
    {
      name: "Daunting Roar",
      description: "As a Bonus Action, you let out a terrifying roar. Each creature of your choice within 10 feet must succeed on a Wisdom saving throw (DC = 8 + PB + CON) or be Frightened of you until the end of your next turn. Once per Short or Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "daunting-roar" }],
    },
  ],
};

const MINOTAUR: SpeciesData = {
  slug: "minotaur",
  name: "Minotaur",
  description: "Minotaurs are powerfully built humanoids with the heads of bulls. On the planes, they are known as a proud and fierce people who value strength and cunning. The first minotaurs were created by a demon lord, but later generations have forged their own path.",
  flavorText: "Minotaurs can live to be about 150 years old. They rarely forget a wrong done to them or those they care about.",
  features: [
    {
      name: "Horns",
      description: "You have Horns that you can use to make Unarmed Strikes. When you hit with them, the strike deals 1d6 + STR Piercing damage instead of normal Bludgeoning damage.",
      effects: [{ type: "FEATURE_SPECIAL", value: "horns-natural-weapon" }],
    },
    {
      name: "Goring Rush",
      description: "Immediately after you use the Dash action on your turn and move at least 20 feet, you can make one melee attack with your Horns as a Bonus Action.",
      effects: [{ type: "FEATURE_SPECIAL", value: "goring-rush" }],
    },
    {
      name: "Hammering Horns",
      description: "Immediately after you hit a creature with a melee attack as part of the Attack action, you can try to shove that creature with your horns using a Bonus Action. The target must be no more than one size larger than you and within 5 feet.",
      effects: [{ type: "FEATURE_SPECIAL", value: "hammering-horns" }],
    },
    {
      name: "Labyrinthine Recall",
      description: "You can perfectly recall any path you have traveled.",
      effects: [{ type: "FEATURE_SPECIAL", value: "labyrinthine-recall" }],
    },
    {
      name: "Imposing Presence",
      description: "You have proficiency in one of the following skills of your choice: Intimidation or Persuasion.",
      isChoice: true,
      choiceCount: 1,
      effects: [{ type: "FEATURE_SPECIAL", value: "imposing-presence-skill-choice" }],
    },
  ],
};

const SATYR: SpeciesData = {
  slug: "satyr",
  name: "Satyr",
  description: "Satyrs are a fey people who revel in music, dance, and the pleasures of the wild. They are renowned for their insatiable appetites for revelry and pleasure. Their connection to the fey makes them surprisingly resistant to magic.",
  flavorText: "Satyrs are closely connected to the Feywild and its unpredictable emotions.",
  creatureTypes: ["FEY"],
  walkSpeed: 35,
  features: [
    {
      name: "Ram",
      description: "You have a Ram that you can use to make Unarmed Strikes. When you hit with it, the strike deals 1d4 + STR Bludgeoning damage instead of normal Bludgeoning damage.",
      effects: [{ type: "FEATURE_SPECIAL", value: "ram-natural-weapon" }],
    },
    {
      name: "Magic Resistance",
      description: "You have Advantage on saving throws against spells and other magical effects.",
      effects: [{ type: "ADVANTAGE_ON", value: "Saving throws against spells and magical effects" }],
    },
    {
      name: "Mirthful Leaps",
      description: "Whenever you make a long or high jump, you can roll a d8 and add the number rolled to the number of feet you cover, even when making a standing jump. This extra distance costs movement as normal.",
      effects: [{ type: "FEATURE_SPECIAL", value: "mirthful-leaps" }],
    },
    {
      name: "Reveler",
      description: "You have proficiency in the Performance and Persuasion skills, and you have proficiency with one musical instrument of your choice.",
      isChoice: true,
      choiceCount: 1,
      effects: [
        { type: "PROFICIENCY_SKILL", value: "PERFORMANCE" },
        { type: "PROFICIENCY_SKILL", value: "PERSUASION" },
        { type: "FEATURE_SPECIAL", value: "reveler-instrument-choice" },
      ],
    },
  ],
};

const LOXODON: SpeciesData = {
  slug: "loxodon",
  name: "Loxodon",
  description: "Loxodons are elephant-headed humanoids who originated in the city-world of Ravnica. They are known for their patience, serenity, and powerful physical presence. Loxodons are communal and spiritual beings, finding strength in bonds of fellowship.",
  flavorText: "Loxodons can live for up to 450 years. Their memories are long and their grudges longer.",
  features: [
    {
      name: "Powerful Build",
      description: "You count as one size larger when determining your carrying capacity and the weight you can push, drag, or lift.",
      effects: [{ type: "FEATURE_SPECIAL", value: "powerful-build" }],
    },
    {
      name: "Loxodon Serenity",
      description: "You have Advantage on saving throws against being Charmed or Frightened.",
      effects: [
        { type: "ADVANTAGE_ON", value: "Saving throws against being Charmed" },
        { type: "ADVANTAGE_ON", value: "Saving throws against being Frightened" },
      ],
    },
    {
      name: "Natural Armor",
      description: "You have thick, leathery skin. When you aren't wearing armor, your base AC is 12 + CON modifier. You can use your natural armor to determine your AC if the armor you wear would leave you with a lower AC.",
      effects: [{ type: "FEATURE_SPECIAL", value: "natural-armor-12-con" }],
    },
    {
      name: "Trunk",
      description: "You can grasp things with your trunk, and you can use it as a snorkel. It has a reach of 5 feet. The trunk can't wield weapons or shields or do anything that requires manual precision, such as using tools or magic items or performing the somatic components of a spell.",
      effects: [{ type: "FEATURE_SPECIAL", value: "trunk" }],
    },
    {
      name: "Keen Smell",
      description: "You have Advantage on Perception, History, and Medicine checks that involve smell.",
      effects: [{ type: "ADVANTAGE_ON", value: "Perception, History, and Medicine checks involving smell" }],
    },
  ],
};

const SIMIC_HYBRID: SpeciesData = {
  slug: "simic-hybrid",
  name: "Simic Hybrid",
  description: "The Simic Combine of Ravnica uses magic to merge humanoid and aquatic life forms into new hybrids — soldiers, laborers, or individuals for all purposes. Most Simic hybrids are created in labs, but some are born naturally.",
  flavorText: "Simic hybrids are typically accepted in Ravnica's society, viewed as the Simic guild's living artwork.",
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Animal Enhancement",
      description: "Your body has been altered to incorporate the characteristics of an aquatic or amphibious animal. At 1st level, choose two of the following adaptations: Manta Glide, Nimble Climber, Underwater Adaptation, Grappling Appendages, Carapace, or Acid Spit. At 5th level you can choose one more.",
      isChoice: true,
      choiceCount: 2,
      effects: [{ type: "FEATURE_SPECIAL", value: "animal-enhancement-choice" }],
    },
  ],
};

const VEDALKEN: SpeciesData = {
  slug: "vedalken",
  name: "Vedalken",
  description: "Vedalken are the intellectual elite of Ravnica, a race of blue-skinned humanoids who pursue perfection through learning and logic. They believe in mastering themselves and their environment through reason, and tend to be analytical to the point of seeming cold to others.",
  flavorText: "Vedalken can live to be 500 years old. They value progress and knowledge above almost everything else.",
  features: [
    {
      name: "Vedalken Dispassion",
      description: "You have Advantage on all Intelligence, Wisdom, and Charisma saving throws.",
      effects: [
        { type: "ADVANTAGE_ON", value: "Intelligence saving throws" },
        { type: "ADVANTAGE_ON", value: "Wisdom saving throws" },
        { type: "ADVANTAGE_ON", value: "Charisma saving throws" },
      ],
    },
    {
      name: "Tireless Precision",
      description: "You are proficient in one of the following skills of your choice: Arcana, History, Investigation, Medicine, Performance, or Sleight of Hand. Also, you are proficient with one tool of your choice. Whenever you make an ability check with the chosen skill or tool, roll a d4 and add the number to the check.",
      isChoice: true,
      choiceCount: 1,
      effects: [{ type: "FEATURE_SPECIAL", value: "tireless-precision-choice" }],
    },
    {
      name: "Partially Amphibious",
      description: "By absorbing oxygen through your skin, you can breathe underwater for up to 1 hour. Once you've reached that limit, you can't use this trait again until you finish a Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "partially-amphibious" }],
    },
  ],
};

// ─── VAN RICHTEN'S GUIDE TO RAVENLOFT ────────────────────────────────────────

const DHAMPIR: SpeciesData = {
  slug: "dhampir",
  name: "Dhampir",
  description: "Dhampirs are mortal beings with a supernatural connection to vampires — either born of a vampire's curse or created through dark rituals. They bear some vampiric traits while remaining firmly alive, straddling the line between the living and undead.",
  flavorText: "Dhampirs are rare in most of the world, often viewed with suspicion or fascination.",
  sizes: ["MEDIUM", "SMALL"],
  darkvision: 60,
  walkSpeed: 35,
  climbSpeed: 35,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Deathless Nature",
      description: "You don't need to breathe. You have Advantage on saving throws against disease and being Poisoned, and you have Resistance to Poison damage.",
      effects: [
        { type: "RESISTANCE", value: "POISON" },
        { type: "ADVANTAGE_ON", value: "Saving throws against disease and being Poisoned" },
        { type: "FEATURE_SPECIAL", value: "no-need-to-breathe" },
      ],
    },
    {
      name: "Spider Climb",
      description: "You have a Climb Speed equal to your Speed. In addition, at 3rd level, you can move up, down, and across vertical surfaces and upside down along ceilings, while leaving your hands free.",
      effects: [{ type: "FEATURE_SPECIAL", value: "spider-climb" }],
    },
    {
      name: "Vampiric Bite",
      description: "Your fanged bite is a natural weapon. When you hit with it you deal 1d4 Piercing damage + CON modifier, and you gain Temporary HP equal to the Piercing damage dealt. You can't use this on a willing creature unless it is incapacitated. Uses = PB per Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "vampiric-bite" }],
    },
  ],
};

const HEXBLOOD: SpeciesData = {
  slug: "hexblood",
  name: "Hexblood",
  description: "Hexbloods are individuals who have entered into a pact with a hag or similar entity, gaining fey power in exchange for a portion of their free will or something more precious. They bear physical marks of this bargain.",
  flavorText: "Hexbloods often bear unusual physical traits: a third eye, hair that writhes, or ears that end in points.",
  creatureTypes: ["FEY"],
  sizes: ["MEDIUM", "SMALL"],
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Eerie Token",
      description: "As a Bonus Action, you can harmlessly remove a lock of your hair, a drop of blood, or another piece of yourself and transform it into a Tiny object. You can then telepathically hear what occurs near it and speak through it. One token per Short or Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "eerie-token" }],
    },
    {
      name: "Hex Magic",
      description: "You can cast Disguise Self and Hex each once per Long Rest using this trait. Intelligence, Wisdom, or Charisma is your spellcasting ability (choose when you select this species).",
      isChoice: true,
      choiceCount: 1,
      effects: [
        { type: "SPELL_GRANT", value: "disguise-self", castingAbility: "CHA" },
        { type: "SPELL_GRANT", value: "hex", castingAbility: "CHA", requiredLevel: 3 },
      ],
    },
  ],
};

const REBORN: SpeciesData = {
  slug: "reborn",
  name: "Reborn",
  description: "Reborn are individuals who have been returned from death or animated by unusual magic. Unlike undead, they are fully alive — their bodies are restored, their minds intact — but they carry the mark of having crossed the boundary between life and death.",
  flavorText: "Reborn often struggle with fragmented memories of their former lives and a strange detachment from the world.",
  sizes: ["MEDIUM", "SMALL"],
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Deathless Nature",
      description: "You have Advantage on saving throws against disease and being Poisoned, and you have Resistance to Poison damage. You don't need to eat, drink, or breathe. You don't need to sleep, though you still benefit from Long Rests. You don't age.",
      effects: [
        { type: "RESISTANCE", value: "POISON" },
        { type: "ADVANTAGE_ON", value: "Saving throws against disease and being Poisoned" },
        { type: "FEATURE_SPECIAL", value: "deathless-nature-reborn" },
      ],
    },
    {
      name: "Knowledge from a Past Life",
      description: "You temporarily remember glimpses of your past life. When you make an ability check that uses a skill, you can roll a d6 and add the number to the check. You can use this trait a number of times equal to your Proficiency Bonus per Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "knowledge-from-past-life" }],
    },
  ],
};

// ─── WILD BEYOND THE WITCHLIGHT ──────────────────────────────────────────────

const FAIRY: SpeciesData = {
  slug: "fairy",
  name: "Fairy",
  description: "Fairies are small, whimsical creatures of the Feywild. Though small, they possess a strong sense of self and a mischievous spirit that serves them well in the world. Their wings let them fly, and their fey magic gives them access to powerful spells.",
  flavorText: "Fairies are touched by the Feywild and prone to strong emotions and whimsy.",
  creatureTypes: ["FEY"],
  sizes: ["SMALL"],
  walkSpeed: 30,
  flySpeed: 30,
  features: [
    {
      name: "Flight",
      description: "You have a Fly Speed equal to your Speed. To use this Speed, you can't be wearing Medium or Heavy armor.",
      effects: [{ type: "FLY_SPEED", value: "30" }],
    },
    {
      name: "Fairy Magic",
      description: "You know the Druidcraft cantrip. Starting at 3rd level, you can cast Faerie Fire once per Long Rest. Starting at 5th level, you can also cast Enlarge/Reduce once per Long Rest. Intelligence, Wisdom, or Charisma is your spellcasting ability (choose when you select this species).",
      isChoice: true,
      choiceCount: 1,
      effects: [
        { type: "SPELL_GRANT", value: "druidcraft", castingAbility: "WIS" },
        { type: "SPELL_GRANT", value: "faerie-fire", castingAbility: "WIS", requiredLevel: 3 },
        { type: "SPELL_GRANT", value: "enlarge-reduce", castingAbility: "WIS", requiredLevel: 5 },
      ],
    },
  ],
};

const HARENGON: SpeciesData = {
  slug: "harengon",
  name: "Harengon",
  description: "Harengons are rabbitfolk who originated in the Feywild. They are quick, alert, and lucky — and their connection to the Feywild gives them a supernatural edge in getting out of tight spots.",
  flavorText: "Harengons are known for their love of travel, their powerful leaping legs, and their preternatural luck.",
  sizes: ["MEDIUM", "SMALL"],
  features: [
    {
      name: "Hare-Trigger",
      description: "You can add your Proficiency Bonus to your Initiative rolls.",
      effects: [{ type: "FEATURE_SPECIAL", value: "hare-trigger-initiative" }],
    },
    {
      name: "Leporine Senses",
      description: "You have proficiency in the Perception skill.",
      effects: [{ type: "PROFICIENCY_SKILL", value: "PERCEPTION" }],
    },
    {
      name: "Lucky Footwork",
      description: "When you fail a Dexterity saving throw, you can use your Reaction to roll a d4 and add it to the save, potentially turning the failure into a success. Once per Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "lucky-footwork" }],
    },
    {
      name: "Rabbit Hop",
      description: "As a Bonus Action, you can jump a number of feet equal to 5 × your Proficiency Bonus, without expending movement. This counts as one of your Proficiency Bonus uses per Long Rest. You can only use Rabbit Hop if your Speed isn't 0.",
      effects: [{ type: "FEATURE_SPECIAL", value: "rabbit-hop" }],
    },
  ],
};

// ─── STRIXHAVEN ──────────────────────────────────────────────────────────────

const OWLIN: SpeciesData = {
  slug: "owlin",
  name: "Owlin",
  description: "Owlin are wise, mysterious beings with the features of owls in humanoid form. They are native to many worlds, dwelling in ancient forests and high towers, and are known for their silence, their powers of observation, and their feathered wings.",
  flavorText: "Owlin are scholars and observers who rarely share what they know until the moment is right.",
  sizes: ["MEDIUM", "SMALL"],
  walkSpeed: 30,
  flySpeed: 30,
  darkvision: 120,
  features: [
    {
      name: "Flight",
      description: "You have a Fly Speed equal to your Speed. To use this Speed, you can't be wearing Medium or Heavy armor.",
      effects: [{ type: "FLY_SPEED", value: "30" }],
    },
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 120 feet.",
      effects: [{ type: "DARKVISION", value: "120" }],
    },
    {
      name: "Silent Feathers",
      description: "You have proficiency in the Stealth skill.",
      effects: [{ type: "PROFICIENCY_SKILL", value: "STEALTH" }],
    },
  ],
};

// ─── SPELLJAMMER ─────────────────────────────────────────────────────────────

const ASTRAL_ELF: SpeciesData = {
  slug: "astral-elf",
  name: "Astral Elf",
  description: "Astral elves are elves who long ago left the Material Plane to live on the Astral Plane. Over countless generations they have been transformed by their supernatural home, developing ethereal silver skin and an attunement to starlight and astral energy.",
  flavorText: "Astral elves can live for thousands of years, sustained by the timeless nature of the Astral Plane.",
  sizes: ["MEDIUM", "SMALL"],
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Fey Ancestry",
      description: "You have Advantage on saving throws you make to avoid or end the Charmed condition. Magic can't put you to sleep.",
      effects: [
        { type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Charmed condition" },
        { type: "FEATURE_SPECIAL", value: "magic-sleep-immunity" },
      ],
    },
    {
      name: "Astral Fire",
      description: "You know one of the following cantrips of your choice: Dancing Lights, Light, or Sacred Flame. Intelligence, Wisdom, or Charisma is your spellcasting ability for it.",
      isChoice: true,
      choiceCount: 1,
      effects: [{ type: "FEATURE_SPECIAL", value: "astral-fire-cantrip-choice" }],
    },
    {
      name: "Radiant Soul",
      description: "When you use a spell that you cast with Astral Fire, you can add your spellcasting ability modifier to one damage roll of that spell.",
      effects: [{ type: "FEATURE_SPECIAL", value: "radiant-soul" }],
    },
    {
      name: "Starlight Step",
      description: "As a Bonus Action, you can magically teleport up to 30 feet to an unoccupied space you can see. You can use this trait a number of times equal to your Proficiency Bonus per Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "starlight-step" }],
    },
    {
      name: "Trance",
      description: "You don't need to sleep. You can finish a Long Rest in 4 hours in a trancelike meditation. After each trance, you gain proficiency in one skill or tool.",
      effects: [{ type: "FEATURE_SPECIAL", value: "astral-trance" }],
    },
  ],
};

const AUTOGNOME: SpeciesData = {
  slug: "autognome",
  name: "Autognome",
  description: "Autognomes are mechanical constructs built by gnomes in their own image — clockwork beings given life through ingenious engineering and a dash of magic. Each autognome is a unique individual, with a distinct personality and set of capabilities.",
  flavorText: "Most autognomes were built by the brilliant tinker gnomes of the world of Krynn.",
  creatureTypes: ["CONSTRUCT"],
  sizes: ["SMALL"],
  features: [
    {
      name: "Armored Casing",
      description: "You are encased in thin metal or other durable materials. While you aren't wearing armor, your base AC is 13 + DEX modifier.",
      effects: [{ type: "FEATURE_SPECIAL", value: "armored-casing-13" }],
    },
    {
      name: "Built for Success",
      description: "You can add a d4 to one attack roll, ability check, or saving throw you make. Once per Short or Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "built-for-success" }],
    },
    {
      name: "Mechanical Nature",
      description: "You have Resistance to Poison damage and Advantage on saving throws against being Poisoned. You are immune to disease and don't need to eat, drink, or breathe. You don't need to sleep but must spend 6 hours in an inactive state per Long Rest.",
      effects: [
        { type: "RESISTANCE", value: "POISON" },
        { type: "ADVANTAGE_ON", value: "Saving throws against being Poisoned" },
        { type: "FEATURE_SPECIAL", value: "mechanical-nature" },
      ],
    },
    {
      name: "Sentry's Rest",
      description: "When you take a Long Rest, you spend it in an inactive, motionless state in which you appear inert but remain conscious.",
      effects: [{ type: "FEATURE_SPECIAL", value: "sentrys-rest" }],
    },
    {
      name: "Specialized Design",
      description: "You gain two tool proficiencies of your choice.",
      isChoice: true,
      choiceCount: 2,
      effects: [{ type: "FEATURE_SPECIAL", value: "autognome-tool-choice" }],
    },
    {
      name: "Healing Machine",
      description: "If you spend at least 1 hour tending to your own repairs during a Short Rest, you can expend one of your Hit Dice and regain Hit Points as if you took a Short Rest. Also, Spare the Dying cast on you has a range of touch instead of 5 feet.",
      effects: [{ type: "FEATURE_SPECIAL", value: "healing-machine" }],
    },
  ],
};

const GIFF: SpeciesData = {
  slug: "giff",
  name: "Giff",
  description: "Giff are large, hippo-headed humanoids who are renowned across the multiverse as mercenaries. They have a deep love of firearms and military precision, and their powerful builds make them formidable in melee as well.",
  flavorText: "Giff maintain strict military hierarchies and are known for their bluntness and honor.",
  swimSpeed: 30,
  features: [
    {
      name: "Astral Spark",
      description: "When you hit a creature with an attack and deal damage, you can add your Intelligence modifier to one damage roll of that attack.",
      effects: [{ type: "FEATURE_SPECIAL", value: "astral-spark" }],
    },
    {
      name: "Firearms Mastery",
      description: "You have proficiency with all firearms. When you make a ranged attack with a firearm that has the Loading property, you can ignore the Loading property if you don't move before making the attack.",
      effects: [
        { type: "PROFICIENCY_WEAPON", value: "Firearms" },
        { type: "FEATURE_SPECIAL", value: "firearms-mastery" },
      ],
    },
    {
      name: "Hippo Build",
      description: "You count as one size larger when determining your carrying capacity. Also, you have Advantage on all STR checks (not saves).",
      effects: [
        { type: "FEATURE_SPECIAL" as EffectType, value: "powerful-build" },
        { type: "ADVANTAGE_ON", value: "Strength checks (not saving throws)" },
      ],
    },
    {
      name: "Swim Speed",
      description: "You have a Swim Speed of 30 feet.",
      effects: [{ type: "FEATURE_SPECIAL", value: "swim-30" }],
    },
  ],
};

const HADOZEE: SpeciesData = {
  slug: "hadozee",
  name: "Hadozee",
  description: "Hadozee are simian humanoids with membranes connecting their arms and legs that allow them to glide through the air. Once enslaved as laborers on spelljammer ships, hadozee fought for and won their freedom and now sail the Astral Sea as proud, free people.",
  flavorText: "Hadozee are agile and acrobatic, adapted to life in the rigging of spelljammer vessels.",
  sizes: ["MEDIUM", "SMALL"],
  features: [
    {
      name: "Dexterous Feet",
      description: "You can use your feet as an extra pair of hands. You can take the Use an Object action using your feet. However, your feet can't wield weapons or shields.",
      effects: [{ type: "FEATURE_SPECIAL", value: "dexterous-feet" }],
    },
    {
      name: "Glide",
      description: "If you are not incapacitated and not wearing Heavy armor, you can extend your skin membranes to slow your fall. When you fall, you can move up to 5 feet horizontally for every 1 foot you descend. You also take no damage from falling.",
      effects: [{ type: "FEATURE_SPECIAL", value: "glide" }],
    },
    {
      name: "Hadozee Resilience",
      description: "The stamina of your kind is legendary. When you take damage, you can use your Reaction to reduce the damage by 1d6 + your CON modifier (minimum 0). This can reduce the damage to 0 but not below. Once per Short or Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "hadozee-resilience" }],
    },
  ],
};

const PLASMOID: SpeciesData = {
  slug: "plasmoid",
  name: "Plasmoid",
  description: "Plasmoids are amorphous beings that can shape their bodies as they see fit. Although they have a preferred form — usually a somewhat humanoid shape — they can compress themselves into tiny spaces, flow around obstacles, and assume a variety of shapes.",
  flavorText: "Plasmoids communicate via bioluminescent patterns and chemical scents as well as speech.",
  creatureTypes: ["OOZE"],
  sizes: ["MEDIUM", "SMALL"],
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Amorphous",
      description: "You can squeeze through a space as narrow as 1 inch wide, provided you are wearing and carrying nothing. You have Advantage on ability checks you make to initiate or escape a grapple.",
      effects: [
        { type: "FEATURE_SPECIAL", value: "amorphous" },
        { type: "ADVANTAGE_ON", value: "Checks to initiate or escape a grapple" },
      ],
    },
    {
      name: "Pseudopod",
      description: "You can extend a pseudopod that is a natural weapon. When you hit with it, the strike deals 1d4 + STR Bludgeoning damage.",
      effects: [{ type: "FEATURE_SPECIAL", value: "pseudopod-natural-weapon" }],
    },
    {
      name: "Hold Breath",
      description: "You can hold your breath for up to 1 hour.",
      effects: [{ type: "FEATURE_SPECIAL", value: "hold-breath-1-hour" }],
    },
    {
      name: "Natural Resilience",
      description: "You have Resistance to Acid and Poison damage.",
      effects: [
        { type: "RESISTANCE", value: "ACID" },
        { type: "RESISTANCE", value: "POISON" },
      ],
    },
  ],
};

const THRI_KREEN: SpeciesData = {
  slug: "thri-kreen",
  name: "Thri-kreen",
  description: "Thri-kreen are insectoid beings with four arms, powerful mandibles, and chitinous exoskeletons. They are tireless predators who have adapted to a variety of environments across the multiverse, from desert wastelands to spelljammer ships.",
  flavorText: "Thri-kreen don't sleep but instead enter a semiconscious state for a few hours each day.",
  creatureTypes: ["MONSTROSITY"],
  sizes: ["MEDIUM", "SMALL"],
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Chameleon Carapace",
      description: "While you are not wearing armor, you can change the coloration of your exoskeleton to gain a +1 bonus to AC. Additionally, you have proficiency in the Stealth skill.",
      effects: [
        { type: "FEATURE_SPECIAL", value: "chameleon-carapace-ac" },
        { type: "PROFICIENCY_SKILL", value: "STEALTH" },
      ],
    },
    {
      name: "Secondary Arms",
      description: "You have two secondary arms below your primary pair of arms. The secondary arms can manipulate an object, open or close a door or container, pick up or set down a Tiny object, or wield a weapon that has the Light property.",
      effects: [{ type: "FEATURE_SPECIAL", value: "secondary-arms" }],
    },
    {
      name: "Sleepless",
      description: "You don't need to sleep. When you take a Long Rest, you spend at least 4 hours in an inactive state rather than sleeping. In this state, you appear inert but remain conscious.",
      effects: [{ type: "FEATURE_SPECIAL", value: "sleepless" }],
    },
    {
      name: "Thri-kreen Telepathy",
      description: "Without using words, you can mentally communicate simple ideas, emotions, and images to any creature within 120 feet of you that can understand at least one language. This ability doesn't allow the receiver to communicate back to you telepathically.",
      effects: [{ type: "FEATURE_SPECIAL", value: "thri-kreen-telepathy" }],
    },
  ],
};

// ─── DRAGONLANCE ─────────────────────────────────────────────────────────────

const KENDER: SpeciesData = {
  slug: "kender",
  name: "Kender",
  description: "Kender are a small, inquisitive people from the world of Krynn. Fearless to the point of recklessness — or as kender themselves would say, courageously curious — they wander the world seeking adventure and acquiring interesting objects along the way.",
  flavorText: "Kender live for about 100 years. They are infamous for their bottomless pouches and their complete inability to understand fear.",
  sizes: ["SMALL"],
  features: [
    {
      name: "Fearless",
      description: "You have Advantage on saving throws you make to avoid or end the Frightened condition.",
      effects: [{ type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Frightened condition" }],
    },
    {
      name: "Kender Ace",
      description: "At the start of each of your turns, you can produce a useful, nonmagical item from your person — whether from a pouch, from under your hat, up your sleeve, etc. The item can weigh no more than 1 pound and must be of a type that a creature could reasonably carry. You can use this trait once per Short or Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "kender-ace" }],
    },
    {
      name: "Taunt",
      description: "As a Bonus Action, you can taunt one creature you can see within 60 feet. The target must succeed on a Wisdom saving throw (DC = 8 + PB + CHA) or be Taunted by you until the end of your next turn. While taunted, the creature has Disadvantage on attack rolls against targets other than you. Once per Short or Long Rest.",
      effects: [{ type: "FEATURE_SPECIAL", value: "taunt" }],
    },
  ],
};

// ─── TORTLE PACKAGE ──────────────────────────────────────────────────────────

const TORTLE: SpeciesData = {
  slug: "tortle",
  name: "Tortle",
  description: "Tortles are turtle-like humanoids with large, heavy shells on their backs. Though slow in temperament, they are tough and resourceful, spending their lives wandering the world before returning to the sea to lay eggs. They have an innate connection to the natural world.",
  flavorText: "Tortles live for about 365 years and spend much of their life traveling before returning to the sea to reproduce.",
  sizes: ["MEDIUM", "SMALL"],
  swimSpeed: 30,
  features: [
    {
      name: "Claws",
      description: "You have Claws that you can use to make Unarmed Strikes. When you hit with them, the strike deals 1d4 + STR Slashing damage instead of normal Bludgeoning damage.",
      effects: [{ type: "FEATURE_SPECIAL", value: "claws-natural-weapon" }],
    },
    {
      name: "Hold Breath",
      description: "You can hold your breath for up to 1 hour at a time.",
      effects: [{ type: "FEATURE_SPECIAL", value: "hold-breath-1-hour" }],
    },
    {
      name: "Natural Armor",
      description: "Your shell provides a base AC of 17 (this replaces any armor bonus). You can't wear armor, but if you use a shield, you can apply the shield's bonus as normal.",
      effects: [{ type: "FEATURE_SPECIAL", value: "natural-armor-17" }],
    },
    {
      name: "Nature's Intuition",
      description: "You have proficiency in one of the following skills of your choice: Animal Handling, Medicine, Nature, Perception, Stealth, or Survival.",
      isChoice: true,
      choiceCount: 1,
      effects: [{ type: "FEATURE_SPECIAL", value: "natures-intuition-skill-choice" }],
    },
    {
      name: "Shell Defense",
      description: "You can withdraw into your shell as an Action. Until you emerge, you gain +4 to AC and Advantage on STR and CON saving throws, but your speed is 0 and you can't take Reactions. Emerging from your shell requires a Bonus Action.",
      effects: [{ type: "FEATURE_SPECIAL", value: "shell-defense" }],
    },
  ],
};

// ─── LOCATHAH RISING ─────────────────────────────────────────────────────────

const LOCATHAH: SpeciesData = {
  slug: "locathah",
  name: "Locathah",
  description: "Locathah are fish-like humanoids who inhabit warm coastal waters. They are a proud but often oppressed people, having spent centuries as slaves to sea hags, sahuagin, and other undersea terrors before winning their freedom.",
  flavorText: "Locathah are communal and loyal, prizing the bonds of their community above almost all else.",
  walkSpeed: 25,
  swimSpeed: 30,
  features: [
    {
      name: "Natural Armor",
      description: "You have tough, scaly skin. When you aren't wearing armor, your base AC is 13 + DEX modifier.",
      effects: [{ type: "FEATURE_SPECIAL", value: "natural-armor-13" }],
    },
    {
      name: "Observant and Athletic",
      description: "You have proficiency in the Perception and Athletics skills.",
      effects: [
        { type: "PROFICIENCY_SKILL", value: "PERCEPTION" },
        { type: "PROFICIENCY_SKILL", value: "ATHLETICS" },
      ],
    },
    {
      name: "Leviathan Will",
      description: "You have Advantage on saving throws against being Charmed, Frightened, Paralyzed, Poisoned, Stunned, or put to sleep.",
      effects: [
        { type: "ADVANTAGE_ON", value: "Saving throws against being Charmed" },
        { type: "ADVANTAGE_ON", value: "Saving throws against being Frightened" },
        { type: "ADVANTAGE_ON", value: "Saving throws against being Paralyzed" },
        { type: "ADVANTAGE_ON", value: "Saving throws against being Poisoned" },
        { type: "ADVANTAGE_ON", value: "Saving throws against being Stunned" },
        { type: "ADVANTAGE_ON", value: "Saving throws against being put to sleep" },
      ],
    },
    {
      name: "Limited Amphibiousness",
      description: "You can breathe air and water, but you need to be submerged at least once every 4 hours to avoid suffocating.",
      effects: [{ type: "FEATURE_SPECIAL", value: "limited-amphibiousness" }],
    },
  ],
};

// ─── ONE GRUNG ABOVE ─────────────────────────────────────────────────────────

const GRUNG: SpeciesData = {
  slug: "grung",
  name: "Grung",
  description: "Grungs are aggressive frog-like humanoids found in rain forests and tropical jungles. Their brightly colored skin secretes a potent poison, warning would-be predators of the danger of touching them. Grung society is rigidly hierarchical, with different castes identified by the color of their skin.",
  flavorText: "Grungs are almost constantly moist and must soak themselves in water for at least 1 hour per day or suffer the effects of dehydration.",
  sizes: ["SMALL"],
  walkSpeed: 25,
  climbSpeed: 25,
  features: [
    {
      name: "Arboreal Alertness",
      description: "You have proficiency in the Perception skill.",
      effects: [{ type: "PROFICIENCY_SKILL", value: "PERCEPTION" }],
    },
    {
      name: "Amphibious",
      description: "You can breathe air and water.",
      effects: [{ type: "FEATURE_SPECIAL", value: "amphibious" }],
    },
    {
      name: "Poisonous Skin",
      description: "Any creature that grapples you or otherwise comes into direct contact with your skin must succeed on a Constitution saving throw (DC 12) or become Poisoned for 1 minute. A Poisoned creature no longer in direct contact with you can repeat the save at the end of each of its turns.",
      effects: [{ type: "FEATURE_SPECIAL", value: "poisonous-skin" }],
    },
    {
      name: "Standing Leap",
      description: "Your long jump is up to 25 feet and your high jump up to 15 feet, with or without a running start.",
      effects: [{ type: "FEATURE_SPECIAL", value: "standing-leap" }],
    },
    {
      name: "Water Dependency",
      description: "If you fail to immerse yourself in water for at least 1 hour during a day, you suffer one level of Exhaustion at the end of that day. You can recover from this exhaustion only through magic or by immersing yourself in water for at least 1 hour.",
      effects: [{ type: "FEATURE_SPECIAL", value: "water-dependency" }],
    },
  ],
};

// ─── EXPLORER'S GUIDE TO WILDEMOUNT ──────────────────────────────────────────

const PALLID_ELF: SpeciesData = {
  slug: "pallid-elf",
  name: "Pallid Elf",
  description: "Pallid elves are a mysterious and insightful people of the Menagerie Coast in Wildemount. They carry the light of the white moon in their pale features, and possess an otherworldly intuition that makes them remarkable seers and mediators.",
  flavorText: "Pallid elves sometimes enter a prophetic trance, their eyes going blank as they receive visions. Others find this unsettling.",
  darkvision: 60,
  features: [
    {
      name: "Darkvision",
      description: "You have Darkvision with a range of 60 feet.",
      effects: [{ type: "DARKVISION", value: "60" }],
    },
    {
      name: "Fey Ancestry",
      description: "You have Advantage on saving throws you make to avoid or end the Charmed condition. Magic can't put you to sleep.",
      effects: [
        { type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Charmed condition" },
        { type: "FEATURE_SPECIAL", value: "magic-sleep-immunity" },
      ],
    },
    {
      name: "Trance",
      description: "You don't need to sleep. You can finish a Long Rest in 4 hours in a trancelike meditation.",
      effects: [{ type: "FEATURE_SPECIAL", value: "trance" }],
    },
    {
      name: "Keen Senses",
      description: "You have proficiency in the Perception skill.",
      effects: [{ type: "PROFICIENCY_SKILL", value: "PERCEPTION" }],
    },
    {
      name: "Incisive Sense",
      description: "You have Advantage on Intelligence (Investigation) and Wisdom (Insight) checks.",
      effects: [
        { type: "ADVANTAGE_ON", value: "Intelligence (Investigation) checks" },
        { type: "ADVANTAGE_ON", value: "Wisdom (Insight) checks" },
      ],
    },
    {
      name: "Blessing of the Moon Weaver",
      description: "You know the Light cantrip. Starting at 3rd level, you can cast Sleep once per Long Rest. Starting at 5th level, you can also cast Invisibility (targeting only yourself) once per Long Rest. Wisdom is your spellcasting ability for these spells.",
      effects: [
        { type: "SPELL_GRANT", value: "light", castingAbility: "WIS" },
        { type: "SPELL_GRANT", value: "sleep", castingAbility: "WIS", requiredLevel: 3 },
        { type: "SPELL_GRANT", value: "invisibility", castingAbility: "WIS", requiredLevel: 5 },
      ],
    },
  ],
};

// ─── EXPORT ──────────────────────────────────────────────────────────────────

export async function seedExtraSpecies() {
  console.log("  → Extra species (all sourcebooks)…");

  const allSpecies: SpeciesData[] = [
    // PHB 2014
    HALF_ELF, HALF_ORC,
    // Elemental Evil
    AARAKOCRA, AIR_GENASI, EARTH_GENASI, FIRE_GENASI, WATER_GENASI,
    // Volo's / MotM
    FIRBOLG, KENKU, LIZARDFOLK, TABAXI, TRITON, YUAN_TI,
    BUGBEAR, GOBLIN, HOBGOBLIN, KOBOLD,
    // Mordenkainen's / MotM
    GITH, ELADRIN, SEA_ELF, SHADAR_KAI, DUERGAR, DEEP_GNOME,
    // Eberron
    CHANGELING, KALASHTAR, SHIFTER, WARFORGED,
    // Ravnica / Theros
    CENTAUR, LEONIN, MINOTAUR, SATYR, LOXODON, SIMIC_HYBRID, VEDALKEN,
    // Ravenloft
    DHAMPIR, HEXBLOOD, REBORN,
    // Witchlight
    FAIRY, HARENGON,
    // Strixhaven
    OWLIN,
    // Spelljammer
    ASTRAL_ELF, AUTOGNOME, GIFF, HADOZEE, PLASMOID, THRI_KREEN,
    // Dragonlance
    KENDER,
    // Tortle Package
    TORTLE,
    // Locathah Rising
    LOCATHAH,
    // One Grung Above
    GRUNG,
    // Wildemount
    PALLID_ELF,
  ];

  let count = 0;
  for (const data of allSpecies) {
    const before = await prisma.species.count();
    await seedSpecies(data);
    const after = await prisma.species.count();
    if (after > before) count++;
  }

  console.log(`     ✓ ${count} new species added (${allSpecies.length} total in list)`);
}
