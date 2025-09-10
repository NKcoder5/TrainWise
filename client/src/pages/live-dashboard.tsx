import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import TrackDiagram from "@/components/track-diagram";
import TrainTable from "@/components/train-table";
import AlertsPanel from "@/components/alerts-panel";
import RecommendationsPanel from "@/components/recommendations-panel";
import QuickStats from "@/components/quick-stats";
import { useWebSocket } from "@/hooks/use-websocket";
import type { WSMessage } from "@shared/schema";

export default function LiveDashboard() {
  const queryClient = useQueryClient();

  const { isConnected } = useWebSocket({
    onMessage: (message: WSMessage) => {
      switch (message.type) {
        case 'train_update':
          queryClient.invalidateQueries({ queryKey: ['/api/trains'] });
          break;
        case 'alert_update':
          queryClient.invalidateQueries({ queryKey: ['/api/alerts'] });
          break;
        case 'recommendation_update':
          queryClient.invalidateQueries({ queryKey: ['/api/recommendations'] });
          break;
      }
    },
  });

  useEffect(() => {
    document.title = "Live Dashboard - Railway Control";
  }, []);

  return (
    <div className="h-full p-6 overflow-y-auto" data-testid="live-dashboard">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Live Section Dashboard</h1>
          <p className="text-muted-foreground">Real-time overview of Section A-7</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span 
              className={`status-dot ${isConnected ? 'status-operational real-time-indicator' : 'status-critical'}`}
            ></span>
            <span className="text-sm" data-testid="system-status">
              {isConnected ? 'System Online' : 'System Offline'}
            </span>
          </div>
          <div className="text-sm text-muted-foreground">
            Last Update: <span data-testid="last-update">
              {new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <TrackDiagram />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <TrainTable />
        
        <div className="space-y-6">
          <AlertsPanel />
          <RecommendationsPanel />
          <QuickStats />
        </div>
      </div>
    </div>
  );
}
