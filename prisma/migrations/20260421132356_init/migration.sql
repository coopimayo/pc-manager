-- CreateTable
CREATE TABLE "feature_effects" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "castingAbility" TEXT,
    "requiredLevel" INTEGER NOT NULL DEFAULT 1,
    "notes" TEXT,
    "speciesFeatureId" TEXT,
    "classFeatureId" TEXT,
    "featId" TEXT,
    CONSTRAINT "feature_effects_speciesFeatureId_fkey" FOREIGN KEY ("speciesFeatureId") REFERENCES "species_features" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "feature_effects_classFeatureId_fkey" FOREIGN KEY ("classFeatureId") REFERENCES "class_features" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "feature_effects_featId_fkey" FOREIGN KEY ("featId") REFERENCES "feats" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "species" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "flavorText" TEXT,
    "creatureTypes" TEXT NOT NULL DEFAULT '["HUMANOID"]',
    "sizes" TEXT NOT NULL DEFAULT '["MEDIUM"]',
    "walkSpeed" INTEGER NOT NULL DEFAULT 30,
    "flySpeed" INTEGER,
    "swimSpeed" INTEGER,
    "climbSpeed" INTEGER,
    "burrowSpeed" INTEGER,
    "darkvision" INTEGER
);

-- CreateTable
CREATE TABLE "subspecies" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "parentSpeciesId" TEXT NOT NULL,
    "extraWalkSpeed" INTEGER,
    "extraFlySpeed" INTEGER,
    "extraDarkvision" INTEGER,
    CONSTRAINT "subspecies_parentSpeciesId_fkey" FOREIGN KEY ("parentSpeciesId") REFERENCES "species" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "species_features" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "speciesId" TEXT,
    "subspeciesId" TEXT,
    "gainedAtLevel" INTEGER NOT NULL DEFAULT 1,
    "isChoice" BOOLEAN NOT NULL DEFAULT false,
    "choiceCount" INTEGER,
    CONSTRAINT "species_features_speciesId_fkey" FOREIGN KEY ("speciesId") REFERENCES "species" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "species_features_subspeciesId_fkey" FOREIGN KEY ("subspeciesId") REFERENCES "subspecies" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "backgrounds" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "flavorText" TEXT,
    "skillProficiencies" TEXT NOT NULL DEFAULT '[]',
    "toolProficiency" TEXT,
    "abilityScorePool" TEXT NOT NULL DEFAULT '[]',
    "originFeatSlug" TEXT,
    "personalityTraits" TEXT NOT NULL DEFAULT '[]',
    "ideals" TEXT NOT NULL DEFAULT '[]',
    "bonds" TEXT NOT NULL DEFAULT '[]',
    "flaws" TEXT NOT NULL DEFAULT '[]',
    CONSTRAINT "backgrounds_originFeatSlug_fkey" FOREIGN KEY ("originFeatSlug") REFERENCES "feats" ("slug") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "classes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "flavorText" TEXT,
    "hitDie" INTEGER NOT NULL,
    "armorProficiencies" TEXT NOT NULL DEFAULT '[]',
    "weaponProficiencies" TEXT NOT NULL DEFAULT '[]',
    "toolProficiencies" TEXT NOT NULL DEFAULT '[]',
    "savingThrows" TEXT NOT NULL DEFAULT '[]',
    "skillChoiceCount" INTEGER NOT NULL DEFAULT 2,
    "skillChoicePool" TEXT NOT NULL DEFAULT '[]',
    "spellcastingType" TEXT NOT NULL DEFAULT 'NONE',
    "spellcastingAbility" TEXT,
    "multiclassPrerequisites" TEXT
);

-- CreateTable
CREATE TABLE "subclasses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "flavorText" TEXT,
    "classId" TEXT NOT NULL,
    "choiceLevel" INTEGER NOT NULL DEFAULT 3,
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
    "choiceCount" INTEGER,
    "choiceType" TEXT,
    CONSTRAINT "class_features_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "class_features_subclassId_fkey" FOREIGN KEY ("subclassId") REFERENCES "subclasses" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "feats" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'GENERAL',
    "prerequisites" TEXT,
    "isRepeatable" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "spells" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "level" INTEGER NOT NULL,
    "school" TEXT NOT NULL,
    "castingTime" TEXT NOT NULL,
    "range" TEXT NOT NULL,
    "components" TEXT NOT NULL DEFAULT '[]',
    "materials" TEXT,
    "duration" TEXT NOT NULL,
    "ritual" BOOLEAN NOT NULL DEFAULT false,
    "concentration" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT NOT NULL,
    "atHigherLevels" TEXT,
    "damageType" TEXT,
    "savingThrow" TEXT,
    "isAttackRoll" BOOLEAN NOT NULL DEFAULT false,
    "classAccess" TEXT NOT NULL DEFAULT '[]'
);

