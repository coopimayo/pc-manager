-- CreateTable
CREATE TABLE "species" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "edition" TEXT NOT NULL,
    "abilityScoreIncreases" JSONB,
    "usesBackgroundAsi" BOOLEAN NOT NULL DEFAULT false,
    "sizes" TEXT NOT NULL DEFAULT '["MEDIUM"]',
    "speed" INTEGER NOT NULL DEFAULT 30,
    "swimSpeed" INTEGER,
    "flySpeed" INTEGER,
    "climbSpeed" INTEGER,
    "darkvision" INTEGER,
    "languages" TEXT NOT NULL DEFAULT '[]',
    "description" TEXT NOT NULL,
    "flavorText" TEXT,
    "supersedes" TEXT,
    "isLegacy" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "subspecies" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "edition" TEXT NOT NULL,
    "parentSpeciesId" TEXT NOT NULL,
    "abilityScoreIncreases" JSONB,
    "additionalSpeed" INTEGER,
    "additionalDarkvision" INTEGER,
    "additionalLanguages" TEXT NOT NULL DEFAULT '[]',
    CONSTRAINT "subspecies_parentSpeciesId_fkey" FOREIGN KEY ("parentSpeciesId") REFERENCES "species" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "species_traits" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "speciesId" TEXT,
    "subspeciesId" TEXT,
    "grantsProficiency" TEXT NOT NULL DEFAULT '[]',
    "grantsResistance" TEXT NOT NULL DEFAULT '[]',
    "grantsImmunity" TEXT NOT NULL DEFAULT '[]',
    "grantsAdvantageOn" TEXT NOT NULL DEFAULT '[]',
    "grantsSpellSlug" TEXT,
    "spellCastingAbility" TEXT,
    "replacesTraitId" TEXT,
    CONSTRAINT "species_traits_speciesId_fkey" FOREIGN KEY ("speciesId") REFERENCES "species" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "species_traits_subspeciesId_fkey" FOREIGN KEY ("subspeciesId") REFERENCES "subspecies" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "classes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "edition" TEXT NOT NULL,
    "hitDie" INTEGER NOT NULL,
    "primaryAbilities" TEXT NOT NULL DEFAULT '[]',
    "savingThrows" TEXT NOT NULL DEFAULT '[]',
    "armorProficiencies" TEXT NOT NULL DEFAULT '[]',
    "weaponProficiencies" TEXT NOT NULL DEFAULT '[]',
    "toolProficiencies" TEXT NOT NULL DEFAULT '[]',
    "skillChoiceCount" INTEGER NOT NULL DEFAULT 2,
    "skillChoicePool" TEXT NOT NULL DEFAULT '[]',
    "spellcastingType" TEXT NOT NULL DEFAULT 'NONE',
    "spellcastingAbility" TEXT,
    "spellPreparationMode" TEXT,
    "spellsKnownProgression" TEXT,
    "cantripsKnownProgression" TEXT,
    "ritualCasting" BOOLEAN NOT NULL DEFAULT false,
    "multiclassPrereqs" TEXT,
    "multiclassArmorProf" TEXT NOT NULL DEFAULT '[]',
    "multiclassWeaponProf" TEXT NOT NULL DEFAULT '[]',
    "description" TEXT NOT NULL,
    "flavorText" TEXT,
    "supersedes" TEXT,
    "isLegacy" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "subclasses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "edition" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "choiceLevel" INTEGER NOT NULL,
    "spellcastingAbility" TEXT,
    "expandedSpellSlugs" TEXT NOT NULL DEFAULT '[]',
    "description" TEXT NOT NULL,
    "flavorText" TEXT,
    "supersedes" TEXT,
    "isLegacy" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "subclasses_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "class_features" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "classId" TEXT,
    "subclassId" TEXT,
    "level" INTEGER NOT NULL,
    "isChoice" BOOLEAN NOT NULL DEFAULT false,
    "choiceType" TEXT,
    "choiceCount" INTEGER,
    "grantsProficiency" TEXT NOT NULL DEFAULT '[]',
    "grantsResistance" TEXT NOT NULL DEFAULT '[]',
    "grantsSpellSlug" TEXT,
    "source" TEXT NOT NULL,
    "edition" TEXT NOT NULL,
    "isLegacy" BOOLEAN NOT NULL DEFAULT false,
    "supersedes" TEXT,
    CONSTRAINT "class_features_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "class_features_subclassId_fkey" FOREIGN KEY ("subclassId") REFERENCES "subclasses" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "backgrounds" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "edition" TEXT NOT NULL,
    "skillProficiencies" TEXT NOT NULL DEFAULT '[]',
    "toolProficiencies" TEXT NOT NULL DEFAULT '[]',
    "languageCount" INTEGER NOT NULL DEFAULT 0,
    "startingEquipment" TEXT NOT NULL DEFAULT '[]',
    "startingGold" INTEGER NOT NULL DEFAULT 0,
    "abilityScoreBonuses" TEXT,
    "originFeatSlug" TEXT,
    "feature" TEXT NOT NULL,
    "featureDescription" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "personalityTraits" TEXT NOT NULL DEFAULT '[]',
    "ideals" TEXT NOT NULL DEFAULT '[]',
    "bonds" TEXT NOT NULL DEFAULT '[]',
    "flaws" TEXT NOT NULL DEFAULT '[]',
    "supersedes" TEXT,
    "isLegacy" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "backgrounds_originFeatSlug_fkey" FOREIGN KEY ("originFeatSlug") REFERENCES "feats" ("slug") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "feats" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "edition" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'GENERAL',
    "prerequisites" JSONB,
    "abilityScoreIncrease" TEXT,
    "abilityScoreBonus" INTEGER,
    "isRepeatable" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT NOT NULL,
    "grantsProficiency" TEXT NOT NULL DEFAULT '[]',
    "grantsResistance" TEXT NOT NULL DEFAULT '[]',
    "grantsSpellSlug" TEXT,
    "source2014Slug" TEXT
);

