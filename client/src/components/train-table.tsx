import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Filter, Download, Train } from "lucide-react";
import type { Train as TrainType } from "@shared/schema";

export default function TrainTable() {
  const { data: trains = [] } = useQuery<TrainType[]>({
    queryKey: ['/api/trains'],
  });

  const getPriorityClass = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'priority-high';
      case 'medium':
        return 'priority-medium';
      case 'low':
        return 'priority-low';
      default:
        return 'priority-medium';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on_time':
        return 'bg-chart-2/20 text-chart-2';
      case 'in_transit':
        return 'bg-chart-2/20 text-chart-2';
      case 'approaching':
        return 'bg-chart-2/20 text-chart-2';
      case 'delayed':
        return 'bg-chart-4/20 text-chart-4';
      default:
        return 'bg-muted/20 text-muted-foreground';
    }
  };

  const formatTime = (date: Date | string | null) => {
    if (!date) return '--:--';
    const d = new Date(date);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDelay = (delay: number | null) => {
    if (!delay || delay <= 0) return <span className="text-chart-2">On Time</span>;
    return <span className="text-destructive">+{delay} min</span>;
  };

  return (
    <Card className="lg:col-span-2" data-testid="train-table">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Active Trains</CardTitle>
          <div className="flex items-center space-x-2">
            <Button variant="secondary" size="sm" data-testid="button-filter">
              <Filter size={16} className="mr-1" />
              Filter
            </Button>
            <Button variant="secondary" size="sm" data-testid="button-export">
              <Download size={16} className="mr-1" />
              Export
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {trains.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-muted-foreground mb-2">
              <Train size={48} className="mx-auto opacity-50" />
            </div>
            <h3 className="text-lg font-medium">No Active Trains</h3>
            <p className="text-sm text-muted-foreground">
              No trains are currently active in this section.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 font-medium text-muted-foreground">Train ID</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Priority</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Scheduled</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Actual</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Delay</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {trains.map((train) => (
                  <tr 
                    key={train.id} 
                    className="border-b border-border hover:bg-muted/50"
                    data-testid={`row-train-${train.id}`}
                  >
                    <td className="p-4">
                      <div className="flex items-center space-x-2">
                        <Train className="text-primary" size={16} />
                        <span className="font-medium" data-testid={`text-train-id-${train.id}`}>
                          {train.id}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span 
                        className={`capitalize ${getPriorityClass(train.priority)}`}
                        data-testid={`text-priority-${train.id}`}
                      >
                        {train.priority}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground" data-testid={`text-scheduled-${train.id}`}>
                      {formatTime(train.scheduledTime)}
                    </td>
                    <td className="p-4" data-testid={`text-actual-${train.id}`}>
                      {formatTime(train.actualTime)}
                    </td>
                    <td className="p-4" data-testid={`text-delay-${train.id}`}>
                      {formatDelay(train.delay)}
                    </td>
                    <td className="p-4">
                      <Badge 
                        className={getStatusColor(train.status)}
                        data-testid={`badge-status-${train.id}`}
                      >
                        {train.status.replace('_', ' ')}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
