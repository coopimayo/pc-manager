import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft } from "lucide-react";
import { RaceForm } from "./race-form";
import { SpeciesFeatureManager } from "./species-feature-manager";
import { SubraceManager } from "./subrace-manager";
import { DeleteRaceButton } from "./delete-button";

export const dynamic = "force-dynamic";

export default async function RacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [species, allLanguages] = await Promise.all([
    prisma.species.findUnique({
      where: { id },
      include: {
        languages: true,
        features: { where: { speciesId: { not: null } }, orderBy: [{ gainedAtLevel: "asc" }, { name: "asc" }] },
        subspecies: {
          include: { features: { orderBy: [{ gainedAtLevel: "asc" }, { name: "asc" }] } },
          orderBy: { name: "asc" },
        },
      },
    }),
    prisma.language.findMany({ orderBy: [{ isExotic: "asc" }, { name: "asc" }] }),
  ]);
  if (!species) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/races" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="text-2xl font-bold">{species.name}</h1>
        </div>
        <DeleteRaceButton id={species.id} name={species.name} />
      </div>

      <Card>
        <CardContent className="pt-6">
          <RaceForm species={species} allLanguages={allLanguages} />
        </CardContent>
      </Card>

      <Separator />

      <SpeciesFeatureManager speciesId={species.id} initialFeatures={species.features} />

      <Separator />

      <SubraceManager speciesId={species.id} initialSubraces={species.subspecies} />
    </div>
  );
}
