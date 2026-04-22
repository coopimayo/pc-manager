"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SpeciesFeature } from "@/generated/prisma/client";

function toSlug(name: string) {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export async function updateSpecies(
  id: string,
  data: {
    name: string;
    description: string;
    walkSpeed: number;
    sizes: string[];
    flexibleAsi: boolean;
    abilityScoreIncreases: Record<string, number>;
    ageDescription: string;
    alignmentDescription: string;
    languageSlugs: string[];
  }
) {
  await prisma.species.update({
    where: { id },
    data: {
      name: data.name.trim(),
      description: data.description.trim(),
      walkSpeed: data.walkSpeed,
      sizes: JSON.stringify(data.sizes),
      flexibleAsi: data.flexibleAsi,
      abilityScoreIncreases: data.flexibleAsi ? "{}" : JSON.stringify(data.abilityScoreIncreases),
      ageDescription: data.ageDescription.trim() || null,
      alignmentDescription: data.alignmentDescription.trim() || null,
      languages: { set: data.languageSlugs.map((slug) => ({ slug })) },
    },
  });
  revalidatePath(`/races/${id}`);
  revalidatePath("/races");
}

export async function addSpeciesFeature(input: {
  speciesId: string;
  name: string;
  description: string;
  gainedAtLevel: number;
}): Promise<SpeciesFeature> {
  const feature = await prisma.speciesFeature.create({
    data: {
      speciesId: input.speciesId,
      name: input.name.trim(),
      description: input.description.trim(),
      gainedAtLevel: input.gainedAtLevel,
    },
  });
  revalidatePath(`/races/${input.speciesId}`);
  return feature;
}

export async function deleteSpeciesFeature(featureId: string, speciesId: string) {
  await prisma.speciesFeature.delete({ where: { id: featureId } });
  revalidatePath(`/races/${speciesId}`);
}

export async function deleteSpecies(id: string) {
  await prisma.species.delete({ where: { id } });
  redirect("/races");
}

export async function addSubrace(
  speciesId: string,
  data: { name: string; description: string; abilityScoreIncrease: Record<string, number> }
) {
  await prisma.subspecies.create({
    data: {
      slug: toSlug(data.name),
      name: data.name.trim(),
      description: data.description.trim() || null,
      parentSpeciesId: speciesId,
      abilityScoreIncrease: JSON.stringify(data.abilityScoreIncrease),
    },
  });
  revalidatePath(`/races/${speciesId}`);
}

export async function deleteSubrace(subraceId: string, speciesId: string) {
  await prisma.subspecies.delete({ where: { id: subraceId } });
  revalidatePath(`/races/${speciesId}`);
}

export async function addSubraceFeature(input: {
  subspeciesId: string;
  speciesId: string;
  name: string;
  description: string;
  gainedAtLevel: number;
}): Promise<SpeciesFeature> {
  const feature = await prisma.speciesFeature.create({
    data: {
      subspeciesId: input.subspeciesId,
      name: input.name.trim(),
      description: input.description.trim(),
      gainedAtLevel: input.gainedAtLevel,
    },
  });
  revalidatePath(`/races/${input.speciesId}`);
  return feature;
}