-- CreateTable
CREATE TABLE "spells" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "edition" TEXT NOT NULL,
    "level" INTEGER NOT NULL,
    "school" TEXT NOT NULL,
    "castingTimeValue" INTEGER NOT NULL,
    "castingTimeUnit" TEXT NOT NULL,
    "castingTimeCondition" TEXT,
    "rangeValue" INTEGER,
    "rangeUnit" TEXT,
    "components" TEXT NOT NULL DEFAULT '[]',
    "materialComponent" TEXT,
    "concentrationRequired" BOOLEAN NOT NULL DEFAULT false,
    "ritual" BOOLEAN NOT NULL DEFAULT false,
    "durationValue" INTEGER,
    "durationType" TEXT NOT NULL,
    "durationUnit" TEXT,
    "description" TEXT NOT NULL,
    "atHigherLevels" TEXT,
    "damageType" TEXT,
    "savingThrow" TEXT,
    "isAttackRoll" BOOLEAN NOT NULL DEFAULT false,
    "healingSpell" BOOLEAN NOT NULL DEFAULT false,
    "classesWithAccess" TEXT NOT NULL DEFAULT '[]',
    "revisedFromSlug" TEXT,
    "isLegacy" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "equipment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "edition" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "costGp" REAL,
    "weightLbs" REAL,
    "description" TEXT,
    "weaponType" TEXT,
    "damageDice" TEXT,
    "damageType" TEXT,
    "damageBonus" INTEGER NOT NULL DEFAULT 0,
    "twoHandedDamage" TEXT,
    "properties" TEXT NOT NULL DEFAULT '[]',
    "rangeNormal" INTEGER,
    "rangeLong" INTEGER,
    "weaponMastery" TEXT,
    "armorType" TEXT,
    "armorClass" INTEGER,
    "armorBonus" INTEGER,
    "dexModifier" TEXT,
    "stealthDisadvantage" BOOLEAN NOT NULL DEFAULT false,
    "minStrength" INTEGER
);

