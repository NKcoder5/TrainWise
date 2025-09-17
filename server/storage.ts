import { 
  type Train, type InsertTrain,
  type Track, type InsertTrack,
  type Alert, type InsertAlert,
  type Recommendation, type InsertRecommendation,
  type AuditLog, type InsertAuditLog,
  type Setting, type InsertSetting,
  trains, tracks, alerts, recommendations, auditLogs, settings
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Train operations
  getTrains(): Promise<Train[]>;
  getTrain(id: string): Promise<Train | undefined>;
  createTrain(train: InsertTrain): Promise<Train>;
  updateTrain(id: string, updates: Partial<Train>): Promise<Train | undefined>;
  deleteTrain(id: string): Promise<boolean>;

  // Track operations
  getTracks(): Promise<Track[]>;
  getTrack(id: string): Promise<Track | undefined>;
  createTrack(track: InsertTrack): Promise<Track>;
  updateTrack(id: string, updates: Partial<Track>): Promise<Track | undefined>;

  // Alert operations
  getAlerts(): Promise<Alert[]>;
  getActiveAlerts(): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  updateAlert(id: string, updates: Partial<Alert>): Promise<Alert | undefined>;
  deleteAlert(id: string): Promise<boolean>;

  // Recommendation operations
  getRecommendations(): Promise<Recommendation[]>;
  getPendingRecommendations(): Promise<Recommendation[]>;
  createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation>;
  updateRecommendation(id: string, updates: Partial<Recommendation>): Promise<Recommendation | undefined>;

  // Audit operations
  getAuditLogs(): Promise<AuditLog[]>;
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;

  // Settings operations
  getSettings(): Promise<Setting[]>;
  getSetting(key: string): Promise<Setting | undefined>;
  setSetting(setting: InsertSetting): Promise<Setting>;

  // Analytics operations
  getKPIs(): Promise<any>;
  getPerformanceMetrics(): Promise<any>;
}

export class MemStorage implements IStorage {
  private trains: Map<string, Train> = new Map();
  private tracks: Map<string, Track> = new Map();
  private alerts: Map<string, Alert> = new Map();
  private recommendations: Map<string, Recommendation> = new Map();
  private auditLogs: Map<string, AuditLog> = new Map();
  private settings: Map<string, Setting> = new Map();

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    // Initialize tracks
    const defaultTracks: Track[] = [
      { id: "track-1", name: "Track 1", status: "operational", capacity: 1 },
      { id: "track-2", name: "Track 2", status: "operational", capacity: 1 },
      { id: "track-3", name: "Track 3", status: "maintenance", capacity: 1 },
    ];
    
    defaultTracks.forEach(track => this.tracks.set(track.id, track));

    // Initialize sample trains
    const defaultTrains: Train[] = [
      {
        id: "T123",
        name: "Express 123",
        priority: "high",
        scheduledTime: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes from now
        actualTime: null,
        currentTrack: "track-1",
        status: "in_transit",
        position: 25,
        delay: 0,
      },
      {
        id: "T456", 
        name: "Freight 456",
        priority: "low",
        scheduledTime: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes from now
        actualTime: null,
        currentTrack: "track-2", 
        status: "approaching",
        position: 45,
        delay: 3,
      },
      {
        id: "T789",
        name: "Regional 789", 
        priority: "medium",
        scheduledTime: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes from now
        actualTime: null,
        currentTrack: "track-1",
        status: "delayed",
        position: 70,
        delay: 8,
      },
    ];

    defaultTrains.forEach(train => this.trains.set(train.id, train));

    // Initialize sample alerts
    const defaultAlerts: Alert[] = [
      {
        id: randomUUID(),
        type: 'delay',
        severity: 'warning',
        title: 'Train Delay Detected',
        description: 'Train T456 is experiencing delays due to passenger loading',
        trainIds: ['T456'],
        isActive: true,
        createdAt: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
      },
      {
        id: randomUUID(),
        type: 'conflict',
        severity: 'critical',
        title: 'Track Conflict Warning',
        description: 'Potential scheduling conflict detected at Junction X',
        trainIds: ['T123', 'T789'],
        isActive: true,
        createdAt: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
      },
    ];

    defaultAlerts.forEach(alert => this.alerts.set(alert.id, alert));

    // Initialize default settings
    const defaultSettings: Setting[] = [
      { id: "1", key: "simulation_speed", value: "1", description: "Simulation speed multiplier" },
      { id: "2", key: "auto_refresh", value: "5", description: "Auto-refresh interval in seconds" },
      { id: "3", key: "passenger_priority", value: "8", description: "Passenger train priority weight" },
      { id: "4", key: "freight_priority", value: "5", description: "Freight train priority weight" },
    ];

