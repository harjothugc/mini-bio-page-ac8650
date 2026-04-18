import { z } from "zod";

export const bioLinkSchema = z.object({
  label: z.string(),
  url: z.string(),
});

export const createBioPageBodySchema = z.object({
  username: z.string(),
  links: z.array(bioLinkSchema),
});

export const bioPageUsernameParamsSchema = z.object({
  username: z.string(),
});

export const bioPageLinksArraySchema = z.array(bioLinkSchema);