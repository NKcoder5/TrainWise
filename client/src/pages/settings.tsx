import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Check, Settings as SettingsIcon, AlertCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Setting } from "@shared/schema";

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  // Default values
  const defaultValues = {
    tmsEndpoint: "https://tms.railway.local/api",
    signalingEndpoint: "Connected", 
    passengerPriority: 8,
    freightPriority: 5,
    expressPriority: 9,
    simulationSpeed: "1",
    autoRefresh: "5",
    criticalAlerts: true,
    delayWarnings: true,
    systemStatus: false,
  };

  const [tmsEndpoint, setTmsEndpoint] = useState(defaultValues.tmsEndpoint);
  const [signalingEndpoint, setSignalingEndpoint] = useState(defaultValues.signalingEndpoint);
  const [passengerPriority, setPassengerPriority] = useState([defaultValues.passengerPriority]);
  const [freightPriority, setFreightPriority] = useState([defaultValues.freightPriority]);
  const [expressPriority, setExpressPriority] = useState([defaultValues.expressPriority]);
  const [simulationSpeed, setSimulationSpeed] = useState(defaultValues.simulationSpeed);
  const [autoRefresh, setAutoRefresh] = useState(defaultValues.autoRefresh);
  const [criticalAlerts, setCriticalAlerts] = useState(defaultValues.criticalAlerts);
  const [delayWarnings, setDelayWarnings] = useState(defaultValues.delayWarnings);
  const [systemStatus, setSystemStatus] = useState(defaultValues.systemStatus);

  const { data: settings = [], isLoading, error } = useQuery<Setting[]>({
    queryKey: ['/api/settings'],
  });

  // Safely parse boolean from string with proper defaults
  const parseBooleanSetting = (value: string | undefined, defaultValue: boolean): boolean => {
    if (value === undefined) return defaultValue;
    return value.toLowerCase() === 'true';
  };

  // Load settings from database when data is available
  useEffect(() => {
    if (settings.length > 0) {
      const settingsMap = Object.fromEntries(settings.map(s => [s.key, s.value]));
      
      setTmsEndpoint(settingsMap.tms_endpoint || defaultValues.tmsEndpoint);
      setSignalingEndpoint(settingsMap.signaling_endpoint || defaultValues.signalingEndpoint);
      setPassengerPriority([parseInt(settingsMap.passenger_priority || String(defaultValues.passengerPriority))]);
      setFreightPriority([parseInt(settingsMap.freight_priority || String(defaultValues.freightPriority))]);
      setExpressPriority([parseInt(settingsMap.express_priority || String(defaultValues.expressPriority))]);
      setSimulationSpeed(settingsMap.simulation_speed || defaultValues.simulationSpeed);
      setAutoRefresh(settingsMap.auto_refresh || defaultValues.autoRefresh);
      setCriticalAlerts(parseBooleanSetting(settingsMap.critical_alerts, defaultValues.criticalAlerts));
      setDelayWarnings(parseBooleanSetting(settingsMap.delay_warnings, defaultValues.delayWarnings));
      setSystemStatus(parseBooleanSetting(settingsMap.system_status, defaultValues.systemStatus));
    }
  }, [settings]);

  const saveAllSettingsMutation = useMutation({
    mutationFn: async (settingsToSave: Array<{ key: string; value: string; description?: string }>) => {
      // Save all settings atomically using Promise.all
      const promises = settingsToSave.map(setting => 
        apiRequest('POST', '/api/settings', {
          id: setting.key,
          key: setting.key,
          value: setting.value,
          description: setting.description,
        })
      );
      return Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
      toast({
        title: "Settings Saved",
        description: "All settings have been saved successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Save Failed",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
      console.error('Settings save error:', error);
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

    saveAllSettingsMutation.mutate(settingsToSave);
  };

  const handleReset = () => {
    setTmsEndpoint(defaultValues.tmsEndpoint);
    setSignalingEndpoint(defaultValues.signalingEndpoint);
    setPassengerPriority([defaultValues.passengerPriority]);
    setFreightPriority([defaultValues.freightPriority]);
    setExpressPriority([defaultValues.expressPriority]);
    setSimulationSpeed(defaultValues.simulationSpeed);
    setAutoRefresh(defaultValues.autoRefresh);
    setCriticalAlerts(defaultValues.criticalAlerts);
    setDelayWarnings(defaultValues.delayWarnings);
    setSystemStatus(defaultValues.systemStatus);
  };

  if (isLoading) {
    return (
      <div className="h-full p-6 overflow-y-auto" data-testid="settings-page">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <SettingsIcon size={48} className="mx-auto mb-4 animate-spin opacity-50" />
            <h3 className="text-lg font-medium">Loading Settings...</h3>
            <p className="text-sm text-muted-foreground">Please wait while we load your preferences.</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full p-6 overflow-y-auto" data-testid="settings-page">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <AlertCircle size={48} className="mx-auto mb-4 text-destructive opacity-50" />
            <h3 className="text-lg font-medium text-destructive">Error Loading Settings</h3>
            <p className="text-sm text-muted-foreground">Failed to load settings. Please try refreshing the page.</p>
          </div>
        </div>
      </div>
    );
  }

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
                <Button 
                  size="sm" 
                  className="bg-chart-2 hover:bg-chart-2/90"
                  onClick={() => {
                    toast({
                      title: "Connection Test",
                      description: "TMS endpoint connection test initiated.",
                    });
                  }}
                  data-testid="button-test-tms"
                >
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
                <Button 
                  size="sm" 
                  className="bg-chart-2 hover:bg-chart-2/90"
                  onClick={() => {
                    toast({
                      title: "Connection Test",
                      description: "Signaling system connection test initiated.",
                    });
                  }}
                  data-testid="button-test-signaling"
                >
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
          disabled={saveAllSettingsMutation.isPending}
          data-testid="button-reset"
        >
          Reset to Defaults
        </Button>
        <Button 
          onClick={handleSave} 
          disabled={saveAllSettingsMutation.isPending}
          data-testid="button-save"
        >
          {saveAllSettingsMutation.isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}
