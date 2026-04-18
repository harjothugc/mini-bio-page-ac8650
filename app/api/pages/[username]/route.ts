import { listBioPages } from "@/lib/db";
import {
  bioPageLinksArraySchema,
  bioPageUsernameParamsSchema,
} from "@/lib/validators/pages";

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

  return "Invalid request";
}

export async function GET(
  _req: Request,
  { params }: { params: { username: string } },
) {
  const parsedParams = bioPageUsernameParamsSchema.safeParse(params);

  if (!parsedParams.success) {
    return Response.json(
      { error: getZodErrorMessage(parsedParams.error), code: "BAD_REQUEST" },
      { status: 400 },
    );
  }

  try {
    const pages = await listBioPages();
    const page = pages.find((row) => row.username === parsedParams.data.username);

    if (!page) {
      return Response.json(
        { error: "Page not found", code: "NOT_FOUND" },
        { status: 404 },
      );
    }

    let linksUnknown: unknown;
    try {
      linksUnknown = JSON.parse(page.links_json);
    } catch {
      return Response.json(
        { error: "Stored links are invalid", code: "INTERNAL_SERVER_ERROR" },
        { status: 500 },
      );
    }

    const parsedLinks = bioPageLinksArraySchema.safeParse(linksUnknown);

    if (!parsedLinks.success) {
      return Response.json(
        { error: "Stored links are invalid", code: "INTERNAL_SERVER_ERROR" },
        { status: 500 },
      );
    }

    return Response.json({
      username: page.username,
      links: parsedLinks.data,
    });
  } catch {
    return Response.json(
      { error: "Failed to load page", code: "INTERNAL_SERVER_ERROR" },
      { status: 500 },
    );
  }
}