-- CreateTable
CREATE TABLE "characters" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "speciesId" TEXT,
    "subspeciesId" TEXT,
    "backgroundId" TEXT,
    "backgroundAsiChoices" TEXT,
    "baseStr" INTEGER NOT NULL DEFAULT 8,
    "baseDex" INTEGER NOT NULL DEFAULT 8,
    "baseCon" INTEGER NOT NULL DEFAULT 8,
    "baseInt" INTEGER NOT NULL DEFAULT 8,
    "baseWis" INTEGER NOT NULL DEFAULT 8,
    "baseCha" INTEGER NOT NULL DEFAULT 8,
    "alignment" TEXT,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "inspiration" BOOLEAN NOT NULL DEFAULT false,
    "currentHp" INTEGER NOT NULL DEFAULT 0,
    "maxHpOverride" INTEGER,
    "tempHp" INTEGER NOT NULL DEFAULT 0,
    "deathSaveSuccesses" INTEGER NOT NULL DEFAULT 0,
    "deathSaveFailures" INTEGER NOT NULL DEFAULT 0,
    "initiativeBonus" INTEGER NOT NULL DEFAULT 0,
    "speedOverride" INTEGER,
    "armorClassBonus" INTEGER NOT NULL DEFAULT 0,
    "exhaustionLevel" INTEGER NOT NULL DEFAULT 0,
    "activeConditions" TEXT NOT NULL DEFAULT '[]',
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
    "cp" INTEGER NOT NULL DEFAULT 0,
    "sp" INTEGER NOT NULL DEFAULT 0,
    "ep" INTEGER NOT NULL DEFAULT 0,
    "gp" INTEGER NOT NULL DEFAULT 0,
    "pp" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "characters_speciesId_fkey" FOREIGN KEY ("speciesId") REFERENCES "species" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "characters_subspeciesId_fkey" FOREIGN KEY ("subspeciesId") REFERENCES "subspecies" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "characters_backgroundId_fkey" FOREIGN KEY ("backgroundId") REFERENCES "backgrounds" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "character_classes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "subclassId" TEXT,
    "level" INTEGER NOT NULL,
    "classOrder" INTEGER NOT NULL DEFAULT 1,
    "hpRolls" TEXT NOT NULL DEFAULT '[]',
    CONSTRAINT "character_classes_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "character_classes_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "character_classes_subclassId_fkey" FOREIGN KEY ("subclassId") REFERENCES "subclasses" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "character_skills" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "skill" TEXT NOT NULL,
    "level" TEXT NOT NULL DEFAULT 'NONE',
    CONSTRAINT "character_skills_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "character_feats" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "featId" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "acquiredAtLevel" INTEGER NOT NULL,
    "asiChoices" TEXT,
    CONSTRAINT "character_feats_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "character_feats_featId_fkey" FOREIGN KEY ("featId") REFERENCES "feats" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "character_spells" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "spellId" TEXT NOT NULL,
    "classSlug" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'KNOWN',
    CONSTRAINT "character_spells_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "character_spells_spellId_fkey" FOREIGN KEY ("spellId") REFERENCES "spells" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "feature_effects_speciesFeatureId_idx" ON "feature_effects"("speciesFeatureId");

-- CreateIndex
CREATE INDEX "feature_effects_classFeatureId_idx" ON "feature_effects"("classFeatureId");

-- CreateIndex
CREATE INDEX "feature_effects_featId_idx" ON "feature_effects"("featId");

-- CreateIndex
CREATE UNIQUE INDEX "species_slug_key" ON "species"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "subspecies_slug_key" ON "subspecies"("slug");

-- CreateIndex
CREATE INDEX "species_features_speciesId_idx" ON "species_features"("speciesId");

-- CreateIndex
CREATE INDEX "species_features_subspeciesId_idx" ON "species_features"("subspeciesId");

-- CreateIndex
CREATE UNIQUE INDEX "backgrounds_slug_key" ON "backgrounds"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "classes_slug_key" ON "classes"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "subclasses_slug_key" ON "subclasses"("slug");

-- CreateIndex
CREATE INDEX "class_features_classId_level_idx" ON "class_features"("classId", "level");

-- CreateIndex
CREATE INDEX "class_features_subclassId_level_idx" ON "class_features"("subclassId", "level");

-- CreateIndex
CREATE UNIQUE INDEX "feats_slug_key" ON "feats"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "spells_slug_key" ON "spells"("slug");

-- CreateIndex
CREATE INDEX "spells_level_idx" ON "spells"("level");

-- CreateIndex
CREATE INDEX "spells_school_idx" ON "spells"("school");

-- CreateIndex
CREATE INDEX "character_classes_characterId_idx" ON "character_classes"("characterId");

-- CreateIndex
CREATE UNIQUE INDEX "character_classes_characterId_classId_key" ON "character_classes"("characterId", "classId");

-- CreateIndex
CREATE UNIQUE INDEX "character_skills_characterId_skill_key" ON "character_skills"("characterId", "skill");

-- CreateIndex
CREATE INDEX "character_spells_characterId_idx" ON "character_spells"("characterId");

-- CreateIndex
CREATE UNIQUE INDEX "character_spells_characterId_spellId_classSlug_key" ON "character_spells"("characterId", "spellId", "classSlug");