-- CreateTable
CREATE TABLE "characters" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "alignment" TEXT,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "inspiration" BOOLEAN NOT NULL DEFAULT false,
    "rulesEdition" TEXT NOT NULL DEFAULT 'EDITION_2014',
    "speciesId" TEXT,
    "subspeciesId" TEXT,
    "backgroundId" TEXT,
    "backgroundAsiChoices" TEXT,
    "baseStr" INTEGER NOT NULL DEFAULT 10,
    "baseDex" INTEGER NOT NULL DEFAULT 10,
    "baseCon" INTEGER NOT NULL DEFAULT 10,
    "baseInt" INTEGER NOT NULL DEFAULT 10,
    "baseWis" INTEGER NOT NULL DEFAULT 10,
    "baseCha" INTEGER NOT NULL DEFAULT 10,
    "abilityScoreMethod" TEXT NOT NULL DEFAULT 'STANDARD_ARRAY',
    "maxHpOverride" INTEGER,
    "currentHp" INTEGER NOT NULL DEFAULT 0,
    "tempHp" INTEGER NOT NULL DEFAULT 0,
    "deathSaveSuccesses" INTEGER NOT NULL DEFAULT 0,
    "deathSaveFailures" INTEGER NOT NULL DEFAULT 0,
    "initiativeBonus" INTEGER NOT NULL DEFAULT 0,
    "speedOverride" INTEGER,
    "armorClassBonus" INTEGER NOT NULL DEFAULT 0,
    "equippedArmorId" TEXT,
    "equippedShieldId" TEXT,
    "activeConditions" TEXT NOT NULL DEFAULT '[]',
    "exhaustionLevel" INTEGER NOT NULL DEFAULT 0,
    "personalityTraits" TEXT,
    "ideals" TEXT,
    "bonds" TEXT,
    "flaws" TEXT,
    "backstory" TEXT,
    "age" TEXT,
    "height" TEXT,
    "weight" TEXT,
    "eyes" TEXT,
    "skin" TEXT,
    "hair" TEXT,
    "appearanceNotes" TEXT,
    "alliesOrganizations" TEXT,
    "additionalFeatures" TEXT,
    "treasure" TEXT,
    "currencyCP" INTEGER NOT NULL DEFAULT 0,
    "currencySP" INTEGER NOT NULL DEFAULT 0,
    "currencyEP" INTEGER NOT NULL DEFAULT 0,
    "currencyGP" INTEGER NOT NULL DEFAULT 0,
    "currencyPP" INTEGER NOT NULL DEFAULT 0,
    "savingThrowProficiencies" TEXT NOT NULL DEFAULT '[]',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "characters_speciesId_fkey" FOREIGN KEY ("speciesId") REFERENCES "species" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "characters_subspeciesId_fkey" FOREIGN KEY ("subspeciesId") REFERENCES "subspecies" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "characters_backgroundId_fkey" FOREIGN KEY ("backgroundId") REFERENCES "backgrounds" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "skill_proficiencies" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "skill" TEXT NOT NULL,
    "level" TEXT NOT NULL DEFAULT 'NONE',
    "source" TEXT,
    CONSTRAINT "skill_proficiencies_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "character_classes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "subclassId" TEXT,
    "level" INTEGER NOT NULL,
    "hpPerLevel" TEXT NOT NULL DEFAULT '[]',
    "chosenFeatures" TEXT NOT NULL DEFAULT '[]',
    "classOrder" INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT "character_classes_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "character_classes_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "character_classes_subclassId_fkey" FOREIGN KEY ("subclassId") REFERENCES "subclasses" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "character_feats" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "featId" TEXT NOT NULL,
    "abiChoices" TEXT,
    "source" TEXT NOT NULL,
    "instanceIndex" INTEGER NOT NULL DEFAULT 0,
    "acquiredAtLevel" INTEGER NOT NULL,
    CONSTRAINT "character_feats_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "character_feats_featId_fkey" FOREIGN KEY ("featId") REFERENCES "feats" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "character_spells" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "spellId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'KNOWN',
    "classSlug" TEXT NOT NULL,
    "learnedFrom" TEXT,
    CONSTRAINT "character_spells_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "character_spells_spellId_fkey" FOREIGN KEY ("spellId") REFERENCES "spells" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "character_spell_slots" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "slotLevel" INTEGER NOT NULL,
    "maximum" INTEGER NOT NULL,
    "used" INTEGER NOT NULL DEFAULT 0,
    "isPactMagic" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "character_spell_slots_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "inventory_items" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "equipmentId" TEXT,
    "customName" TEXT,
    "customDescription" TEXT,
    "customWeightLbs" REAL,
    "customCostGp" REAL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "isEquipped" BOOLEAN NOT NULL DEFAULT false,
    "isAttuned" BOOLEAN NOT NULL DEFAULT false,
    "activeMastery" TEXT,
    "container" TEXT,
    "notes" TEXT,
    CONSTRAINT "inventory_items_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "inventory_items_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES "equipment" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "custom_attacks" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "attackBonus" INTEGER NOT NULL DEFAULT 0,
    "damageDice" TEXT NOT NULL,
    "damageBonus" INTEGER NOT NULL DEFAULT 0,
    "damageType" TEXT,
    "range" TEXT,
    "notes" TEXT,
    CONSTRAINT "custom_attacks_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "level_up_events" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "fromLevel" INTEGER NOT NULL,
    "toLevel" INTEGER NOT NULL,
    "classSlug" TEXT NOT NULL,
    "fromClassLevel" INTEGER NOT NULL,
    "toClassLevel" INTEGER NOT NULL,
    "hpGained" INTEGER NOT NULL,
    "hpMethod" TEXT NOT NULL,
    "choices" JSONB NOT NULL,
    "appliedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "level_up_events_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "species_slug_key" ON "species"("slug");

