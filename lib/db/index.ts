import { createClient } from "@libsql/client";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";
import { bio_pages } from "./schema";

const client = createClient({
  url: process.env.LIBSQL_URL ?? "file:./app.db",
  authToken: process.env.LIBSQL_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });

export { schema };

export type BioPages = typeof bio_pages.$inferSelect;

type CreateBioPagesInput = Omit<typeof bio_pages.$inferInsert, "id" | "created_at"> &
  Partial<Pick<typeof bio_pages.$inferInsert, "id" | "created_at">>;

type UpdateBioPagesInput = Partial<Omit<typeof bio_pages.$inferInsert, "id">>;

export async function listBioPages(): Promise<BioPages[]> {
  return db.select().from(bio_pages).all();
}

export async function getBioPagesById(id: string): Promise<BioPages | null> {
  const row = await db.select().from(bio_pages).where(eq(bio_pages.id, id)).get();
  return row ?? null;
}

export async function createBioPages(data: CreateBioPagesInput): Promise<BioPages> {
  const row = await db
    .insert(bio_pages)
    .values({
      id: data.id ?? crypto.randomUUID(),
      created_at: data.created_at ?? new Date(),
      username: data.username,
      links_json: data.links_json,
    })
    .returning()
    .get();

  return row as BioPages;
}

export async function updateBioPages(id: string, patch: UpdateBioPagesInput): Promise<BioPages | null> {
  const values: UpdateBioPagesInput = {};

  if (patch.created_at !== undefined) values.created_at = patch.created_at;
  if (patch.username !== undefined) values.username = patch.username;
  if (patch.links_json !== undefined) values.links_json = patch.links_json;

  if (Object.keys(values).length === 0) {
    return getBioPagesById(id);
  }

  const row = await db.update(bio_pages).set(values).where(eq(bio_pages.id, id)).returning().get();
  return row ?? null;
}

export async function deleteBioPages(id: string): Promise<BioPages | null> {
  const row = await db.delete(bio_pages).where(eq(bio_pages.id, id)).returning().get();
  return row ?? null;
}