import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft } from "lucide-react";
import { FeatureManager } from "./feature-manager";

export const dynamic = "force-dynamic";

export default async function ClassPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const cls = await prisma.class.findUnique({
    where: { id },
    include: { features: { where: { subclassId: null }, orderBy: [{ level: "asc" }, { name: "asc" }] } },
  });

  if (!cls) notFound();

  const armorProfs: string[] = JSON.parse(cls.armorProficiencies);
  const weaponProfs: string[] = JSON.parse(cls.weaponProficiencies);
  const toolProfs: string[] = JSON.parse(cls.toolProficiencies);
  const savingThrows: string[] = JSON.parse(cls.savingThrows);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/classes" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{cls.name}</h1>
          <p className="text-sm text-muted-foreground">d{cls.hitDie} hit die</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-4 space-y-3">
          <p className="text-sm">{cls.description}</p>
          {armorProfs.length > 0 || weaponProfs.length > 0 || toolProfs.length > 0 || savingThrows.length > 0 ? (
            <>
              <Separator />
              <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                {savingThrows.length > 0 && (
                  <>
                    <dt className="text-muted-foreground">Saving Throws</dt>
                    <dd>{savingThrows.join(", ")}</dd>
                  </>
                )}
                {armorProfs.length > 0 && (
                  <>
                    <dt className="text-muted-foreground">Armor</dt>
                    <dd>{armorProfs.join(", ")}</dd>
                  </>
                )}
                {weaponProfs.length > 0 && (
                  <>
                    <dt className="text-muted-foreground">Weapons</dt>
                    <dd>{weaponProfs.join(", ")}</dd>
                  </>
                )}
                {toolProfs.length > 0 && (
                  <>
                    <dt className="text-muted-foreground">Tools</dt>
                    <dd>{toolProfs.join(", ")}</dd>
                  </>
                )}
              </dl>
            </>
          ) : null}
        </CardContent>
      </Card>

      <FeatureManager classId={cls.id} initialFeatures={cls.features} />
    </div>
  );
}
