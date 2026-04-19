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

// ─── AASIMAR ────────────────────────────────────────────────────────────────

const AASIMAR_FEATURES: FeatureInput[] = [
  {
    name: "Celestial Resistance",
    description: "You have Resistance to Necrotic damage and Radiant damage.",
    effects: [
      { type: "RESISTANCE", value: "NECROTIC" },
      { type: "RESISTANCE", value: "RADIANT" },
    ],
  },
  {
    name: "Darkvision",
    description: "You have Darkvision with a range of 60 feet.",
    effects: [{ type: "DARKVISION", value: "60" }],
  },
  {
    name: "Healing Hands",
    description:
      "As a Magic action, you touch a creature and roll a number of d4s equal to your Proficiency Bonus. The creature regains Hit Points equal to the total rolled. Once you use this trait, you can't use it again until you finish a Long Rest.",
    effects: [{ type: "FEATURE_SPECIAL", value: "healing-hands" }],
  },
  {
    name: "Light Bearer",
    description: "You know the Light cantrip. Charisma is your spellcasting ability for it.",
    effects: [{ type: "SPELL_GRANT", value: "light", castingAbility: "CHA" }],
  },
  {
    name: "Celestial Revelation",
    description:
      "Starting at 3rd level, you can use a Bonus Action to unleash the divine energy within yourself, causing your eyes to glimmer and a transformation to last for 1 minute. Once you use this trait, you can't use it again until you finish a Long Rest. Choose one form: Heavenly Wings, Inner Radiance, or Necrotic Shroud.",
    gainedAtLevel: 3,
    isChoice: true,
    choiceCount: 1,
    effects: [{ type: "FEATURE_SPECIAL", value: "celestial-revelation", requiredLevel: 3 }],
  },
];

const AASIMAR_SUBSPECIES = [
  {
    slug: "aasimar-heavenly-wings",
    name: "Heavenly Wings",
    features: [
      {
        name: "Heavenly Wings",
        description:
          "When you use your Celestial Revelation, two spectral wings sprout from your back. While the wings are present, you have a Fly Speed equal to your Speed.",
        effects: [{ type: "FEATURE_SPECIAL" as EffectType, value: "heavenly-wings" }],
      },
    ] as FeatureInput[],
  },
  {
    slug: "aasimar-inner-radiance",
    name: "Inner Radiance",
    features: [
      {
        name: "Inner Radiance",
        description:
          "When you use your Celestial Revelation, a pillar of divine light emanates from you in a 10-foot radius. At the end of each of your turns, each creature within 10 feet takes Radiant damage equal to your Proficiency Bonus.",
        effects: [{ type: "FEATURE_SPECIAL" as EffectType, value: "inner-radiance" }],
      },
    ] as FeatureInput[],
  },
  {
    slug: "aasimar-necrotic-shroud",
    name: "Necrotic Shroud",
    features: [
      {
        name: "Necrotic Shroud",
        description:
          "When you use your Celestial Revelation, your eyes become skeletal voids and dark energy radiates from you. Creatures within 10 feet must make a Charisma saving throw or be Frightened of you until the end of your next turn.",
        effects: [{ type: "FEATURE_SPECIAL" as EffectType, value: "necrotic-shroud" }],
      },
    ] as FeatureInput[],
  },
];

// ─── DRAGONBORN ─────────────────────────────────────────────────────────────

const DRAGONBORN_FEATURES: FeatureInput[] = [
  {
    name: "Darkvision",
    description: "You have Darkvision with a range of 60 feet.",
    effects: [{ type: "DARKVISION", value: "60" }],
  },
  {
    name: "Breath Weapon",
    description:
      "When you take the Attack action, you can replace one attack with an exhalation of magical energy in a 15-foot Cone or 30-foot Line. Creatures in the area make a Dexterity save (DC = 8 + CON + PB). On a failed save they take 1d10 damage (type per ancestry), half on success. Damage scales to 2d10/3d10/4d10 at levels 5/11/17. Uses = PB per Long Rest.",
    effects: [{ type: "FEATURE_SPECIAL", value: "breath-weapon" }],
  },
  {
    name: "Damage Resistance",
    description: "You have Resistance to the damage type associated with your Draconic Ancestry.",
    effects: [{ type: "FEATURE_SPECIAL", value: "draconic-damage-resistance" }],
  },
  {
    name: "Draconic Flight",
    description:
      "Starting at 5th level, as a Bonus Action you sprout spectral draconic wings and gain a Fly Speed equal to your Speed for 10 minutes. Uses = PB per Long Rest. Requires non-Heavy Armor.",
    gainedAtLevel: 5,
    effects: [{ type: "FEATURE_SPECIAL", value: "draconic-flight", requiredLevel: 5 }],
  },
];

