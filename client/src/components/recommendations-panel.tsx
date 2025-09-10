import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot, Check, X, Lightbulb } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { Recommendation } from "@shared/schema";

export default function RecommendationsPanel() {
  const queryClient = useQueryClient();
  
  const { data: recommendations = [] } = useQuery<Recommendation[]>({
    queryKey: ['/api/recommendations'],
  });

  const updateRecommendationMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return apiRequest('PATCH', `/api/recommendations/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/recommendations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/audit-logs'] });
    },
  });

  const pendingRecommendations = recommendations.filter(rec => rec.status === 'pending');

  return (
    <Card data-testid="recommendations-panel">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Bot className="text-primary mr-2" size={20} />
          AI Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent>
        {pendingRecommendations.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-muted-foreground mb-2">
              <Bot size={48} className="mx-auto opacity-50" />
            </div>
            <h3 className="text-lg font-medium">No Recommendations</h3>
            <p className="text-sm text-muted-foreground">
              AI system is monitoring for optimization opportunities.
            </p>
          </div>
        ) : (
          <div className="space-y-4" data-testid="recommendations-list">
            {pendingRecommendations.map((recommendation) => (
              <div
                key={recommendation.id}
                className="p-4 bg-primary/10 border border-primary/20 rounded-md"
                data-testid={`recommendation-${recommendation.id}`}
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <Lightbulb className="text-primary-foreground" size={16} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium mb-2" data-testid={`text-recommendation-title-${recommendation.id}`}>
                      {recommendation.title}
                    </p>
                    <p className="text-sm text-muted-foreground mb-3" data-testid={`text-recommendation-description-${recommendation.id}`}>
                      {recommendation.description}
                    </p>
                    {recommendation.confidence && (
                      <p className="text-xs text-muted-foreground mb-3">
                        Confidence: {Math.round(recommendation.confidence * 100)}%
                      </p>
                    )}
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        onClick={() => updateRecommendationMutation.mutate({
                          id: recommendation.id,
                          status: 'accepted'
                        })}
                        disabled={updateRecommendationMutation.isPending}
                        data-testid={`button-accept-${recommendation.id}`}
                      >
                        <Check size={14} className="mr-1" />
                        Accept
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => updateRecommendationMutation.mutate({
                          id: recommendation.id,
                          status: 'rejected'
                        })}
                        disabled={updateRecommendationMutation.isPending}
                        data-testid={`button-override-${recommendation.id}`}
                      >
                        <X size={14} className="mr-1" />
                        Override
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
