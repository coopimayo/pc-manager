import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight } from "lucide-react";
import { CreateRaceButton } from "./create-race-button";

export const dynamic = "force-dynamic";

export default async function RacesPage() {
  const species = await prisma.species.findMany({
    orderBy: { name: "asc" },
    include: { languages: true },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Races</h1>
          <p className="text-sm text-muted-foreground">
            Manage species and the languages they grant.
          </p>
        </div>
        <CreateRaceButton />
      </div>

      {species.length === 0 ? (
        <p className="text-sm text-muted-foreground">No races yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {species.map((s) => (
            <Link key={s.id} href={`/races/${s.id}`}>
              <Card className="transition-colors hover:bg-accent/50 h-full">
                <CardContent className="flex items-start justify-between px-6 py-5">
                  <div className="space-y-1">
                    <p className="font-semibold">{s.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {s.languages.length > 0
                        ? s.languages.map((l) => l.name).join(", ")
                        : "No languages"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Speed {s.walkSpeed} ft.
                    </p>
                  </div>
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