type DragonAncestry = { slug: string; name: string; damageType: string };
const DRAGON_ANCESTRIES: DragonAncestry[] = [
  { slug: "dragonborn-amethyst", name: "Amethyst", damageType: "FORCE" },
  { slug: "dragonborn-black", name: "Black", damageType: "ACID" },
  { slug: "dragonborn-blue", name: "Blue", damageType: "LIGHTNING" },
  { slug: "dragonborn-brass", name: "Brass", damageType: "FIRE" },
  { slug: "dragonborn-bronze", name: "Bronze", damageType: "LIGHTNING" },
  { slug: "dragonborn-copper", name: "Copper", damageType: "ACID" },
  { slug: "dragonborn-crystal", name: "Crystal", damageType: "RADIANT" },
  { slug: "dragonborn-emerald", name: "Emerald", damageType: "PSYCHIC" },
  { slug: "dragonborn-gold", name: "Gold", damageType: "FIRE" },
  { slug: "dragonborn-green", name: "Green", damageType: "POISON" },
  { slug: "dragonborn-red", name: "Red", damageType: "FIRE" },
  { slug: "dragonborn-ruby", name: "Ruby", damageType: "FIRE" },
  { slug: "dragonborn-sapphire", name: "Sapphire", damageType: "THUNDER" },
  { slug: "dragonborn-silver", name: "Silver", damageType: "COLD" },
  { slug: "dragonborn-white", name: "White", damageType: "COLD" },
];

// ─── DWARF ──────────────────────────────────────────────────────────────────

