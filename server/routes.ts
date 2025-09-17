import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertTrainSchema, insertAlertSchema, insertRecommendationSchema, insertAuditLogSchema, insertSettingSchema, loginSchema } from "@shared/schema";
import type { WSMessage, TrainUpdate, AlertUpdate, RecommendationUpdate } from "@shared/schema";
import { AuthService } from "./auth";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server setup
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  const broadcast = (message: WSMessage) => {
    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(message));
      }
    });
  };

  wss.on('connection', (ws) => {
    console.log('New WebSocket connection');
    
    // Send initial data on connection
    ws.send(JSON.stringify({
      type: 'connection_established',
      data: { message: 'Connected to TrainWise System' }
    }));

    ws.on('close', () => {
      console.log('WebSocket connection closed');
    });
  });

  // Initialize default user
  await AuthService.initializeDefaultUser();

  // Authentication routes
  app.post('/api/auth/login', async (req, res) => {
    try {
      const validatedData = loginSchema.parse(req.body);
      
      const user = await AuthService.authenticateUser(validatedData.email, validatedData.password);
      if (!user) {
        return res.status(401).json({ 
          success: false, 
          message: 'Invalid email or password' 
        });
      }

      const token = AuthService.generateToken({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      });

      res.json({
        success: true,
        data: {
          token,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          }
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(400).json({ 
        success: false, 
        message: 'Invalid login data' 
      });
    }
  });

  app.post('/api/auth/verify', async (req, res) => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        return res.status(401).json({ success: false, message: 'No token provided' });
      }

      const decoded = AuthService.verifyToken(token);
      if (!decoded) {
        return res.status(401).json({ success: false, message: 'Invalid token' });
      }

      const user = await AuthService.getUserById(decoded.id);
      if (!user || !user.isActive) {
        return res.status(401).json({ success: false, message: 'User not found or inactive' });
      }

      res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          }
        }
      });
    } catch (error) {
      console.error('Token verification error:', error);
      res.status(401).json({ success: false, message: 'Token verification failed' });
    }
  });

  // Train routes
  app.get('/api/trains', async (req, res) => {
    try {
      const trains = await storage.getTrains();
      res.json(trains);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch trains' });
    }
  });

  app.post('/api/trains', async (req, res) => {
    try {
      const validatedData = insertTrainSchema.parse(req.body);
      const train = await storage.createTrain(validatedData);
      
      broadcast({
        type: 'train_update',
        data: train
      } as TrainUpdate);
      
      res.status(201).json(train);
    } catch (error) {
      res.status(400).json({ message: 'Invalid train data' });
    }
  });

  app.patch('/api/trains/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const train = await storage.updateTrain(id, req.body);
      
      if (!train) {
        return res.status(404).json({ message: 'Train not found' });
      }
      
      broadcast({
        type: 'train_update',
        data: train
      } as TrainUpdate);
      
      res.json(train);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update train' });
    }
  });

  // Track routes
  app.get('/api/tracks', async (req, res) => {
    try {
      const tracks = await storage.getTracks();
      res.json(tracks);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch tracks' });
    }
  });

  app.patch('/api/tracks/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const track = await storage.updateTrack(id, req.body);
      
      if (!track) {
        return res.status(404).json({ message: 'Track not found' });
      }
      
      res.json(track);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update track' });
    }
  });

  // Alert routes
  app.get('/api/alerts', async (req, res) => {
    try {
      const alerts = await storage.getActiveAlerts();
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch alerts' });
    }
  });

  app.post('/api/alerts', async (req, res) => {
    try {
      console.log('POST /api/alerts - Request body:', JSON.stringify(req.body));
      const validatedData = insertAlertSchema.parse(req.body);
      console.log('POST /api/alerts - Validated data:', JSON.stringify(validatedData));
      const alert = await storage.createAlert(validatedData);
      console.log('POST /api/alerts - Created alert:', JSON.stringify(alert));
      
      broadcast({
        type: 'alert_update',
        data: alert
      } as AlertUpdate);
      
      res.status(201).json(alert);
    } catch (error) {
      console.log('POST /api/alerts - Error:', error);
      res.status(400).json({ message: 'Invalid alert data' });
    }
  });

  app.patch('/api/alerts/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const alert = await storage.updateAlert(id, req.body);
      
      if (!alert) {
        return res.status(404).json({ message: 'Alert not found' });
      }
      
      broadcast({
        type: 'alert_update',
        data: alert
      } as AlertUpdate);
      
      res.json(alert);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update alert' });
    }
  });

  // Recommendation routes
  app.get('/api/recommendations', async (req, res) => {
    try {
      const recommendations = await storage.getPendingRecommendations();
      res.json(recommendations);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch recommendations' });
    }
  });

  app.post('/api/recommendations', async (req, res) => {
    try {
      const validatedData = insertRecommendationSchema.parse(req.body);
      const recommendation = await storage.createRecommendation(validatedData);
      
      broadcast({
        type: 'recommendation_update',
        data: recommendation
      } as RecommendationUpdate);
      
      res.status(201).json(recommendation);
    } catch (error) {
      res.status(400).json({ message: 'Invalid recommendation data' });
    }
  });

  app.patch('/api/recommendations/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const recommendation = await storage.updateRecommendation(id, req.body);
      
      if (!recommendation) {
        return res.status(404).json({ message: 'Recommendation not found' });
      }

      // Create audit log for recommendation decision
      if (req.body.status && req.body.status !== 'pending') {
        await storage.createAuditLog({
          action: req.body.status === 'accepted' ? 'AI Recommendation Accepted' : 'AI Recommendation Overridden',
          description: recommendation.description,
          userId: 'john.controller', // In real app, get from auth
          recommendationId: id,
          status: req.body.status,
        });
      }
      
      broadcast({
        type: 'recommendation_update',
        data: recommendation
      } as RecommendationUpdate);
      
      res.json(recommendation);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update recommendation' });
    }
  });

  // Audit routes
  app.get('/api/audit-logs', async (req, res) => {
    try {
      const logs = await storage.getAuditLogs();
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch audit logs' });
    }
  });

  app.post('/api/audit-logs', async (req, res) => {
    try {
      const validatedData = insertAuditLogSchema.parse(req.body);
      const log = await storage.createAuditLog(validatedData);
      res.status(201).json(log);
    } catch (error) {
      res.status(400).json({ message: 'Invalid audit log data' });
    }
  });

  // Settings routes
  app.get('/api/settings', async (req, res) => {
    try {
      const settings = await storage.getSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch settings' });
    }
  });

  app.post('/api/settings', async (req, res) => {
    try {
      const validatedData = insertSettingSchema.parse(req.body);
      const setting = await storage.setSetting(validatedData);
      res.json(setting);
    } catch (error) {
      res.status(400).json({ message: 'Invalid setting data' });
    }
  });

  // Analytics routes
  app.get('/api/kpis', async (req, res) => {
    try {
      const kpis = await storage.getKPIs();
      res.json(kpis);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch KPIs' });
    }
  });

  app.get('/api/performance-metrics', async (req, res) => {
    try {
      const metrics = await storage.getPerformanceMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch performance metrics' });
    }
  });

  // Simulation routes
  app.post('/api/simulate', async (req, res) => {
    try {
      const { type, description, trainId, delay } = req.body;
      
      // Simple simulation logic
      let affectedTrains = 0;
      let additionalDelay = 0;
      let throughputImpact = 0;
      let recoveryTime = 0;

      if (type === 'train_delay') {
        affectedTrains = Math.min(3, Math.floor(delay / 2));
        additionalDelay = delay + Math.floor(delay * 0.4);
        throughputImpact = -Math.floor(delay * 2);
        recoveryTime = delay * 3;
      }

      const result = {
        affectedTrains,
        additionalDelay,
        throughputImpact,
        recoveryTime,
        beforeSchedule: [
          { trainId: 'T123', location: 'Platform A', time: '12:45' },
          { trainId: 'T456', location: 'Junction X', time: '13:15' },
          { trainId: 'T789', location: 'Platform B', time: '13:30' },
        ],
        afterSchedule: [
          { trainId: 'T123', location: 'Platform A', time: '12:50', change: '+5 min' },
          { trainId: 'T456', location: 'Junction X', time: '13:15', change: null },
          { trainId: 'T789', location: 'Platform B', time: '13:32', change: '+2 min' },
        ]
      };

      res.json(result);
    } catch (error) {
      res.status(500).json({ message: 'Simulation failed' });
    }
  });

  // Start real-time simulation
  const startSimulation = () => {
    setInterval(async () => {
      const trains = await storage.getTrains();
      
      // Update train positions and generate random events
      for (const train of trains) {
        if (Math.random() < 0.1) { // 10% chance of position update
          const newPosition = Math.min(100, (train.position || 0) + Math.random() * 5);
          await storage.updateTrain(train.id, { position: newPosition });
          
          broadcast({
            type: 'train_update',
            data: { ...train, position: newPosition }
          } as TrainUpdate);
        }
      }

      // Generate random alerts
      if (Math.random() < 0.05) { // 5% chance of new alert
        const alert = await storage.createAlert({
          type: 'delay',
          severity: 'warning',
          title: 'Train Delay Detected',
          description: `Train T${Math.floor(Math.random() * 999)} is running behind schedule`,
          trainIds: [`T${Math.floor(Math.random() * 999)}`],
        });
        
        broadcast({
          type: 'alert_update',
          data: alert
        } as AlertUpdate);
      }

      // Generate random recommendations
      if (Math.random() < 0.03) { // 3% chance of new recommendation
        const recommendation = await storage.createRecommendation({
          title: 'Route Optimization Suggestion',
          description: 'AI suggests alternate routing to minimize delays',
          trainIds: [`T${Math.floor(Math.random() * 999)}`],
        });
        
        broadcast({
          type: 'recommendation_update',
          data: recommendation
        } as RecommendationUpdate);
      }
    }, 5000); // Update every 5 seconds
  };

  startSimulation();

  return httpServer;
}
