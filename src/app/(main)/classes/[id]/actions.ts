"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ClassFeature } from "@/generated/prisma/client";

export async function updateClass(
  id: string,
  data: {
    name: string;
    description: string;
    hitDie: number;
    armorProficiencies: string[];
    weaponProficiencies: string[];
    toolIds: string[];
    savingThrows: string[];
    skillChoiceCount: number;
    skillChoicePool: string[];
    spellcastingType: string;
    spellcastingAbility: string | null;
  }
) {
  await prisma.$transaction([
    prisma.class.update({
      where: { id },
      data: {
        name: data.name.trim(),
        description: data.description.trim(),
        hitDie: data.hitDie,
        armorProficiencies: JSON.stringify(data.armorProficiencies),
        weaponProficiencies: JSON.stringify(data.weaponProficiencies),
        savingThrows: JSON.stringify(data.savingThrows),
        skillChoiceCount: data.skillChoiceCount,
        skillChoicePool: JSON.stringify(data.skillChoicePool),
        spellcastingType: data.spellcastingType as never,
        spellcastingAbility: (data.spellcastingAbility ?? null) as never,
      },
    }),
    prisma.classToolProficiency.deleteMany({ where: { classId: id } }),
    ...data.toolIds.map((toolId) =>
      prisma.classToolProficiency.create({ data: { classId: id, toolId } })
    ),
  ]);
  revalidatePath(`/classes/${id}`);
  revalidatePath("/classes");
}

export async function addClassFeature(input: {
  classId: string;
  name: string;
  level: number;
  description: string;
}): Promise<ClassFeature> {
  const slug = `${input.classId}-${input.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}-${input.level}`;
  const feature = await prisma.classFeature.create({
    data: {
      slug,
      classId: input.classId,
      name: input.name.trim(),
      level: input.level,
      description: input.description.trim(),
    },
  });
  revalidatePath(`/classes/${input.classId}`);
  return feature;
}

export async function deleteClassFeature(featureId: string, classId: string) {
  await prisma.classFeature.delete({ where: { id: featureId } });
  revalidatePath(`/classes/${classId}`);
}

export async function deleteClass(id: string) {
  await prisma.class.delete({ where: { id } });
  redirect("/classes");
}
