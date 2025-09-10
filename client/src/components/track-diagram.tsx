import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefreshCw } from "lucide-react";
import type { Train, Track } from "@shared/schema";

export default function TrackDiagram() {
  const { data: trains = [], refetch: refetchTrains } = useQuery<Train[]>({
    queryKey: ['/api/trains'],
  });

  const { data: tracks = [] } = useQuery<Track[]>({
    queryKey: ['/api/tracks'],
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational':
        return 'status-operational';
      case 'maintenance':
        return 'status-warning';
      case 'closed':
        return 'status-critical';
      default:
        return 'status-operational';
    }
  };

  const getTrainsOnTrack = (trackId: string) => {
    return trains.filter(train => train.currentTrack === trackId);
  };

  return (
    <Card data-testid="track-diagram">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Track Layout & Train Positions</CardTitle>
          <div className="flex items-center space-x-4">
            <Button 
              onClick={() => refetchTrains()} 
              size="sm" 
              data-testid="button-refresh-tracks"
            >
              <RefreshCw size={16} className="mr-1" />
              Refresh
            </Button>
            <Select>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="All Tracks" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tracks</SelectItem>
                <SelectItem value="1-2">Track 1-2</SelectItem>
                <SelectItem value="3-4">Track 3-4</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="bg-muted/30 rounded-lg p-8 min-h-[300px]" data-testid="track-visualization">
          {tracks.map((track) => {
            const trainsOnTrack = getTrainsOnTrack(track.id);
            
            return (
              <div key={track.id} className="mb-8">
                <div className="flex items-center mb-2">
                  <span className="text-sm font-medium w-16">{track.name}</span>
                  <span className={`status-dot ${getStatusColor(track.status)}`}></span>
                  <span className="text-xs text-muted-foreground capitalize">
                    {track.status}
                  </span>
                </div>
                
                <div className="track-line relative" data-testid={`track-${track.id}`}>
                  <div className="track-segment" style={{ left: '10%' }}>
                    Platform A
                  </div>
                  <div className="track-segment" style={{ left: '40%' }}>
                    Junction X
                  </div>
                  <div className="track-segment" style={{ left: '70%' }}>
                    Platform B
                  </div>
                  
                  {/* Render trains on this track */}
                  {trainsOnTrack.map((train) => (
                    <div
                      key={train.id}
                      className="absolute top-[-8px] cursor-pointer"
                      style={{ left: `${train.position || 25}%` }}
                      title={`${train.name} - ${train.status}`}
                      data-testid={`train-position-${train.id}`}
                    >
                      <div className="train-icon"></div>
                      <div className="text-xs text-primary mt-1">
                        {train.id}
                      </div>
                    </div>
                  ))}
                  
                  {track.status === 'maintenance' && (
                    <div className="absolute inset-0 bg-destructive/20 rounded"></div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
