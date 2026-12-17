import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";


export async function GET() {
  try {
    if (!process.env.DATABASE_URL) {
      throw new Error("Falta DATABASE_URL");
    }

    const sql = neon(process.env.DATABASE_URL);

    const rows = await sql`
      SELECT content
      FROM shared_note
      WHERE id = 1
    `;

    return NextResponse.json({
      content: rows[0]?.content ?? "",
    });
  } catch (error) {
    console.error("Error al leer la nota:", error);

    return NextResponse.json(
      { error: "No se pudo leer la nota" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    if (!process.env.DATABASE_URL) {
      throw new Error("Falta DATABASE_URL");
    }

    const body = await request.json();

    if (
      typeof body.content !== "string" ||
      body.content.length > 100000
    ) {
      return NextResponse.json(
        { error: "Contenido no válido" },
        { status: 400 }
      );
    }

    const sql = neon(process.env.DATABASE_URL);

    await sql`
      INSERT INTO shared_note (id, content, updated_at)
      VALUES (1, ${body.content}, NOW())
      ON CONFLICT (id)
      DO UPDATE SET
        content = EXCLUDED.content,
        updated_at = NOW()
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error al guardar la nota:", error);

    return NextResponse.json(
      { error: "No se pudo guardar la nota" },
      { status: 500 }
    );
  }
}
