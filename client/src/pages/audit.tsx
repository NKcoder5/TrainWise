import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, History } from "lucide-react";
import type { AuditLog } from "@shared/schema";

export default function AuditPage() {
  const [searchDate, setSearchDate] = useState("");

  const { data: auditLogs = [] } = useQuery<AuditLog[]>({
    queryKey: ['/api/audit-logs'],
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'bg-chart-2/20 text-chart-2';
      case 'rejected':
      case 'overridden':
        return 'bg-destructive/20 text-destructive';
      default:
        return 'bg-muted/20 text-muted-foreground';
    }
  };

  const formatTimestamp = (timestamp: Date | string | null) => {
    if (!timestamp) return '--';
    return new Date(timestamp).toLocaleString();
  };

  const filteredLogs = auditLogs.filter(log => {
    if (!searchDate) return true;
    const logDate = new Date(log.timestamp!).toDateString();
    const filterDate = new Date(searchDate).toDateString();
    return logDate === filterDate;
  });

  return (
    <div className="h-full p-6 overflow-y-auto" data-testid="audit-page">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Audit & History</h1>
          <p className="text-muted-foreground">Review past decisions and system actions</p>
        </div>
        <div className="flex space-x-2">
          <Input
            type="date"
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
            className="w-40"
            data-testid="input-search-date"
          />
          <Button data-testid="button-search">
            <Search size={16} className="mr-1" />
            Search
          </Button>
        </div>
      </div>

      <Card data-testid="decision-log">
        <CardHeader>
          <CardTitle>Decision Log</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredLogs.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-muted-foreground mb-2">
                <History size={48} className="mx-auto opacity-50" />
              </div>
              <h3 className="text-lg font-medium">No Audit Logs</h3>
              <p className="text-sm text-muted-foreground">
                {searchDate ? "No logs found for the selected date." : "No audit logs available yet."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredLogs.map((entry) => (
                <div 
                  key={entry.id} 
                  className="p-4 hover:bg-muted/50"
                  data-testid={`audit-entry-${entry.id}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="font-medium" data-testid={`text-action-${entry.id}`}>
                          {entry.action}
                        </span>
                        <Badge 
                          className={getStatusColor(entry.status)}
                          data-testid={`badge-status-${entry.id}`}
                        >
                          {entry.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2" data-testid={`text-description-${entry.id}`}>
                        {entry.description}
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                        <span data-testid={`text-timestamp-${entry.id}`}>
                          {formatTimestamp(entry.timestamp)}
                        </span>
                        <span data-testid={`text-user-${entry.id}`}>
                          {entry.userId}
                        </span>
                        {entry.trainId && (
                          <span data-testid={`text-train-${entry.id}`}>
                            Train {entry.trainId}
                          </span>
                        )}
                      </div>
                    </div>
                    <Button 
                      variant="secondary" 
                      size="sm"
                      data-testid={`button-details-${entry.id}`}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
