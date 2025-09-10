import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Clock, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { Alert } from "@shared/schema";

export default function AlertsPanel() {
  const queryClient = useQueryClient();
  
  const { data: alerts = [] } = useQuery<Alert[]>({
    queryKey: ['/api/alerts'],
  });

  const dismissAlertMutation = useMutation({
    mutationFn: async (alertId: string) => {
      return apiRequest('PATCH', `/api/alerts/${alertId}`, { isActive: false });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/alerts'] });
    },
  });

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'conflict':
        return <AlertTriangle className="text-destructive" size={16} />;
      case 'delay':
        return <Clock className="text-chart-4" size={16} />;
      default:
        return <AlertTriangle className="text-chart-4" size={16} />;
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-destructive/10 border-destructive/20';
      case 'warning':
        return 'bg-chart-4/10 border-chart-4/20';
      default:
        return 'bg-muted/10 border-border';
    }
  };

  const formatTime = (date: Date | string | null) => {
    if (!date) return '';
    return new Date(date).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <Card data-testid="alerts-panel">
      <CardHeader>
        <CardTitle className="flex items-center">
          <AlertTriangle className="text-chart-4 mr-2" size={20} />
          Active Alerts
        </CardTitle>
      </CardHeader>
      <CardContent>
        {alerts.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-muted-foreground mb-2">
              <AlertTriangle size={48} className="mx-auto opacity-50" />
            </div>
            <h3 className="text-lg font-medium">No Active Alerts</h3>
            <p className="text-sm text-muted-foreground">
              All systems are operating normally.
            </p>
          </div>
        ) : (
          <div className="space-y-3" data-testid="alerts-list">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-3 border rounded-md ${getAlertColor(alert.severity)}`}
                data-testid={`alert-${alert.id}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-2 flex-1">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1">
                      <p className="text-sm font-medium" data-testid={`text-alert-title-${alert.id}`}>
                        {alert.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1" data-testid={`text-alert-description-${alert.id}`}>
                        {alert.description}
                      </p>
                      {alert.createdAt && (
                        <p className="text-xs text-muted-foreground mt-1" data-testid={`text-alert-time-${alert.id}`}>
                          {formatTime(alert.createdAt)}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => dismissAlertMutation.mutate(alert.id)}
                    disabled={dismissAlertMutation.isPending}
                    data-testid={`button-dismiss-alert-${alert.id}`}
                  >
                    <X size={14} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