const DWARF_FEATURES: FeatureInput[] = [
  {
    name: "Darkvision",
    description: "You have Darkvision with a range of 120 feet.",
    effects: [{ type: "DARKVISION", value: "120" }],
  },
  {
    name: "Dwarven Resilience",
    description:
      "You have Resistance to Poison damage. You also have Advantage on saving throws you make to avoid or end the Poisoned condition.",
    effects: [
      { type: "RESISTANCE", value: "POISON" },
      { type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Poisoned condition" },
    ],
  },
  {
    name: "Dwarven Toughness",
    description: "Your Hit Point maximum increases by 1, and it increases by 1 again whenever you gain a level.",
    effects: [{ type: "HP_BONUS_PER_LEVEL", value: "1" }],
  },
  {
    name: "Stonecunning",
    description:
      "As a Bonus Action, you gain Tremorsense with a range of 60 feet for 10 minutes. You must be on a solid surface. Once per Long Rest (or PB uses per Long Rest).",
    effects: [{ type: "FEATURE_SPECIAL", value: "stonecunning" }],
  },
];

// ─── ELF ────────────────────────────────────────────────────────────────────

const ELF_FEATURES: FeatureInput[] = [
  {
    name: "Darkvision",
    description: "You have Darkvision with a range of 60 feet.",
    effects: [{ type: "DARKVISION", value: "60" }],
  },
  {
    name: "Fey Ancestry",
    description:
      "You have Advantage on saving throws you make to avoid or end the Charmed condition. Magic can't put you to sleep.",
    effects: [
      { type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Charmed condition" },
      { type: "FEATURE_SPECIAL", value: "magic-sleep-immunity" },
    ],
  },
  {
    name: "Keen Senses",
    description: "You have proficiency in the Perception skill.",
    effects: [{ type: "PROFICIENCY_SKILL", value: "PERCEPTION" }],
  },
  {
    name: "Trance",
    description:
      "You don't need to sleep. You can finish a Long Rest in 4 hours if you spend those hours in a trancelike meditation, during which you retain consciousness.",
    effects: [{ type: "FEATURE_SPECIAL", value: "trance" }],
  },
  {
    name: "Elven Lineage",
    description:
      "Choose one elven lineage: Drow, High Elf, or Wood Elf. Your lineage grants additional spells and traits.",
    isChoice: true,
    choiceCount: 1,
    effects: [{ type: "FEATURE_SPECIAL", value: "elven-lineage" }],
  },
];

const ELF_SUBSPECIES = [
  {
    slug: "elf-drow",
    name: "Drow",
    extraDarkvision: 60,
    features: [
      {
        name: "Superior Darkvision",
        description: "Your Darkvision has a range of 120 feet.",
        effects: [{ type: "DARKVISION" as EffectType, value: "120" }],
      },
      {
        name: "Drow Lineage: Dancing Lights",
        description: "You know the Dancing Lights cantrip. Charisma is your spellcasting ability.",
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "dancing-lights", castingAbility: "CHA" as AbilityScore }],
      },
      {
        name: "Drow Lineage: Faerie Fire",
        description: "Starting at 3rd level, you can cast Faerie Fire once per Long Rest. Charisma is your spellcasting ability.",
        gainedAtLevel: 3,
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "faerie-fire", castingAbility: "CHA" as AbilityScore, requiredLevel: 3 }],
      },
      {
        name: "Drow Lineage: Darkness",
        description: "Starting at 5th level, you can cast Darkness once per Long Rest. Charisma is your spellcasting ability.",
        gainedAtLevel: 5,
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "darkness", castingAbility: "CHA" as AbilityScore, requiredLevel: 5 }],
      },
    ] as FeatureInput[],
  },
  {
    slug: "elf-high",
    name: "High Elf",
    extraDarkvision: 0,
    features: [
      {
        name: "High Elf Lineage: Wizard Cantrip",
        description: "You know one cantrip of your choice from the Wizard spell list. Intelligence is your spellcasting ability.",
        isChoice: true,
        choiceCount: 1,
        effects: [{ type: "FEATURE_SPECIAL" as EffectType, value: "wizard-cantrip-choice" }],
      },
      {
        name: "High Elf Lineage: Detect Magic",
        description: "Starting at 3rd level, you can cast Detect Magic once per Long Rest. Intelligence is your spellcasting ability.",
        gainedAtLevel: 3,
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "detect-magic", castingAbility: "INT" as AbilityScore, requiredLevel: 3 }],
      },
      {
        name: "High Elf Lineage: Misty Step",
        description: "Starting at 5th level, you can cast Misty Step once per Long Rest. Intelligence is your spellcasting ability.",
        gainedAtLevel: 5,
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "misty-step", castingAbility: "INT" as AbilityScore, requiredLevel: 5 }],
      },
    ] as FeatureInput[],
  },
  {
    slug: "elf-wood",
    name: "Wood Elf",
    extraDarkvision: 0,
    extraWalkSpeed: 5,
    features: [
      {
        name: "Fleet of Foot",
        description: "Your Speed increases by 5 feet.",
        effects: [{ type: "SPEED_BONUS" as EffectType, value: "5" }],
      },
      {
        name: "Wood Elf Lineage: Druidcraft",
        description: "You know the Druidcraft cantrip. Wisdom is your spellcasting ability.",
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "druidcraft", castingAbility: "WIS" as AbilityScore }],
      },
      {
        name: "Wood Elf Lineage: Longstrider",
        description: "Starting at 3rd level, you can cast Longstrider once per Long Rest. Wisdom is your spellcasting ability.",
        gainedAtLevel: 3,
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "longstrider", castingAbility: "WIS" as AbilityScore, requiredLevel: 3 }],
      },
      {
        name: "Wood Elf Lineage: Pass Without Trace",
        description: "Starting at 5th level, you can cast Pass Without Trace once per Long Rest. Wisdom is your spellcasting ability.",
        gainedAtLevel: 5,
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "pass-without-trace", castingAbility: "WIS" as AbilityScore, requiredLevel: 5 }],
      },
    ] as FeatureInput[],
  },
];

// ─── GNOME ──────────────────────────────────────────────────────────────────

const GNOME_FEATURES: FeatureInput[] = [
  {
    name: "Darkvision",
    description: "You have Darkvision with a range of 60 feet.",
    effects: [{ type: "DARKVISION", value: "60" }],
  },
  {
    name: "Gnomish Cunning",
    description: "You have Advantage on Intelligence, Wisdom, and Charisma saving throws.",
    effects: [
      { type: "ADVANTAGE_ON", value: "Intelligence saving throws" },
      { type: "ADVANTAGE_ON", value: "Wisdom saving throws" },
      { type: "ADVANTAGE_ON", value: "Charisma saving throws" },
    ],
  },
  {
    name: "Gnomish Lineage",
    description: "Choose one gnomish lineage: Forest Gnome or Rock Gnome.",
    isChoice: true,
    choiceCount: 1,
    effects: [{ type: "FEATURE_SPECIAL", value: "gnomish-lineage" }],
  },
];

