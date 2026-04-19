"use server";

import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import type { Alignment, RulesEdition } from "@/generated/prisma/client";

export async function deleteCharacter(id: string) {
  await prisma.character.delete({ where: { id } });
  redirect("/dashboard");
}

export type CreateCharacterInput = {
  name: string;
  rulesEdition: RulesEdition;
  alignment?: Alignment;
  speciesId?: string;
  backgroundId?: string;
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
      rulesEdition: input.rulesEdition,
      alignment: input.alignment ?? null,
      speciesId: input.speciesId ?? null,
      backgroundId: input.backgroundId ?? null,
      baseStr: input.baseStr,
      baseDex: input.baseDex,
      baseCon: input.baseCon,
      baseInt: input.baseInt,
      baseWis: input.baseWis,
      baseCha: input.baseCha,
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
