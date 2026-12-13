import { z } from "zod";

export const sourceSchema = z.strictObject({
  id: z.string().min(1),
  title: z.string().min(1),
  publisher: z.string().min(1),
  date: z.string().nullable(),
  url: z.url(),
  group: z.enum(["fag", "arstid", "regler"]),
});

export const sourcesSchema = z.array(sourceSchema).min(1);

export type Source = z.infer<typeof sourceSchema>;
export type SourceGroup = Source["group"];
