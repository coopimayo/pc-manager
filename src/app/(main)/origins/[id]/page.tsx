import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { BackgroundForm } from "./background-form";
import { DeleteOriginButton } from "./delete-button";

export const dynamic = "force-dynamic";

export default async function OriginPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [background, tools] = await Promise.all([
    prisma.background.findUnique({
      where: { id },
      include: { toolProficiencies: { include: { tool: true } } },
    }),
    prisma.tool.findMany({ orderBy: [{ category: "asc" }, { name: "asc" }] }),
  ]);
  if (!background) notFound();

  const initialToolIds = background.toolProficiencies.map((tp) => tp.toolId);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/origins" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="text-2xl font-bold">{background.name}</h1>
        </div>
        <DeleteOriginButton id={background.id} name={background.name} />
      </div>

      <Card>
        <CardContent className="pt-6">
          <BackgroundForm background={background} tools={tools} initialToolIds={initialToolIds} />
        </CardContent>
      </Card>
    </div>
  );
}