    defaultSettings.forEach(setting => this.settings.set(setting.key, setting));
  }

  // Train operations
  async getTrains(): Promise<Train[]> {
    return Array.from(this.trains.values());
  }

  async getTrain(id: string): Promise<Train | undefined> {
    return this.trains.get(id);
  }

  async createTrain(insertTrain: InsertTrain): Promise<Train> {
    const train: Train = {
      ...insertTrain,
      actualTime: null,
      position: 0,
      delay: 0,
      currentTrack: insertTrain.currentTrack || null,
    };
    this.trains.set(train.id, train);
    return train;
  }

  async updateTrain(id: string, updates: Partial<Train>): Promise<Train | undefined> {
    const train = this.trains.get(id);
    if (!train) return undefined;
    
    const updatedTrain = { ...train, ...updates };
    this.trains.set(id, updatedTrain);
    return updatedTrain;
  }

  async deleteTrain(id: string): Promise<boolean> {
    return this.trains.delete(id);
  }

  // Track operations
  async getTracks(): Promise<Track[]> {
    return Array.from(this.tracks.values());
  }

  async getTrack(id: string): Promise<Track | undefined> {
    return this.tracks.get(id);
  }

  async createTrack(track: InsertTrack): Promise<Track> {
    const trackData: Track = {
      ...track,
      capacity: track.capacity || null,
    };
    this.tracks.set(track.id, trackData);
    return trackData;
  }

  async updateTrack(id: string, updates: Partial<Track>): Promise<Track | undefined> {
    const track = this.tracks.get(id);
    if (!track) return undefined;
    
    const updatedTrack = { ...track, ...updates };
    this.tracks.set(id, updatedTrack);
    return updatedTrack;
  }

  // Alert operations
  async getAlerts(): Promise<Alert[]> {
    return Array.from(this.alerts.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getActiveAlerts(): Promise<Alert[]> {
    return Array.from(this.alerts.values()).filter(alert => alert.isActive);
  }

  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const id = randomUUID();
    const alert: Alert = {
      ...insertAlert,
      id,
      isActive: true,
      createdAt: new Date(),
      trainIds: insertAlert.trainIds || null,
    };
    this.alerts.set(id, alert);
    return alert;
  }

  async updateAlert(id: string, updates: Partial<Alert>): Promise<Alert | undefined> {
    const alert = this.alerts.get(id);
    if (!alert) return undefined;
    
    const updatedAlert = { ...alert, ...updates };
    this.alerts.set(id, updatedAlert);
    return updatedAlert;
  }

  async deleteAlert(id: string): Promise<boolean> {
    return this.alerts.delete(id);
  }

  // Recommendation operations
  async getRecommendations(): Promise<Recommendation[]> {
    return Array.from(this.recommendations.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getPendingRecommendations(): Promise<Recommendation[]> {
    return Array.from(this.recommendations.values()).filter(rec => rec.status === 'pending');
  }

  async createRecommendation(insertRecommendation: InsertRecommendation): Promise<Recommendation> {
    const id = randomUUID();
    const recommendation: Recommendation = {
      ...insertRecommendation,
      id,
      status: 'pending',
      confidence: 0.8,
      createdAt: new Date(),
      trainIds: insertRecommendation.trainIds || null,
    };
    this.recommendations.set(id, recommendation);
    return recommendation;
  }

  async updateRecommendation(id: string, updates: Partial<Recommendation>): Promise<Recommendation | undefined> {
    const recommendation = this.recommendations.get(id);
    if (!recommendation) return undefined;
    
    const updatedRecommendation = { ...recommendation, ...updates };
    this.recommendations.set(id, updatedRecommendation);
    return updatedRecommendation;
  }

  // Audit operations
  async getAuditLogs(): Promise<AuditLog[]> {
    return Array.from(this.auditLogs.values()).sort((a, b) => 
      new Date(b.timestamp!).getTime() - new Date(a.timestamp!).getTime()
    );
  }

  async createAuditLog(insertLog: InsertAuditLog): Promise<AuditLog> {
    const id = randomUUID();
    const log: AuditLog = {
      ...insertLog,
      id,
      timestamp: new Date(),
      trainId: insertLog.trainId || null,
      recommendationId: insertLog.recommendationId || null,
    };
    this.auditLogs.set(id, log);
    return log;
  }

  // Settings operations
  async getSettings(): Promise<Setting[]> {
    return Array.from(this.settings.values());
  }

  async getSetting(key: string): Promise<Setting | undefined> {
    return this.settings.get(key);
  }

  async setSetting(setting: InsertSetting): Promise<Setting> {
    const settingData: Setting = {
      ...setting,
      description: setting.description || null,
    };
    this.settings.set(setting.key, settingData);
    return settingData;
  }

  // Analytics operations
  async getKPIs(): Promise<any> {
    const trains = await this.getTrains();
    const activeTrains = trains.length;
    const onTimeTrains = trains.filter(t => (t.delay || 0) <= 0).length;
    const onTimePercentage = activeTrains > 0 ? (onTimeTrains / activeTrains) * 100 : 0;
    const avgDelay = activeTrains > 0 ? trains.reduce((sum, t) => sum + (t.delay || 0), 0) / activeTrains : 0;
    
    return {
      activeTrains,
      onTimePercentage,
      avgDelay,
      throughput: 24.7,
      utilization: 87,
      delayReduction: 23,
    };
  }

  async getPerformanceMetrics(): Promise<any> {
    // Return mock performance data for charts
    return {
      punctualityTrend: [
        { time: '00:00', value: 90 },
        { time: '06:00', value: 88 },
        { time: '12:00', value: 92 },
        { time: '18:00', value: 85 },
      ],
      delayDistribution: [
        { category: 'On Time', value: 65 },
        { category: '1-5 min', value: 20 },
        { category: '6-10 min', value: 10 },
        { category: '>10 min', value: 5 },
      ],
    };
  }
}

export class DatabaseStorage implements IStorage {
  constructor() {
    this.initializeData();
  }

  private async initializeData() {
    // Check if we already have data to avoid duplicate initialization
    const existingTrains = await this.getTrains();
    if (existingTrains.length > 0) {
      // Check if we have audit logs, if not, initialize them
      const existingAuditLogs = await this.getAuditLogs();
      if (existingAuditLogs.length === 0) {
        await this.initializeAuditLogs();
      }
      return;
    }

    // Initialize tracks
    const defaultTracks: InsertTrack[] = [
      { id: "track-1", name: "Track 1", status: "operational", capacity: 1 },
      { id: "track-2", name: "Track 2", status: "operational", capacity: 1 },
      { id: "track-3", name: "Track 3", status: "maintenance", capacity: 1 },
    ];
    
    for (const track of defaultTracks) {
      await this.createTrack(track);
    }

    // Initialize sample trains
    const defaultTrains: InsertTrain[] = [
      {
        id: "T123",
        name: "Express 123",
        priority: "high",
        scheduledTime: new Date(Date.now() + 10 * 60 * 1000),
        currentTrack: "track-1",
        status: "in_transit",
      },
      {
        id: "T456", 
        name: "Freight 456",
        priority: "low",
        scheduledTime: new Date(Date.now() + 15 * 60 * 1000),
        currentTrack: "track-2", 
        status: "approaching",
      },
      {
        id: "T789",
        name: "Regional 789", 
        priority: "medium",
        scheduledTime: new Date(Date.now() + 5 * 60 * 1000),
        currentTrack: "track-1",
        status: "delayed",
      },
    ];

    for (const train of defaultTrains) {
      await this.createTrain(train);
      await this.updateTrain(train.id, { 
        position: train.id === "T123" ? 25 : train.id === "T456" ? 45 : 70,
        delay: train.id === "T456" ? 3 : train.id === "T789" ? 8 : 0
      });
    }

    // Initialize sample alerts
    const defaultAlerts: InsertAlert[] = [
      {
        type: 'delay',
        severity: 'warning',
        title: 'Train Delay Detected',
        description: 'Train T456 is experiencing delays due to passenger loading',
        trainIds: ['T456'],
      },
      {
        type: 'conflict',
        severity: 'critical',
        title: 'Track Conflict Warning',
        description: 'Potential scheduling conflict detected at Junction X',
        trainIds: ['T123', 'T789'],
      },
    ];

    for (const alert of defaultAlerts) {
      await this.createAlert(alert);
    }

    // Initialize sample audit logs
    const defaultAuditLogs: InsertAuditLog[] = [
      {
        action: "Train Schedule Updated",
        description: "Updated schedule for Express 123 due to platform availability",
        userId: "controller@salem.com",
        trainId: "T123",
        status: "accepted",
      },
      {
        action: "Recommendation Accepted",
        description: "Accepted AI recommendation to reroute Freight 456 to avoid congestion",
        userId: "controller@salem.com",
        trainId: "T456",
        status: "accepted",
      },
      {
        action: "Emergency Override",
        description: "Manual override applied to Regional 789 priority due to passenger emergency",
        userId: "controller@salem.com",
        trainId: "T789",
        status: "overridden",
      },
      {
        action: "Track Maintenance Scheduled",
        description: "Scheduled maintenance for Track 3 during off-peak hours",
        userId: "controller@salem.com",
        status: "accepted",
      },
      {
        action: "Alert Acknowledged",
        description: "Acknowledged delay alert for Train T456 and initiated corrective measures",
        userId: "controller@salem.com",
        trainId: "T456",
        status: "accepted",
      },
      {
        action: "System Configuration Changed",
        description: "Updated passenger priority weight from 7 to 8 for better scheduling",
        userId: "controller@salem.com",
        status: "accepted",
      },
      {
        action: "Recommendation Rejected",
        description: "Rejected AI recommendation to delay Express 123 - passenger priority maintained",
        userId: "controller@salem.com",
        trainId: "T123",
        status: "rejected",
      },
    ];

    for (const auditLog of defaultAuditLogs) {
      await this.createAuditLog(auditLog);
    }

    // Initialize default settings
    const defaultSettings: InsertSetting[] = [
      { id: "1", key: "simulation_speed", value: "1", description: "Simulation speed multiplier" },
      { id: "2", key: "auto_refresh", value: "5", description: "Auto-refresh interval in seconds" },
      { id: "3", key: "passenger_priority", value: "8", description: "Passenger train priority weight" },
      { id: "4", key: "freight_priority", value: "5", description: "Freight train priority weight" },
    ];

    for (const setting of defaultSettings) {
      await this.setSetting(setting);
    }
  }

  private async initializeAuditLogs() {
    // Initialize sample audit logs
    const defaultAuditLogs: InsertAuditLog[] = [
      {
        action: "Train Schedule Updated",
        description: "Updated schedule for Express 123 due to platform availability",
        userId: "controller@salem.com",
        trainId: "T123",
        status: "accepted",
      },
      {
        action: "Recommendation Accepted",
        description: "Accepted AI recommendation to reroute Freight 456 to avoid congestion",
        userId: "controller@salem.com",
        trainId: "T456",
        status: "accepted",
      },
      {
        action: "Emergency Override",
        description: "Manual override applied to Regional 789 priority due to passenger emergency",
        userId: "controller@salem.com",
        trainId: "T789",
        status: "overridden",
      },
      {
        action: "Track Maintenance Scheduled",
        description: "Scheduled maintenance for Track 3 during off-peak hours",
        userId: "controller@salem.com",
        status: "accepted",
      },
      {
        action: "Alert Acknowledged",
        description: "Acknowledged delay alert for Train T456 and initiated corrective measures",
        userId: "controller@salem.com",
        trainId: "T456",
        status: "accepted",
      },
      {
        action: "System Configuration Changed",
        description: "Updated passenger priority weight from 7 to 8 for better scheduling",
        userId: "controller@salem.com",
        status: "accepted",
      },
      {
        action: "Recommendation Rejected",
        description: "Rejected AI recommendation to delay Express 123 - passenger priority maintained",
        userId: "controller@salem.com",
        trainId: "T123",
        status: "rejected",
      },
    ];

    for (const auditLog of defaultAuditLogs) {
      await this.createAuditLog(auditLog);
    }
  }

  // Train operations
  async getTrains(): Promise<Train[]> {
    return await db.select().from(trains);
  }

  async getTrain(id: string): Promise<Train | undefined> {
    const [train] = await db.select().from(trains).where(eq(trains.id, id));
    return train || undefined;
  }

  async createTrain(insertTrain: InsertTrain): Promise<Train> {
    const train: Train = {
      ...insertTrain,
      actualTime: null,
      position: 0,
      delay: 0,
      currentTrack: insertTrain.currentTrack || null,
    };
    const [created] = await db.insert(trains).values(train).returning();
    return created;
  }

  async updateTrain(id: string, updates: Partial<Train>): Promise<Train | undefined> {
    const [updated] = await db.update(trains)
      .set(updates)
      .where(eq(trains.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteTrain(id: string): Promise<boolean> {
    const result = await db.delete(trains).where(eq(trains.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Track operations
  async getTracks(): Promise<Track[]> {
    return await db.select().from(tracks);
  }

  async getTrack(id: string): Promise<Track | undefined> {
    const [track] = await db.select().from(tracks).where(eq(tracks.id, id));
    return track || undefined;
  }

  async createTrack(insertTrack: InsertTrack): Promise<Track> {
    const track: Track = {
      ...insertTrack,
      capacity: insertTrack.capacity || null,
    };
    const [created] = await db.insert(tracks).values(track).returning();
    return created;
  }

  async updateTrack(id: string, updates: Partial<Track>): Promise<Track | undefined> {
    const [updated] = await db.update(tracks)
      .set(updates)
      .where(eq(tracks.id, id))
      .returning();
    return updated || undefined;
  }

  // Alert operations
  async getAlerts(): Promise<Alert[]> {
    return await db.select().from(alerts).orderBy(desc(alerts.createdAt));
  }

  async getActiveAlerts(): Promise<Alert[]> {
    return await db.select().from(alerts).where(eq(alerts.isActive, true));
  }

  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const [created] = await db.insert(alerts).values({
      ...insertAlert,
      trainIds: insertAlert.trainIds || null,
    }).returning();
    return created;
  }

  async updateAlert(id: string, updates: Partial<Alert>): Promise<Alert | undefined> {
    const [updated] = await db.update(alerts)
      .set(updates)
      .where(eq(alerts.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteAlert(id: string): Promise<boolean> {
    const result = await db.delete(alerts).where(eq(alerts.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Recommendation operations
  async getRecommendations(): Promise<Recommendation[]> {
    return await db.select().from(recommendations).orderBy(desc(recommendations.createdAt));
  }

  async getPendingRecommendations(): Promise<Recommendation[]> {
    return await db.select().from(recommendations).where(eq(recommendations.status, 'pending'));
  }

  async createRecommendation(insertRecommendation: InsertRecommendation): Promise<Recommendation> {
    const [created] = await db.insert(recommendations).values({
      ...insertRecommendation,
      status: 'pending',
      confidence: 0.8,
      trainIds: insertRecommendation.trainIds || null,
    }).returning();
    return created;
  }

  async updateRecommendation(id: string, updates: Partial<Recommendation>): Promise<Recommendation | undefined> {
    const [updated] = await db.update(recommendations)
      .set(updates)
      .where(eq(recommendations.id, id))
      .returning();
    return updated || undefined;
  }

  // Audit operations
  async getAuditLogs(): Promise<AuditLog[]> {
    return await db.select().from(auditLogs).orderBy(desc(auditLogs.timestamp));
  }

  async createAuditLog(insertLog: InsertAuditLog): Promise<AuditLog> {
    const [created] = await db.insert(auditLogs).values({
      ...insertLog,
      trainId: insertLog.trainId || null,
      recommendationId: insertLog.recommendationId || null,
    }).returning();
    return created;
  }

  // Settings operations
  async getSettings(): Promise<Setting[]> {
    return await db.select().from(settings);
  }

  async getSetting(key: string): Promise<Setting | undefined> {
    const [setting] = await db.select().from(settings).where(eq(settings.key, key));
    return setting || undefined;
  }

  async setSetting(insertSetting: InsertSetting): Promise<Setting> {
    const setting: Setting = {
      ...insertSetting,
      description: insertSetting.description || null,
    };
    const [result] = await db.insert(settings)
      .values(setting)
      .onConflictDoUpdate({
        target: settings.key,
        set: {
          value: setting.value,
          description: setting.description,
        }
      })
      .returning();
    return result;
  }

  // Analytics operations
  async getKPIs(): Promise<any> {
    const allTrains = await this.getTrains();
    const activeTrains = allTrains.length;
    const onTimeTrains = allTrains.filter(t => (t.delay || 0) <= 0).length;
    const onTimePercentage = activeTrains > 0 ? (onTimeTrains / activeTrains) * 100 : 0;
    const avgDelay = activeTrains > 0 ? allTrains.reduce((sum, t) => sum + (t.delay || 0), 0) / activeTrains : 0;
    
    return {
      activeTrains,
      onTimePercentage,
      avgDelay,
      throughput: 24.7,
      utilization: 87,
      delayReduction: 23,
    };
  }

  async getPerformanceMetrics(): Promise<any> {
    return {
      punctualityTrend: [
        { time: '00:00', value: 90 },
        { time: '06:00', value: 88 },
        { time: '12:00', value: 92 },
        { time: '18:00', value: 85 },
      ],
      delayDistribution: [
        { category: 'On Time', value: 65 },
        { category: '1-5 min', value: 20 },
        { category: '6-10 min', value: 10 },
        { category: '>10 min', value: 5 },
      ],
    };
  }
}

// Lazy initialization to ensure database is ready
let storageInstance: DatabaseStorage | null = null;

export const getStorage = (): DatabaseStorage => {
  if (!storageInstance) {
    storageInstance = new DatabaseStorage();
  }
  return storageInstance;
};

// For backward compatibility
export const storage = new Proxy({} as DatabaseStorage, {
  get(target, prop) {
    const actualStorage = getStorage();
    return (actualStorage as any)[prop];
  }
});
