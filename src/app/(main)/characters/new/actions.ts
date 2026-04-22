"use server";

import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import type { Alignment, Class, Species, Background } from "@/generated/prisma/client";

function toSlug(name: string) {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export async function createNewClass(input: {
  name: string;
  description: string;
  hitDie: number;
}): Promise<Class> {
  return prisma.class.create({
    data: {
      slug: toSlug(input.name),
      name: input.name.trim(),
      description: input.description.trim(),
      hitDie: input.hitDie,
    },
  });
}

export async function createNewSpecies(input: {
  name: string;
  description: string;
  walkSpeed: number;
}): Promise<Species> {
  return prisma.species.create({
    data: {
      slug: toSlug(input.name),
      name: input.name.trim(),
      description: input.description.trim(),
      walkSpeed: input.walkSpeed,
    },
  });
}

export async function createNewBackground(input: {
  name: string;
  description: string;
}): Promise<Background> {
  return prisma.background.create({
    data: {
      slug: toSlug(input.name),
      name: input.name.trim(),
      description: input.description.trim(),
    },
  });
}

export async function deleteCharacter(id: string) {
  await prisma.character.delete({ where: { id } });
  redirect("/dashboard");
}

export type CreateCharacterInput = {
  name: string;
  alignment?: Alignment;
  speciesId?: string;
  subspeciesId?: string;
  backgroundId?: string;
  languageSlugs?: string[];
  speciesAsiChoices?: Record<string, number>;
  baseStr: number;
  baseDex: number;
  baseCon: number;
  baseInt: number;
  baseWis: number;
  baseCha: number;
  classId: string;
  classLevel: number;
};

export async function createCharacter(input: CreateCharacterInput) {
  const character = await prisma.character.create({
    data: {
      name: input.name,
      alignment: input.alignment ?? null,
      speciesId: input.speciesId ?? null,
      subspeciesId: input.subspeciesId ?? null,
      backgroundId: input.backgroundId ?? null,
      baseStr: input.baseStr,
      baseDex: input.baseDex,
      baseCon: input.baseCon,
      baseInt: input.baseInt,
      baseWis: input.baseWis,
      baseCha: input.baseCha,
      speciesAsiChoices: input.speciesAsiChoices
        ? JSON.stringify(input.speciesAsiChoices)
        : null,
      languages: input.languageSlugs?.length
        ? { connect: input.languageSlugs.map((slug) => ({ slug })) }
        : undefined,
      classes: {
        create: {
          classId: input.classId,
          level: input.classLevel,
          classOrder: 1,
        },
      },
    },
  });

  redirect(`/characters/${character.id}`);
}
