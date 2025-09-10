import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Check } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Setting } from "@shared/schema";

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [tmsEndpoint, setTmsEndpoint] = useState("https://tms.railway.local/api");
  const [signalingEndpoint, setSignalingEndpoint] = useState("Connected");
  const [passengerPriority, setPassengerPriority] = useState([8]);
  const [freightPriority, setFreightPriority] = useState([5]);
  const [expressPriority, setExpressPriority] = useState([9]);
  const [simulationSpeed, setSimulationSpeed] = useState("1");
  const [autoRefresh, setAutoRefresh] = useState("5");
  const [criticalAlerts, setCriticalAlerts] = useState(true);
  const [delayWarnings, setDelayWarnings] = useState(true);
  const [systemStatus, setSystemStatus] = useState(false);

  const { data: settings = [] } = useQuery<Setting[]>({
    queryKey: ['/api/settings'],
  });

  const saveSettingMutation = useMutation({
    mutationFn: async (setting: { key: string; value: string; description?: string }) => {
      return apiRequest('POST', '/api/settings', {
        id: setting.key,
        key: setting.key,
        value: setting.value,
        description: setting.description,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
      toast({
        title: "Settings Saved",
        description: "Your settings have been saved successfully.",
      });
    },
  });

  const handleSave = () => {
    const settingsToSave = [
      { key: 'tms_endpoint', value: tmsEndpoint, description: 'TMS API endpoint' },
      { key: 'signaling_endpoint', value: signalingEndpoint, description: 'Signaling system endpoint' },
      { key: 'passenger_priority', value: passengerPriority[0].toString(), description: 'Passenger train priority weight' },
      { key: 'freight_priority', value: freightPriority[0].toString(), description: 'Freight train priority weight' },
      { key: 'express_priority', value: expressPriority[0].toString(), description: 'Express service priority weight' },
      { key: 'simulation_speed', value: simulationSpeed, description: 'Simulation speed multiplier' },
      { key: 'auto_refresh', value: autoRefresh, description: 'Auto-refresh interval in seconds' },
      { key: 'critical_alerts', value: criticalAlerts.toString(), description: 'Enable critical alerts' },
      { key: 'delay_warnings', value: delayWarnings.toString(), description: 'Enable delay warnings' },
      { key: 'system_status', value: systemStatus.toString(), description: 'Enable system status notifications' },
    ];

    settingsToSave.forEach(setting => {
      saveSettingMutation.mutate(setting);
    });
  };

  const handleReset = () => {
    setTmsEndpoint("https://tms.railway.local/api");
    setSignalingEndpoint("Connected");
    setPassengerPriority([8]);
    setFreightPriority([5]);
    setExpressPriority([9]);
    setSimulationSpeed("1");
    setAutoRefresh("5");
    setCriticalAlerts(true);
    setDelayWarnings(true);
    setSystemStatus(false);
  };

  return (
    <div className="h-full p-6 overflow-y-auto" data-testid="settings-page">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Configure system preferences and integrations</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Integration */}
        <Card data-testid="system-integration">
          <CardHeader>
            <CardTitle>System Integration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Traffic Management System</Label>
              <div className="flex space-x-2 mt-1">
                <Input
                  value={tmsEndpoint}
                  onChange={(e) => setTmsEndpoint(e.target.value)}
                  placeholder="TMS API Endpoint"
                  className="flex-1"
                  data-testid="input-tms-endpoint"
                />
                <Button size="sm" className="bg-chart-2 hover:bg-chart-2/90">
                  <Check size={16} />
                </Button>
              </div>
            </div>
            <div>
              <Label>Signaling System</Label>
              <div className="flex space-x-2 mt-1">
                <Input
                  value={signalingEndpoint}
                  onChange={(e) => setSignalingEndpoint(e.target.value)}
                  placeholder="Signaling API Endpoint"
                  className="flex-1"
                  data-testid="input-signaling-endpoint"
                />
                <Button size="sm" className="bg-chart-2 hover:bg-chart-2/90">
                  <Check size={16} />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Priority Configuration */}
        <Card data-testid="priority-configuration">
          <CardHeader>
            <CardTitle>Priority Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Passenger Train Priority</Label>
                <span className="text-sm text-muted-foreground">{passengerPriority[0]}</span>
              </div>
              <Slider
                value={passengerPriority}
                onValueChange={setPassengerPriority}
                min={1}
                max={10}
                step={1}
                className="w-full"
                data-testid="slider-passenger-priority"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Freight Train Priority</Label>
                <span className="text-sm text-muted-foreground">{freightPriority[0]}</span>
              </div>
              <Slider
                value={freightPriority}
                onValueChange={setFreightPriority}
                min={1}
                max={10}
                step={1}
                className="w-full"
                data-testid="slider-freight-priority"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Express Service Priority</Label>
                <span className="text-sm text-muted-foreground">{expressPriority[0]}</span>
              </div>
              <Slider
                value={expressPriority}
                onValueChange={setExpressPriority}
                min={1}
                max={10}
                step={1}
                className="w-full"
                data-testid="slider-express-priority"
              />
            </div>
          </CardContent>
        </Card>

        {/* Simulation Controls */}
        <Card data-testid="simulation-controls">
          <CardHeader>
            <CardTitle>Simulation Controls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Simulation Speed</Label>
              <Select value={simulationSpeed} onValueChange={setSimulationSpeed}>
                <SelectTrigger className="mt-1" data-testid="select-simulation-speed">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Real-time</SelectItem>
                  <SelectItem value="2">2x Speed</SelectItem>
                  <SelectItem value="5">5x Speed</SelectItem>
                  <SelectItem value="10">10x Speed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Auto-refresh Interval</Label>
              <Select value={autoRefresh} onValueChange={setAutoRefresh}>
                <SelectTrigger className="mt-1" data-testid="select-auto-refresh">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 seconds</SelectItem>
                  <SelectItem value="10">10 seconds</SelectItem>
                  <SelectItem value="30">30 seconds</SelectItem>
                  <SelectItem value="60">1 minute</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card data-testid="notification-settings">
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Critical Alerts</Label>
              <Switch
                checked={criticalAlerts}
                onCheckedChange={setCriticalAlerts}
                data-testid="switch-critical-alerts"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Delay Warnings</Label>
              <Switch
                checked={delayWarnings}
                onCheckedChange={setDelayWarnings}
                data-testid="switch-delay-warnings"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>System Status</Label>
              <Switch
                checked={systemStatus}
                onCheckedChange={setSystemStatus}
                data-testid="switch-system-status"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex justify-end space-x-4">
        <Button 
          variant="secondary" 
          onClick={handleReset}
          data-testid="button-reset"
        >
          Reset to Defaults
        </Button>
        <Button 
          onClick={handleSave} 
          disabled={saveSettingMutation.isPending}
          data-testid="button-save"
        >
          {saveSettingMutation.isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}
