import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Play } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface SimulationResult {
  affectedTrains: number;
  additionalDelay: number;
  throughputImpact: number;
  recoveryTime: number;
  beforeSchedule: Array<{ trainId: string; location: string; time: string }>;
  afterSchedule: Array<{ trainId: string; location: string; time: string; change?: string }>;
}

export default function SimulationPage() {
  const [simulationType, setSimulationType] = useState("train_delay");
  const [description, setDescription] = useState("Delay Train T123 by 5 minutes");
  const [startTime, setStartTime] = useState("13:00");
  const [duration, setDuration] = useState("5");
  const [result, setResult] = useState<SimulationResult | null>(null);

  const simulationMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/simulate', data);
      return response.json();
    },
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const runSimulation = () => {
    simulationMutation.mutate({
      type: simulationType,
      description,
      startTime,
      delay: parseInt(duration),
    });
  };

  return (
    <div className="h-full p-6 overflow-y-auto" data-testid="simulation-page">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">What-If Simulation</h1>
          <p className="text-muted-foreground">Test disruption scenarios and view optimized outcomes</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card data-testid="simulation-input">
          <CardHeader>
            <CardTitle>Scenario Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label>Simulation Type</Label>
                <Select value={simulationType} onValueChange={setSimulationType}>
                  <SelectTrigger data-testid="select-simulation-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="train_delay">Train Delay</SelectItem>
                    <SelectItem value="track_closure">Track Closure</SelectItem>
                    <SelectItem value="signal_malfunction">Signal Malfunction</SelectItem>
                    <SelectItem value="weather_impact">Weather Impact</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Description</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="e.g., Delay Train 101 by 5 minutes due to passenger loading"
                  data-testid="textarea-description"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Start Time</Label>
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    data-testid="input-start-time"
                  />
                </div>
                <div>
                  <Label>Duration (min)</Label>
                  <Input
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    data-testid="input-duration"
                  />
                </div>
              </div>
              
              <Button
                className="w-full"
                onClick={runSimulation}
                disabled={simulationMutation.isPending}
                data-testid="button-run-simulation"
              >
                <Play size={16} className="mr-2" />
                {simulationMutation.isPending ? 'Running...' : 'Run Simulation'}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="simulation-results">
          <CardHeader>
            <CardTitle>Impact Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            {!result ? (
              <div className="text-center text-muted-foreground py-8">
                Configure and run a simulation to see impact analysis
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-md">
                  <span className="text-sm">Affected Trains</span>
                  <span className="font-semibold" data-testid="result-affected-trains">
                    {result.affectedTrains}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-md">
                  <span className="text-sm">Additional Delays</span>
                  <span className="font-semibold text-chart-4" data-testid="result-additional-delay">
                    +{result.additionalDelay} minutes
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-md">
                  <span className="text-sm">Throughput Impact</span>
                  <span className="font-semibold text-destructive" data-testid="result-throughput-impact">
                    {result.throughputImpact}%
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-md">
                  <span className="text-sm">Recovery Time</span>
                  <span className="font-semibold" data-testid="result-recovery-time">
                    {result.recoveryTime} minutes
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {result && (
        <Card data-testid="schedule-comparison">
          <CardHeader>
            <CardTitle>Schedule Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h3 className="text-md font-medium mb-3 text-muted-foreground">
                  Before Simulation
                </h3>
                <div className="space-y-2">
                  {result.beforeSchedule.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-muted/20 rounded"
                      data-testid={`before-schedule-${index}`}
                    >
                      <span className="text-sm">{item.trainId} - {item.location}</span>
                      <span className="text-sm">{item.time}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-md font-medium mb-3 text-chart-2">
                  After Simulation
                </h3>
                <div className="space-y-2">
                  {result.afterSchedule.map((item, index) => (
                    <div
                      key={index}
                      className={`flex items-center justify-between p-2 rounded ${
                        item.change ? 'bg-chart-4/10' : 'bg-muted/20'
                      }`}
                      data-testid={`after-schedule-${index}`}
                    >
                      <span className="text-sm">{item.trainId} - {item.location}</span>
                      <span className={`text-sm ${item.change ? 'text-chart-4' : ''}`}>
                        {item.time} {item.change && `(${item.change})`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
