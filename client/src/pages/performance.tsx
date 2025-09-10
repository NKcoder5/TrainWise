import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingDown, Train, PieChart, Clock } from "lucide-react";

interface KPIs {
  activeTrains: number;
  onTimePercentage: number;
  avgDelay: number;
  throughput: number;
  utilization: number;
  delayReduction: number;
}

interface PerformanceMetrics {
  punctualityTrend: Array<{ time: string; value: number }>;
  delayDistribution: Array<{ category: string; value: number }>;
}

export default function PerformancePage() {
  const { data: kpis } = useQuery<KPIs>({
    queryKey: ['/api/kpis'],
  });

  const { data: metrics } = useQuery<PerformanceMetrics>({
    queryKey: ['/api/performance-metrics'],
  });

  return (
    <div className="h-full p-6 overflow-y-auto" data-testid="performance-page">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Performance Dashboard</h1>
          <p className="text-muted-foreground">Key metrics and system performance indicators</p>
        </div>
        <div className="flex space-x-2">
          <Select defaultValue="24h">
            <SelectTrigger data-testid="select-time-range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">Last 24 Hours</SelectItem>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <Card data-testid="kpi-delay-reduction">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Delay Reduction</p>
                <p className="text-2xl font-bold text-chart-2">
                  {kpis ? `${kpis.delayReduction}%` : '--'}
                </p>
              </div>
              <div className="w-12 h-12 bg-chart-2/20 rounded-full flex items-center justify-center">
                <TrendingDown className="text-chart-2" size={24} />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">+5% from last week</p>
          </CardContent>
        </Card>
        
        <Card data-testid="kpi-throughput">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Section Throughput</p>
                <p className="text-2xl font-bold">
                  {kpis ? `${kpis.throughput}/hr` : '--/hr'}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                <Train className="text-primary" size={24} />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Target: 25/hr</p>
          </CardContent>
        </Card>
        
        <Card data-testid="kpi-utilization">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Track Utilization</p>
                <p className="text-2xl font-bold text-chart-4">
                  {kpis ? `${kpis.utilization}%` : '--%'}
                </p>
              </div>
              <div className="w-12 h-12 bg-chart-4/20 rounded-full flex items-center justify-center">
                <PieChart className="text-chart-4" size={24} />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Optimal range: 80-90%</p>
          </CardContent>
        </Card>
        
        <Card data-testid="kpi-on-time">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">On-Time Performance</p>
                <p className="text-2xl font-bold text-chart-2">
                  {kpis ? `${Math.round(kpis.onTimePercentage)}%` : '--%'}
                </p>
              </div>
              <div className="w-12 h-12 bg-chart-2/20 rounded-full flex items-center justify-center">
                <Clock className="text-chart-2" size={24} />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">+2.1% from yesterday</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="punctuality-chart">
          <CardHeader>
            <CardTitle>Punctuality Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-muted/20 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <PieChart size={48} className="mx-auto text-muted-foreground mb-2" />
                <p className="text-muted-foreground">
                  Punctuality trend chart would be displayed here
                </p>
                {metrics && (
                  <div className="mt-4 space-y-2">
                    {metrics.punctualityTrend?.map((point: any, index: number) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span>{point.time}</span>
                        <span>{point.value}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card data-testid="delay-distribution-chart">
          <CardHeader>
            <CardTitle>Delay Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-muted/20 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <PieChart size={48} className="mx-auto text-muted-foreground mb-2" />
                <p className="text-muted-foreground">
                  Delay distribution chart would be displayed here
                </p>
                {metrics && (
                  <div className="mt-4 space-y-2">
                    {metrics.delayDistribution?.map((item: any, index: number) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span>{item.category}</span>
                        <span>{item.value}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