const GNOME_SUBSPECIES = [
  {
    slug: "gnome-forest",
    name: "Forest Gnome",
    features: [
      {
        name: "Minor Illusion",
        description: "You know the Minor Illusion cantrip. Intelligence is your spellcasting ability.",
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "minor-illusion", castingAbility: "INT" as AbilityScore }],
      },
      {
        name: "Speak with Small Beasts",
        description:
          "Through sounds and gestures, you can communicate simple ideas to any Beast with a Speed of 10 feet or less or any Fly Speed.",
        effects: [{ type: "FEATURE_SPECIAL" as EffectType, value: "speak-with-small-beasts" }],
      },
    ] as FeatureInput[],
  },
  {
    slug: "gnome-rock",
    name: "Rock Gnome",
    features: [
      {
        name: "Mending",
        description: "You know the Mending cantrip. Intelligence is your spellcasting ability.",
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "mending", castingAbility: "INT" as AbilityScore }],
      },
      {
        name: "Prestidigitation",
        description: "You know the Prestidigitation cantrip. Intelligence is your spellcasting ability.",
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "prestidigitation", castingAbility: "INT" as AbilityScore }],
      },
      {
        name: "Tinker's Proficiency",
        description:
          "You have proficiency with Tinker's Tools. Using them you can spend 1 hour and 10 GP to construct a Tiny clockwork device that lasts 24 hours. Choose: Clockwork Toy, Fire Starter, or Music Box. Up to 3 devices at once.",
        effects: [{ type: "PROFICIENCY_TOOL" as EffectType, value: "Tinker's Tools" }],
      },
      {
        name: "Identify",
        description: "You can cast Identify once per Long Rest without a spell slot or material components. Intelligence is your spellcasting ability.",
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "identify", castingAbility: "INT" as AbilityScore }],
      },
    ] as FeatureInput[],
  },
];

// ─── GOLIATH ────────────────────────────────────────────────────────────────

const GOLIATH_FEATURES: FeatureInput[] = [
  {
    name: "Large Form",
    description:
      "Starting at 5th level, as a Bonus Action you change your size to Large for 10 minutes. You have Advantage on Strength checks and your Speed increases by 10 feet. Once per Long Rest.",
    gainedAtLevel: 5,
    effects: [
      { type: "FEATURE_SPECIAL", value: "large-form", requiredLevel: 5 },
      { type: "ADVANTAGE_ON", value: "Strength checks while in Large form", requiredLevel: 5 },
    ],
  },
  {
    name: "Powerful Build",
    description:
      "You have Advantage on saving throws to end the Grappled condition. You also count as one size larger when determining your carrying capacity.",
    effects: [
      { type: "ADVANTAGE_ON", value: "Saving throws to end the Grappled condition" },
      { type: "FEATURE_SPECIAL", value: "powerful-build" },
    ],
  },
  {
    name: "Giant Ancestry",
    description: "You are descended from giants. Choose one Giant Ancestry: Cloud, Fire, Frost, Hill, or Stone.",
    isChoice: true,
    choiceCount: 1,
    effects: [{ type: "FEATURE_SPECIAL", value: "giant-ancestry" }],
  },
];

const GOLIATH_SUBSPECIES = [
  {
    slug: "goliath-cloud",
    name: "Cloud Giant Ancestry",
    features: [
      {
        name: "Cloud's Jaunt",
        description: "As a Bonus Action, teleport to an unoccupied space within 30 feet. Uses = PB per Long Rest.",
        effects: [{ type: "FEATURE_SPECIAL" as EffectType, value: "clouds-jaunt" }],
      },
    ] as FeatureInput[],
  },
  {
    slug: "goliath-fire",
    name: "Fire Giant Ancestry",
    features: [
      {
        name: "Fire's Burn",
        description: "When you hit with an attack, deal an extra 1d10 Fire damage. Uses = PB per Long Rest.",
        effects: [{ type: "FEATURE_SPECIAL" as EffectType, value: "fires-burn" }],
      },
    ] as FeatureInput[],
  },
  {
    slug: "goliath-frost",
    name: "Frost Giant Ancestry",
    features: [
      {
        name: "Frost's Chill",
        description: "When you hit with an attack, deal an extra 1d6 Cold damage and reduce target Speed by 10 feet until start of your next turn. Uses = PB per Long Rest.",
        effects: [{ type: "FEATURE_SPECIAL" as EffectType, value: "frosts-chill" }],
      },
    ] as FeatureInput[],
  },
  {
    slug: "goliath-hill",
    name: "Hill Giant Ancestry",
    features: [
      {
        name: "Hill's Tumble",
        description: "When you hit a Large or smaller creature with an attack, you can give it the Prone condition. Uses = PB per Long Rest.",
        effects: [{ type: "FEATURE_SPECIAL" as EffectType, value: "hills-tumble" }],
      },
    ] as FeatureInput[],
  },
  {
    slug: "goliath-stone",
    name: "Stone Giant Ancestry",
    features: [
      {
        name: "Stone's Endurance",
        description: "When you take damage, use your Reaction to roll a d12, add your CON modifier, and reduce the damage by the total. Uses = PB per Long Rest.",
        effects: [{ type: "FEATURE_SPECIAL" as EffectType, value: "stones-endurance" }],
      },
    ] as FeatureInput[],
  },
];

