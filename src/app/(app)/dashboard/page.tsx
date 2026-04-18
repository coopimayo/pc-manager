import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, Swords } from "lucide-react";
import type { Character, Class, Species } from "@/generated/prisma/client";

export const dynamic = "force-dynamic";

type CharWithRelations = Character & {
  classes: ({ level: number } & { class: Class })[];
  species: Species | null;
};

function totalLevel(classes: { level: number }[]) {
  return classes.reduce((sum, c) => sum + c.level, 0);
}

function classLabel(classes: { level: number; class: Class }[]) {
  return classes.map((c) => `${c.class.name} ${c.level}`).join(" / ");
}

export default async function DashboardPage() {
  const characters = (await prisma.character.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      classes: { include: { class: true } },
      species: true,
    },
  })) as CharWithRelations[];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Characters</h1>
          <p className="text-sm text-muted-foreground">
            {characters.length} character{characters.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button render={<Link href="/characters/new" />} nativeButton={false}>
          <PlusCircle className="mr-2 h-4 w-4" />
          New Character
        </Button>
      </div>

      {characters.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-20 text-center">
          <Swords className="mb-4 h-10 w-10 text-muted-foreground" />
          <h2 className="text-lg font-semibold">No characters yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your first D&amp;D character to get started.
          </p>
          <Button render={<Link href="/characters/new" />} nativeButton={false} className="mt-4">
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Character
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {characters.map((char) => (
            <Link key={char.id} href={`/characters/${char.id}`}>
              <Card className="cursor-pointer transition-shadow hover:shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base leading-tight">
                      {char.name}
                    </CardTitle>
                    {char.classes.length > 0 && (
                      <Badge variant="secondary" className="shrink-0 text-xs">
                        Lvl {totalLevel(char.classes)}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-1 text-sm text-muted-foreground">
                  {char.species && <p>{char.species.name}</p>}
                  {char.classes.length > 0 && (
                    <p>{classLabel(char.classes)}</p>
                  )}
                  <p className="text-xs">
                    {char.rulesEdition === "EDITION_2024"
                      ? "2024 PHB"
                      : "5e (2014)"}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
