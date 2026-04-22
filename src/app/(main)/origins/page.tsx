import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight } from "lucide-react";
import { CreateOriginButton } from "./create-origin-button";

export const dynamic = "force-dynamic";

const SKILL_LABELS: Record<string, string> = {
  ACROBATICS: "Acrobatics",
  ANIMAL_HANDLING: "Animal Handling",
  ARCANA: "Arcana",
  ATHLETICS: "Athletics",
  DECEPTION: "Deception",
  HISTORY: "History",
  INSIGHT: "Insight",
  INTIMIDATION: "Intimidation",
  INVESTIGATION: "Investigation",
  MEDICINE: "Medicine",
  NATURE: "Nature",
  PERCEPTION: "Perception",
  PERFORMANCE: "Performance",
  PERSUASION: "Persuasion",
  RELIGION: "Religion",
  SLEIGHT_OF_HAND: "Sleight of Hand",
  STEALTH: "Stealth",
  SURVIVAL: "Survival",
};

export default async function OriginsPage() {
  const backgrounds = await prisma.background.findMany({
    orderBy: { name: "asc" },
    include: { toolProficiencies: { include: { tool: true } } },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Origins</h1>
          <p className="text-sm text-muted-foreground">
            Manage backgrounds and the skills they grant.
          </p>
        </div>
        <CreateOriginButton />
      </div>

      {backgrounds.length === 0 ? (
        <p className="text-sm text-muted-foreground">No origins yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {backgrounds.map((b) => {
            const skills: string[] = JSON.parse(b.skillProficiencies);
            return (
              <Link key={b.id} href={`/origins/${b.id}`}>
                <Card className="transition-colors hover:bg-accent/50 h-full">
                  <CardContent className="flex items-start justify-between px-6 py-5">
                    <div className="space-y-1">
                      <p className="font-semibold">{b.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {skills.length > 0
                          ? skills.map((s) => SKILL_LABELS[s] ?? s).join(", ")
                          : "No skill proficiencies"}
                      </p>
                      {b.toolProficiencies.length > 0 && (
                        <p className="text-xs text-muted-foreground">
                          Tools: {b.toolProficiencies.map((tp) => tp.tool.name).join(", ")}
                        </p>
                      )}
                    </div>
                    <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
