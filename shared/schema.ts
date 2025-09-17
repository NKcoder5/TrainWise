import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const trains = pgTable("trains", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  priority: varchar("priority").notNull(), // 'high', 'medium', 'low'
  scheduledTime: timestamp("scheduled_time").notNull(),
  actualTime: timestamp("actual_time"),
  currentTrack: varchar("current_track"),
  status: varchar("status").notNull(), // 'in_transit', 'approaching', 'delayed', 'on_time'
  position: real("position").default(0), // Position along track (0-100)
  delay: integer("delay").default(0), // Delay in minutes
});

export const tracks = pgTable("tracks", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  status: varchar("status").notNull(), // 'operational', 'maintenance', 'closed'
  capacity: integer("capacity").default(1),
});

export const alerts = pgTable("alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: varchar("type").notNull(), // 'conflict', 'delay', 'maintenance'
  severity: varchar("severity").notNull(), // 'critical', 'warning', 'info'
  title: text("title").notNull(),
  description: text("description").notNull(),
  trainIds: text("train_ids").array(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const recommendations = pgTable("recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  trainIds: text("train_ids").array(),
  status: varchar("status").notNull(), // 'pending', 'accepted', 'rejected'
  confidence: real("confidence").default(0.8),
  createdAt: timestamp("created_at").defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  action: text("action").notNull(),
  description: text("description").notNull(),
  userId: varchar("user_id").notNull(),
  trainId: varchar("train_id"),
  recommendationId: varchar("recommendation_id"),
  status: varchar("status").notNull(), // 'accepted', 'rejected', 'overridden'
  timestamp: timestamp("timestamp").defaultNow(),
});

export const settings = pgTable("settings", {
  id: varchar("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  description: text("description"),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: varchar("role").notNull().default("controller"), // 'admin', 'controller', 'operator'
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTrainSchema = createInsertSchema(trains).omit({ 
  actualTime: true, 
  position: true, 
  delay: true 
});

export const insertTrackSchema = createInsertSchema(tracks);

export const insertAlertSchema = createInsertSchema(alerts).omit({ 
  id: true, 
  isActive: true, 
  createdAt: true 
});

export const insertRecommendationSchema = createInsertSchema(recommendations).omit({ 
  id: true, 
  status: true, 
  confidence: true, 
  createdAt: true 
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({ 
  id: true, 
  timestamp: true 
});

export const insertSettingSchema = createInsertSchema(settings);

export const insertUserSchema = createInsertSchema(users).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  rememberMe: z.boolean().optional(),
});

export type Train = typeof trains.$inferSelect;
export type InsertTrain = z.infer<typeof insertTrainSchema>;
export type Track = typeof tracks.$inferSelect;
export type InsertTrack = z.infer<typeof insertTrackSchema>;
export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Recommendation = typeof recommendations.$inferSelect;
export type InsertRecommendation = z.infer<typeof insertRecommendationSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type Setting = typeof settings.$inferSelect;
export type InsertSetting = z.infer<typeof insertSettingSchema>;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoginRequest = z.infer<typeof loginSchema>;

// WebSocket message types
export interface WSMessage {
  type: string;
  data: any;
}

export interface TrainUpdate extends WSMessage {
  type: 'train_update';
  data: Train;
}

export interface AlertUpdate extends WSMessage {
  type: 'alert_update';
  data: Alert;
}

export interface RecommendationUpdate extends WSMessage {
  type: 'recommendation_update';
  data: Recommendation;
}
