import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileText, AlertTriangle, Info, AlertCircle, RefreshCw } from 'lucide-react';
import { useBackend } from '../hooks/useBackend';

export default function TradingLogs() {
  const backend = useBackend();
  const [selectedLevel, setSelectedLevel] = useState<'info' | 'warning' | 'error' | undefined>();

  const { data: logsData, refetch, isRefetching } = useQuery({
    queryKey: ['trading-logs', selectedLevel],
    queryFn: () => backend.trading.getTradingLogs({ 
      limit: 100,
      level: selectedLevel 
    }),
  });

  const logs = logsData?.logs || [];

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(date));
  };

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'info': return <Info className="w-4 h-4" />;
      case 'warning': return <AlertTriangle className="w-4 h-4" />;
      case 'error': return <AlertCircle className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'info': return 'bg-blue-600 hover:bg-blue-700 text-white';
      case 'warning': return 'bg-yellow-600 hover:bg-yellow-700 text-white';
      case 'error': return 'bg-red-600 hover:bg-red-700 text-white';
      default: return 'bg-gray-600 hover:bg-gray-700 text-white';
    }
  };

  const levels = [
    { value: undefined, label: 'Todos' },
    { value: 'info' as const, label: 'Info' },
    { value: 'warning' as const, label: 'Avisos' },
    { value: 'error' as const, label: 'Erros' },
  ];

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-white">
            <FileText className="w-5 h-5 text-blue-400" />
            Logs do Sistema ({logs.length})
          </CardTitle>
          
          <div className="flex items-center gap-2">
            {/* Level Filter */}
            <div className="flex gap-1">
              {levels.map((level) => (
                <Button
                  key={level.label}
                  variant={selectedLevel === level.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedLevel(level.value)}
                  className={`text-xs text-white ${
                    selectedLevel === level.value 
                      ? 'bg-blue-600 hover:bg-blue-700 border-blue-600' 
                      : 'border-gray-700 bg-gray-800 hover:bg-gray-700'
                  }`}
                >
                  {level.label}
                </Button>
              ))}
            </div>

            {/* Refresh Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isRefetching}
              className="border-gray-700 text-white bg-gray-800 hover:bg-gray-700"
            >
              <RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          {logs.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50 text-gray-400" />
              <p className="text-white">Nenhum log encontrado</p>
            </div>
          ) : (
            <div className="space-y-2">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="border border-gray-800 rounded-lg p-3 bg-gray-950/50"
                >
                  <div className="flex items-start gap-3">
                    <Badge className={`flex items-center gap-1 ${getLevelColor(log.level)} mt-0.5`}>
                      {getLevelIcon(log.level)}
                      {log.level.toUpperCase()}
                    </Badge>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-white text-sm font-medium">{log.message}</p>
                        <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                          {formatDate(log.createdAt)}
                        </span>
                      </div>
                      
                      {log.data && (
                        <div className="mt-2">
                          <details className="text-xs">
                            <summary className="text-gray-400 cursor-pointer hover:text-gray-300">
                              Detalhes
                            </summary>
                            <pre className="mt-1 p-2 bg-gray-900 rounded text-gray-300 overflow-x-auto">
                              {JSON.stringify(log.data, null, 2)}
                            </pre>
                          </details>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
