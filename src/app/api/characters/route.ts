import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const characters = await prisma.character.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      classes: { include: { class: true } },
      species: true,
    },
  });
  return NextResponse.json(characters);
}

export async function POST(req: Request) {
  const body = await req.json();
  const character = await prisma.character.create({
    data: body,
    include: {
      classes: { include: { class: true } },
      species: true,
    },
  });
  return NextResponse.json(character, { status: 201 });
}
