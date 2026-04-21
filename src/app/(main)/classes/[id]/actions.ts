"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { ClassFeature } from "@/generated/prisma/client";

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
