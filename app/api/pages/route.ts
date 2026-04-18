import { createBioPages } from "@/lib/db";
import { createBioPageBodySchema } from "@/lib/validators/pages";

function getZodErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "issues" in error &&
    Array.isArray((error as { issues?: unknown[] }).issues) &&
    (error as { issues: Array<{ message?: string }> }).issues[0]?.message
  ) {
    return (error as { issues: Array<{ message?: string }> }).issues[0].message as string;
  }

  return "Invalid request payload";
}

function isUniqueConstraintError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const message = error.message.toLowerCase();
  return message.includes("unique") || message.includes("constraint");
}

export async function POST(req: Request) {
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return Response.json(
      { error: "Invalid JSON body", code: "BAD_REQUEST" },
      { status: 400 },
    );
  }

  const parsed = createBioPageBodySchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      { error: getZodErrorMessage(parsed.error), code: "BAD_REQUEST" },
      { status: 400 },
    );
  }

  try {
    const created = await createBioPages({
      username: parsed.data.username,
      links_json: JSON.stringify(parsed.data.links),
    });

    const shareUrl = new URL(
      `/u/${encodeURIComponent(created.username)}`,
      req.url,
    ).toString();

    return Response.json(
      {
        id: created.id,
        username: created.username,
        shareUrl,
      },
      { status: 201 },
    );
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return Response.json(
        { error: "Username already exists", code: "CONFLICT" },
        { status: 409 },
      );
    }

    return Response.json(
      { error: "Failed to publish page", code: "INTERNAL_SERVER_ERROR" },
      { status: 500 },
    );
  }
}