"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updateBackground(
  id: string,
  data: {
    name: string;
    description: string;
    skillProficiencies: string[];
    toolIds: string[];
    languageCount: 0 | 1 | 2;
    equipment: string;
  }
) {
  await prisma.$transaction([
    prisma.background.update({
      where: { id },
      data: {
        name: data.name.trim(),
        description: data.description.trim(),
        skillProficiencies: JSON.stringify(data.skillProficiencies),
        languageCount: data.languageCount,
        equipment: data.equipment.trim() || null,
      },
    }),
    prisma.backgroundToolProficiency.deleteMany({ where: { backgroundId: id } }),
    ...data.toolIds.map((toolId) =>
      prisma.backgroundToolProficiency.create({ data: { backgroundId: id, toolId } })
    ),
  ]);
  revalidatePath(`/origins/${id}`);
  revalidatePath("/origins");
}

export async function deleteBackground(id: string) {
  await prisma.background.delete({ where: { id } });
  redirect("/origins");
}
