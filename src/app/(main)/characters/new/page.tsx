import { prisma } from "@/lib/prisma";
import { CharacterCreateForm } from "./character-form";

export default async function NewCharacterPage() {
  const [species, classes, backgrounds] = await Promise.all([
    prisma.species.findMany({
      where: { isLegacy: false },
      orderBy: { name: "asc" },
    }),
    prisma.class.findMany({
      where: { isLegacy: false },
      orderBy: { name: "asc" },
    }),
    prisma.background.findMany({
      where: { isLegacy: false },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Create New Character</h1>
        <p className="text-sm text-muted-foreground">
          Build your D&amp;D character step by step.
        </p>
      </div>
      <CharacterCreateForm
        species={species}
        classes={classes}
        backgrounds={backgrounds}
      />
    </div>
  );
}
