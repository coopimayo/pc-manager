"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function levelUpClass(characterClassId: string, characterId: string) {
  await prisma.characterClass.update({
    where: { id: characterClassId },
    data: { level: { increment: 1 } },
  });
  revalidatePath(`/characters/${characterId}`);
}

export async function addClassToCharacter(characterId: string, classId: string) {
  const existing = await prisma.characterClass.findMany({
    where: { characterId },
    select: { classOrder: true },
  });
  const nextOrder = existing.length > 0 ? Math.max(...existing.map((c) => c.classOrder)) + 1 : 1;

  await prisma.characterClass.create({
    data: {
      characterId,
      classId,
      level: 1,
      classOrder: nextOrder,
    },
  });
  revalidatePath(`/characters/${characterId}`);
}
