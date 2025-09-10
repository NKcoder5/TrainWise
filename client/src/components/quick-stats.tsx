import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface KPIs {
  activeTrains: number;
  onTimePercentage: number;
  avgDelay: number;
  throughput: number;
  utilization: number;
  delayReduction: number;
}

export default function QuickStats() {
  const { data: kpis } = useQuery<KPIs>({
    queryKey: ['/api/kpis'],
  });

  if (!kpis) {
    return (
      <Card data-testid="quick-stats">
        <CardHeader>
          <CardTitle>Quick Stats</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="h-4 bg-muted rounded w-20 animate-pulse"></div>
                <div className="h-6 bg-muted rounded w-12 animate-pulse"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="quick-stats">
      <CardHeader>
        <CardTitle>Quick Stats</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Active Trains</span>
            <span className="text-lg font-semibold" data-testid="stat-active-trains">
              {kpis.activeTrains}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">On Time</span>
            <span className="text-lg font-semibold text-chart-2" data-testid="stat-on-time">
              {Math.round(kpis.onTimePercentage)}%
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Avg Delay</span>
            <span className="text-lg font-semibold text-chart-4" data-testid="stat-avg-delay">
              {kpis.avgDelay.toFixed(1)} min
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Throughput</span>
            <span className="text-lg font-semibold" data-testid="stat-throughput">
              {kpis.throughput}/hr
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