// ─── HALFLING ───────────────────────────────────────────────────────────────

const HALFLING_FEATURES: FeatureInput[] = [
  {
    name: "Brave",
    description: "You have Advantage on saving throws you make to avoid or end the Frightened condition.",
    effects: [{ type: "ADVANTAGE_ON", value: "Saving throws to avoid or end the Frightened condition" }],
  },
  {
    name: "Halfling Nimbleness",
    description: "You can move through the space of any creature larger than you, but you can't stop in the same space.",
    effects: [{ type: "FEATURE_SPECIAL", value: "halfling-nimbleness" }],
  },
  {
    name: "Luck",
    description: "When you roll a 1 on the d20 of a D20 Test, you can reroll the die and must use the new roll.",
    effects: [{ type: "FEATURE_SPECIAL", value: "luck" }],
  },
  {
    name: "Naturally Stealthy",
    description: "You can take the Hide action even when obscured only by a creature at least one size larger than you.",
    effects: [{ type: "FEATURE_SPECIAL", value: "naturally-stealthy" }],
  },
];

// ─── HUMAN ──────────────────────────────────────────────────────────────────

const HUMAN_FEATURES: FeatureInput[] = [
  {
    name: "Resourceful",
    description: "You gain Heroic Inspiration whenever you finish a Long Rest.",
    effects: [{ type: "FEATURE_SPECIAL", value: "resourceful" }],
  },
  {
    name: "Skillful",
    description: "You gain proficiency in one skill of your choice.",
    isChoice: true,
    choiceCount: 1,
    effects: [{ type: "FEATURE_SPECIAL", value: "skillful-skill-choice" }],
  },
  {
    name: "Versatile",
    description: "You gain the Alert, Crafter, or Tough feat, or another Origin feat of your DM's choice.",
    isChoice: true,
    choiceCount: 1,
    effects: [{ type: "FEATURE_SPECIAL", value: "versatile-origin-feat" }],
  },
];

// ─── ORC ────────────────────────────────────────────────────────────────────

const ORC_FEATURES: FeatureInput[] = [
  {
    name: "Adrenaline Rush",
    description:
      "You can take the Dash action as a Bonus Action. When you do, gain Temporary HP equal to your Proficiency Bonus. Uses = PB per Long Rest.",
    effects: [{ type: "FEATURE_SPECIAL", value: "adrenaline-rush" }],
  },
  {
    name: "Darkvision",
    description: "You have Darkvision with a range of 120 feet.",
    effects: [{ type: "DARKVISION", value: "120" }],
  },
  {
    name: "Relentless Endurance",
    description:
      "When you are reduced to 0 Hit Points but not killed outright, you can drop to 1 Hit Point instead. Once per Long Rest.",
    effects: [{ type: "FEATURE_SPECIAL", value: "relentless-endurance" }],
  },
];

// ─── TIEFLING ───────────────────────────────────────────────────────────────

const TIEFLING_FEATURES: FeatureInput[] = [
  {
    name: "Darkvision",
    description: "You have Darkvision with a range of 60 feet.",
    effects: [{ type: "DARKVISION", value: "60" }],
  },
  {
    name: "Otherworldly Presence",
    description: "You know the Thaumaturgy cantrip. Charisma is your spellcasting ability for it.",
    effects: [{ type: "SPELL_GRANT", value: "thaumaturgy", castingAbility: "CHA" }],
  },
  {
    name: "Fiendish Legacy",
    description: "Choose one legacy: Abyssal, Chthonic, or Infernal. It grants Resistance and spells.",
    isChoice: true,
    choiceCount: 1,
    effects: [{ type: "FEATURE_SPECIAL", value: "fiendish-legacy" }],
  },
];

