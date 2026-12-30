import { integer, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const productions = pgTable("productions", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  storyId: integer("story_id").notNull(),
  hero: jsonb("hero").$type<{ name?: string; gender?: "p" | "w"; body?: number; skin?: string; hair?: number }>().notNull().default({}),
  look: jsonb("look").$type<{ style: number | null; time: number | null }>().notNull().default({ style: null, time: null }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Production = typeof productions.$inferSelect;
