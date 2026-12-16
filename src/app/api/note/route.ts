import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const sql = neon(process.env.DATABASE_URL!);

// Obtener el texto compartido
export async function GET() {
  try {
    const rows = await sql`
      SELECT content, updated_at
      FROM shared_note
      WHERE id = 1
    `;

    return Response.json(rows[0] ?? { content: "" });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Error al obtener el texto" },
      { status: 500 }
    );
  }
}

// Guardar el texto compartido
export async function PUT(request: Request) {
  try {
    const body = await request.json();

    if (typeof body.content !== "string" || body.content.length > 100000) {
      return Response.json(
        { error: "Texto no válido" },
        { status: 400 }
      );
    }

    const rows = await sql`
      INSERT INTO shared_note (id, content)
      VALUES (1, ${body.content})
      ON CONFLICT (id)
      DO UPDATE SET
        content = EXCLUDED.content,
        updated_at = NOW()
      RETURNING content, updated_at
    `;

    return Response.json(rows[0]);
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Error al guardar el texto" },
      { status: 500 }
    );
  }
}