const TIEFLING_SUBSPECIES = [
  {
    slug: "tiefling-abyssal",
    name: "Abyssal Legacy",
    features: [
      {
        name: "Abyssal Legacy: Resistance",
        description: "You have Resistance to Poison damage.",
        effects: [{ type: "RESISTANCE" as EffectType, value: "POISON" }],
      },
      {
        name: "Abyssal Legacy: Poison Spray",
        description: "You know the Poison Spray cantrip. Charisma is your spellcasting ability.",
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "poison-spray", castingAbility: "CHA" as AbilityScore }],
      },
      {
        name: "Abyssal Legacy: Ray of Sickness",
        description: "Starting at 3rd level, cast Ray of Sickness once per Long Rest. Charisma is your spellcasting ability.",
        gainedAtLevel: 3,
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "ray-of-sickness", castingAbility: "CHA" as AbilityScore, requiredLevel: 3 }],
      },
      {
        name: "Abyssal Legacy: Hold Person",
        description: "Starting at 5th level, cast Hold Person once per Long Rest. Charisma is your spellcasting ability.",
        gainedAtLevel: 5,
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "hold-person", castingAbility: "CHA" as AbilityScore, requiredLevel: 5 }],
      },
    ] as FeatureInput[],
  },
  {
    slug: "tiefling-chthonic",
    name: "Chthonic Legacy",
    features: [
      {
        name: "Chthonic Legacy: Resistance",
        description: "You have Resistance to Necrotic damage.",
        effects: [{ type: "RESISTANCE" as EffectType, value: "NECROTIC" }],
      },
      {
        name: "Chthonic Legacy: Chill Touch",
        description: "You know the Chill Touch cantrip. Charisma is your spellcasting ability.",
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "chill-touch", castingAbility: "CHA" as AbilityScore }],
      },
      {
        name: "Chthonic Legacy: False Life",
        description: "Starting at 3rd level, cast False Life (2nd-level) once per Long Rest. Charisma is your spellcasting ability.",
        gainedAtLevel: 3,
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "false-life", castingAbility: "CHA" as AbilityScore, requiredLevel: 3 }],
      },
      {
        name: "Chthonic Legacy: Ray of Enfeeblement",
        description: "Starting at 5th level, cast Ray of Enfeeblement once per Long Rest. Charisma is your spellcasting ability.",
        gainedAtLevel: 5,
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "ray-of-enfeeblement", castingAbility: "CHA" as AbilityScore, requiredLevel: 5 }],
      },
    ] as FeatureInput[],
  },
  {
    slug: "tiefling-infernal",
    name: "Infernal Legacy",
    features: [
      {
        name: "Infernal Legacy: Resistance",
        description: "You have Resistance to Fire damage.",
        effects: [{ type: "RESISTANCE" as EffectType, value: "FIRE" }],
      },
      {
        name: "Infernal Legacy: Fire Bolt",
        description: "You know the Fire Bolt cantrip. Charisma is your spellcasting ability.",
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "fire-bolt", castingAbility: "CHA" as AbilityScore }],
      },
      {
        name: "Infernal Legacy: Hellish Rebuke",
        description: "Starting at 3rd level, cast Hellish Rebuke (2nd-level) once per Long Rest. Charisma is your spellcasting ability.",
        gainedAtLevel: 3,
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "hellish-rebuke", castingAbility: "CHA" as AbilityScore, requiredLevel: 3 }],
      },
      {
        name: "Infernal Legacy: Darkness",
        description: "Starting at 5th level, cast Darkness once per Long Rest. Charisma is your spellcasting ability.",
        gainedAtLevel: 5,
        effects: [{ type: "SPELL_GRANT" as EffectType, value: "darkness", castingAbility: "CHA" as AbilityScore, requiredLevel: 5 }],
      },
    ] as FeatureInput[],
  },
];

// ─── SEED ────────────────────────────────────────────────────────────────────

