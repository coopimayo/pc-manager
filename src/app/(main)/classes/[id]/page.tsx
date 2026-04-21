import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft } from "lucide-react";
import { ClassInfoForm } from "./class-form";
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
    include: {
      features: { where: { subclassId: null }, orderBy: [{ level: "asc" }, { name: "asc" }] },
    },
  });

  if (!cls) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/classes" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-2xl font-bold">{cls.name}</h1>
      </div>

      <Card>
        <CardContent className="pt-6">
          <ClassInfoForm cls={cls} />
        </CardContent>
      </Card>

      <Separator />

      <FeatureManager classId={cls.id} initialFeatures={cls.features} />
    </div>
  );
}
