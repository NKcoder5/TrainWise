import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, History, Download, Filter, User, Calendar, ClipboardList } from "lucide-react";
import type { AuditLog } from "@shared/schema";

export default function AuditPage() {
  const [searchDate, setSearchDate] = useState("");
  const [searchAction, setSearchAction] = useState("");
  const [filterUser, setFilterUser] = useState("__all__");
  const [filterStatus, setFilterStatus] = useState("__all__");
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const { data: auditLogs = [], isLoading, error } = useQuery<AuditLog[]>({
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
    // Date filter
    if (searchDate) {
      const logDate = new Date(log.timestamp!).toDateString();
      const filterDate = new Date(searchDate).toDateString();
      if (logDate !== filterDate) return false;
    }
    
    // Action search filter
    if (searchAction && !log.action.toLowerCase().includes(searchAction.toLowerCase())) {
      return false;
    }
    
    // User filter
    if (filterUser && filterUser !== "__all__" && log.userId !== filterUser) {
      return false;
    }
    
    // Status filter
    if (filterStatus && filterStatus !== "__all__" && log.status !== filterStatus) {
      return false;
    }
    
    return true;
  });

  // Get unique users and statuses for filter dropdowns
  const uniqueUsers = Array.from(new Set(auditLogs.map(log => log.userId)));
  const uniqueStatuses = Array.from(new Set(auditLogs.map(log => log.status)));

  const clearFilters = () => {
    setSearchDate("");
    setSearchAction("");
    setFilterUser("__all__");
    setFilterStatus("__all__");
  };

  const escapeCsvField = (field: string): string => {
    // Convert to string and handle null/undefined
    const str = String(field || '');
    
    // Neutralize formula-leading characters to prevent CSV injection
    const formulaStartChars = ['=', '+', '-', '@'];
    let escaped = str;
    if (formulaStartChars.some(char => str.startsWith(char))) {
      escaped = `'${str}`;
    }
    
    // Escape quotes by doubling them
    escaped = escaped.replace(/"/g, '""');
    
    return `"${escaped}"`;
  };

  const exportToCSV = () => {
    const headers = ['Timestamp', 'Action', 'User', 'Status', 'Description', 'Train ID'];
    const csvData = filteredLogs.map(log => [
      escapeCsvField(formatTimestamp(log.timestamp)),
      escapeCsvField(log.action),
      escapeCsvField(log.userId),
      escapeCsvField(log.status),
      escapeCsvField(log.description),
      escapeCsvField(log.trainId || '')
    ]);
    
    const csvContent = [headers.map(escapeCsvField), ...csvData]
      .map(row => row.join(','))
      .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full p-6 overflow-y-auto" data-testid="audit-page">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">Audit & History</h1>
            <p className="text-muted-foreground">Review past decisions and system actions</p>
          </div>
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              onClick={exportToCSV}
              data-testid="button-export"
            >
              <Download size={16} className="mr-1" />
              Export CSV
            </Button>
          </div>
        </div>
        
        {/* Enhanced Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Date</label>
                <Input
                  type="date"
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  data-testid="input-search-date"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Action</label>
                <Input
                  placeholder="Search actions..."
                  value={searchAction}
                  onChange={(e) => setSearchAction(e.target.value)}
                  data-testid="input-search-action"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">User</label>
                <Select value={filterUser} onValueChange={setFilterUser}>
                  <SelectTrigger data-testid="select-filter-user">
                    <SelectValue placeholder="All users" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__all__">All users</SelectItem>
                    {uniqueUsers.map(user => (
                      <SelectItem key={user} value={user}>{user}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Status</label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger data-testid="select-filter-status">
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__all__">All statuses</SelectItem>
                    {uniqueStatuses.map(status => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-end space-x-2">
                <Button 
                  variant="outline" 
                  onClick={clearFilters}
                  className="flex-1"
                  data-testid="button-clear-filters"
                >
                  <Filter size={16} className="mr-1" />
                  Clear
                </Button>
              </div>
            </div>
            
            <div className="mt-4 text-sm text-muted-foreground">
              Showing {filteredLogs.length} of {auditLogs.length} log entries
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="decision-log">
        <CardHeader>
          <CardTitle>Decision Log</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="text-muted-foreground mb-2">
                <History size={48} className="mx-auto opacity-50 animate-pulse" />
              </div>
              <h3 className="text-lg font-medium">Loading Audit Logs...</h3>
              <p className="text-sm text-muted-foreground">
                Please wait while we fetch the audit history.
              </p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <div className="text-muted-foreground mb-2">
                <History size={48} className="mx-auto opacity-50 text-destructive" />
              </div>
              <h3 className="text-lg font-medium text-destructive">Error Loading Audit Logs</h3>
              <p className="text-sm text-muted-foreground">
                Failed to load audit history. Please try refreshing the page.
              </p>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-muted-foreground mb-2">
                <History size={48} className="mx-auto opacity-50" />
              </div>
              <h3 className="text-lg font-medium">No Audit Logs</h3>
              <p className="text-sm text-muted-foreground">
                {searchDate || searchAction || (filterUser && filterUser !== "__all__") || (filterStatus && filterStatus !== "__all__") ? "No logs match the current filters." : "No audit logs available yet."}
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
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          variant="secondary" 
                          size="sm"
                          onClick={() => setSelectedLog(entry)}
                          data-testid={`button-details-${entry.id}`}
                        >
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle className="flex items-center space-x-2">
                            <ClipboardList size={20} />
                            <span>Audit Log Details</span>
                          </DialogTitle>
                        </DialogHeader>
                        {selectedLog && (
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="text-sm font-medium text-muted-foreground">Action</label>
                                <p className="font-medium">{selectedLog.action}</p>
                              </div>
                              <div>
                                <label className="text-sm font-medium text-muted-foreground">Status</label>
                                <Badge className={getStatusColor(selectedLog.status)}>
                                  {selectedLog.status}
                                </Badge>
                              </div>
                              <div>
                                <label className="text-sm font-medium text-muted-foreground">User</label>
                                <p className="flex items-center space-x-1">
                                  <User size={16} />
                                  <span>{selectedLog.userId}</span>
                                </p>
                              </div>
                              <div>
                                <label className="text-sm font-medium text-muted-foreground">Timestamp</label>
                                <p className="flex items-center space-x-1">
                                  <Calendar size={16} />
                                  <span>{formatTimestamp(selectedLog.timestamp)}</span>
                                </p>
                              </div>
                              {selectedLog.trainId && (
                                <div>
                                  <label className="text-sm font-medium text-muted-foreground">Train ID</label>
                                  <p>{selectedLog.trainId}</p>
                                </div>
                              )}
                              {selectedLog.recommendationId && (
                                <div>
                                  <label className="text-sm font-medium text-muted-foreground">Recommendation ID</label>
                                  <p className="text-xs font-mono">{selectedLog.recommendationId}</p>
                                </div>
                              )}
                            </div>
                            <div>
                              <label className="text-sm font-medium text-muted-foreground">Description</label>
                              <p className="mt-1 p-3 bg-muted rounded-md">{selectedLog.description}</p>
                            </div>
                            <div>
                              <label className="text-sm font-medium text-muted-foreground">Log ID</label>
                              <p className="text-xs font-mono text-muted-foreground">{selectedLog.id}</p>
                            </div>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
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