export async function seed2024Species() {
  console.log("  → Species (2024 PHB)…");

  // Clean up in FK order
  await prisma.featureEffect.deleteMany({ where: { speciesFeature: { isNot: null } } });
  await prisma.speciesFeature.deleteMany({});
  await prisma.subspecies.deleteMany({});
  await prisma.species.deleteMany({});

  // ── AASIMAR ───────────────────────────────────────────────────────────────
  {
    const s = await prisma.species.create({
      data: {
        slug: "aasimar",
        name: "Aasimar",
        description:
          "Whether descended from a celestial being or infused with heavenly power, Aasimar carry a spark of the Upper Planes. Blessed with supernatural beauty, they can grow spectral wings and channel celestial power.",
        flavorText: "Aasimar are often touched by the divine, guided by celestial visions.",
        sizes: JSON.stringify(["MEDIUM", "SMALL"]),
        walkSpeed: 30,
        darkvision: 60,
      },
    });
    await createFeatures(AASIMAR_FEATURES, { speciesId: s.id });
    for (const sub of AASIMAR_SUBSPECIES) {
      const created = await prisma.subspecies.create({
        data: { slug: sub.slug, name: sub.name, parentSpeciesId: s.id },
      });
      await createFeatures(sub.features, { subspeciesId: created.id });
    }
  }

  // ── DRAGONBORN ────────────────────────────────────────────────────────────
  {
    const s = await prisma.species.create({
      data: {
        slug: "dragonborn",
        name: "Dragonborn",
        description:
          "Dragonborn look like dragons standing erect in humanoid form, though they lack wings and a tail. Descended from dragons or infused with draconic power, they breathe elemental energy and channel the enduring might of dragonkind.",
        flavorText: "Dragonborn feel the pull of their draconic heritage as a source of pride and power.",
        sizes: JSON.stringify(["MEDIUM"]),
        walkSpeed: 30,
        darkvision: 60,
      },
    });
    await createFeatures(DRAGONBORN_FEATURES, { speciesId: s.id });
    for (const ancestry of DRAGON_ANCESTRIES) {
      const created = await prisma.subspecies.create({
        data: {
          slug: ancestry.slug,
          name: `${ancestry.name} Dragonborn`,
          parentSpeciesId: s.id,
        },
      });
      await createFeatures(
        [
          {
            name: `Draconic Ancestry: ${ancestry.name}`,
            description: `Your draconic lineage is ${ancestry.name}. Your Breath Weapon deals ${ancestry.damageType.charAt(0) + ancestry.damageType.slice(1).toLowerCase()} damage. You also have Resistance to that damage type.`,
            effects: [
              { type: "RESISTANCE", value: ancestry.damageType },
              { type: "FEATURE_SPECIAL", value: `draconic-ancestry-${ancestry.damageType.toLowerCase()}` },
            ],
          },
        ],
        { subspeciesId: created.id }
      );
    }
  }

  // ── DWARF ─────────────────────────────────────────────────────────────────
  {
    const s = await prisma.species.create({
      data: {
        slug: "dwarf",
        name: "Dwarf",
        description:
          "Dwarves are solid, stocky folk known for their toughness and determination. Created by the god Moradin, they have an ancient bond with stone and metal.",
        flavorText: "Dwarves prize clan loyalty, tradition, and hard work above all else.",
        sizes: JSON.stringify(["MEDIUM"]),
        walkSpeed: 30,
        darkvision: 120,
      },
    });
    await createFeatures(DWARF_FEATURES, { speciesId: s.id });
  }

  // ── ELF ───────────────────────────────────────────────────────────────────
  {
    const s = await prisma.species.create({
      data: {
        slug: "elf",
        name: "Elf",
        description:
          "Elves are a magical people of otherworldly grace, living in places of ethereal beauty, in ancient forests or silvery spires glittering with faerie light. They love nature, magic, art, music, and poetry.",
        flavorText: "Elves enter a 4-hour meditative trance instead of sleeping and can live over 750 years.",
        sizes: JSON.stringify(["MEDIUM"]),
        walkSpeed: 30,
        darkvision: 60,
      },
    });
    await createFeatures(ELF_FEATURES, { speciesId: s.id });
    for (const sub of ELF_SUBSPECIES) {
      const extraWalkSpeed = (sub as { extraWalkSpeed?: number }).extraWalkSpeed ?? undefined;
      const extraDarkvision = sub.extraDarkvision > 0 ? sub.extraDarkvision : undefined;
      const created = await prisma.subspecies.create({
        data: {
          slug: sub.slug,
          name: sub.name,
          parentSpeciesId: s.id,
          ...(extraDarkvision !== undefined ? { extraDarkvision } : {}),
          ...(extraWalkSpeed !== undefined ? { extraWalkSpeed } : {}),
        },
      });
      await createFeatures(sub.features, { subspeciesId: created.id });
    }
  }

  // ── GNOME ─────────────────────────────────────────────────────────────────
  {
    const s = await prisma.species.create({
      data: {
        slug: "gnome",
        name: "Gnome",
        description:
          "Gnomes are small folk, inquisitive and inventive, with an inexhaustible capacity for excitement. A gnome's energy and enthusiasm for living shines through every inch of their tiny body.",
        flavorText: "Gnomes can live 350–500 years. Their curiosity and love of puzzles is legendary.",
        sizes: JSON.stringify(["SMALL"]),
        walkSpeed: 30,
        darkvision: 60,
      },
    });
    await createFeatures(GNOME_FEATURES, { speciesId: s.id });
    for (const sub of GNOME_SUBSPECIES) {
      const created = await prisma.subspecies.create({
        data: { slug: sub.slug, name: sub.name, parentSpeciesId: s.id },
      });
      await createFeatures(sub.features, { subspeciesId: created.id });
    }
  }

  // ── GOLIATH ───────────────────────────────────────────────────────────────
  {
    const s = await prisma.species.create({
      data: {
        slug: "goliath",
        name: "Goliath",
        description:
          "Goliaths are massive beings who dwell in the highest mountain reaches. Their bodies look carved from mountain stone and they push themselves to the pinnacle of physical fitness.",
        flavorText: "Every goliath has three names: a birth name, a nickname from the tribal chief, and a clan name.",
        sizes: JSON.stringify(["MEDIUM"]),
        walkSpeed: 35,
      },
    });
    await createFeatures(GOLIATH_FEATURES, { speciesId: s.id });
    for (const sub of GOLIATH_SUBSPECIES) {
      const created = await prisma.subspecies.create({
        data: { slug: sub.slug, name: sub.name, parentSpeciesId: s.id },
      });
      await createFeatures(sub.features, { subspeciesId: created.id });
    }
  }

  // ── HALFLING ──────────────────────────────────────────────────────────────
  {
    const s = await prisma.species.create({
      data: {
        slug: "halfling",
        name: "Halfling",
        description:
          "Halflings are small, nimble folk who often go unnoticed by larger races. Despite their small stature they are good-natured and quick-witted, valuing comfort, home, and family.",
        flavorText: "Halflings live around 150 years and have an unusual knack for finding themselves in fortunate situations.",
        sizes: JSON.stringify(["SMALL"]),
        walkSpeed: 30,
      },
    });
    await createFeatures(HALFLING_FEATURES, { speciesId: s.id });
  }

  // ── HUMAN ─────────────────────────────────────────────────────────────────
  {
    const s = await prisma.species.create({
      data: {
        slug: "human",
        name: "Human",
        description:
          "Humans are the most adaptable and ambitious people among the common races. Whatever drives them, humans are the innovators, the achievers, and the pioneers of the worlds.",
        flavorText: "Humans have a knack for survival and a diversity of cultures that makes them the most widespread species.",
        sizes: JSON.stringify(["MEDIUM", "SMALL"]),
        walkSpeed: 30,
      },
    });
    await createFeatures(HUMAN_FEATURES, { speciesId: s.id });
  }

  // ── ORC ───────────────────────────────────────────────────────────────────
  {
    const s = await prisma.species.create({
      data: {
        slug: "orc",
        name: "Orc",
        description:
          "Orcs trace their creation to Gruumsh, a one-eyed god of slaughter and conquest. Driven by powerful emotions, many orcs have shed violent traditions and blended into diverse societies throughout the multiverse.",
        flavorText: "Orcs' tusks and green or gray skin mark them as descendants of Gruumsh's creation.",
        sizes: JSON.stringify(["MEDIUM"]),
        walkSpeed: 30,
        darkvision: 120,
      },
    });
    await createFeatures(ORC_FEATURES, { speciesId: s.id });
  }

  // ── TIEFLING ──────────────────────────────────────────────────────────────
  {
    const s = await prisma.species.create({
      data: {
        slug: "tiefling",
        name: "Tiefling",
        description:
          "To be greeted with stares and whispers, to suffer violence and insult on the street, to see mistrust and fear in every eye: this is the lot of the tiefling. Derived from human bloodlines, their infernal heritage manifests in fiendish features.",
        flavorText: "Tieflings subsist in small minorities found mostly in human cities, often claiming a proud, defiant outlook.",
        sizes: JSON.stringify(["MEDIUM", "SMALL"]),
        walkSpeed: 30,
        darkvision: 60,
      },
    });
    await createFeatures(TIEFLING_FEATURES, { speciesId: s.id });
    for (const sub of TIEFLING_SUBSPECIES) {
      const created = await prisma.subspecies.create({
        data: { slug: sub.slug, name: sub.name, parentSpeciesId: s.id },
      });
      await createFeatures(sub.features, { subspeciesId: created.id });
    }
  }

  const count = await prisma.species.count();
  console.log(`     ✓ ${count} species (2024 PHB)`);
}