-- CreateIndex
CREATE INDEX "species_source_idx" ON "species"("source");

-- CreateIndex
CREATE INDEX "species_edition_idx" ON "species"("edition");

-- CreateIndex
CREATE UNIQUE INDEX "subspecies_slug_key" ON "subspecies"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "classes_slug_key" ON "classes"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "subclasses_slug_key" ON "subclasses"("slug");

-- CreateIndex
CREATE INDEX "class_features_classId_level_idx" ON "class_features"("classId", "level");

-- CreateIndex
CREATE INDEX "class_features_subclassId_level_idx" ON "class_features"("subclassId", "level");

-- CreateIndex
CREATE UNIQUE INDEX "class_features_slug_edition_key" ON "class_features"("slug", "edition");

-- CreateIndex
CREATE UNIQUE INDEX "backgrounds_slug_key" ON "backgrounds"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "feats_slug_key" ON "feats"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "spells_slug_key" ON "spells"("slug");

-- CreateIndex
CREATE INDEX "spells_level_idx" ON "spells"("level");

-- CreateIndex
CREATE INDEX "spells_school_idx" ON "spells"("school");

-- CreateIndex
CREATE INDEX "spells_edition_idx" ON "spells"("edition");

-- CreateIndex
CREATE UNIQUE INDEX "equipment_slug_key" ON "equipment"("slug");

-- CreateIndex
CREATE INDEX "equipment_category_idx" ON "equipment"("category");

-- CreateIndex
CREATE UNIQUE INDEX "skill_proficiencies_characterId_skill_key" ON "skill_proficiencies"("characterId", "skill");

-- CreateIndex
CREATE INDEX "character_classes_characterId_idx" ON "character_classes"("characterId");

-- CreateIndex
CREATE UNIQUE INDEX "character_classes_characterId_classId_key" ON "character_classes"("characterId", "classId");

-- CreateIndex
CREATE INDEX "character_spells_characterId_idx" ON "character_spells"("characterId");

-- CreateIndex
CREATE UNIQUE INDEX "character_spells_characterId_spellId_classSlug_key" ON "character_spells"("characterId", "spellId", "classSlug");

-- CreateIndex
CREATE UNIQUE INDEX "character_spell_slots_characterId_slotLevel_isPactMagic_key" ON "character_spell_slots"("characterId", "slotLevel", "isPactMagic");

-- CreateIndex
CREATE INDEX "inventory_items_characterId_idx" ON "inventory_items"("characterId");

-- CreateIndex
CREATE INDEX "level_up_events_characterId_idx" ON "level_up_events"("characterId");
