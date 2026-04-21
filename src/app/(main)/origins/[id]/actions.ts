"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateBackground(
  id: string,
  data: {
    name: string;
    description: string;
    skillProficiencies: string[];
    toolProficiency: string;
    languages: string;
    equipment: string;
  }
) {
  await prisma.background.update({
    where: { id },
    data: {
      name: data.name.trim(),
      description: data.description.trim(),
      skillProficiencies: JSON.stringify(data.skillProficiencies),
      toolProficiency: data.toolProficiency.trim() || null,
      languages: data.languages.trim() || null,
      equipment: data.equipment.trim() || null,
    },
  });
  revalidatePath(`/origins/${id}`);
  revalidatePath("/origins");
}
