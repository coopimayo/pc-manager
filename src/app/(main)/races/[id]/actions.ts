"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateSpecies(
  id: string,
  data: {
    name: string;
    description: string;
    languageSlugs: string[];
  }
) {
  await prisma.species.update({
    where: { id },
    data: {
      name: data.name.trim(),
      description: data.description.trim(),
      languages: { set: data.languageSlugs.map((slug) => ({ slug })) },
    },
  });
  revalidatePath(`/races/${id}`);
  revalidatePath("/races");
}
