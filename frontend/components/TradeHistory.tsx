import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, History, ChevronLeft, ChevronRight } from 'lucide-react';
import { useBackend } from '../hooks/useBackend';

export default function TradeHistory() {
  const backend = useBackend();
  const [page, setPage] = useState(0);
  const limit = 20;

  const { data: historyData } = useQuery({
    queryKey: ['trade-history', page],
    queryFn: () => backend.trading.getTradeHistory({ 
      limit, 
      offset: page * limit 
    }),
  });

  const trades = historyData?.trades || [];
  const total = historyData?.total || 0;
  const totalPages = Math.ceil(total / limit);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  };

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5 text-blue-400" />
            Histórico de Trades ({total})
          </CardTitle>
          
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(Math.max(0, page - 1))}
                disabled={page === 0}
                className="border-gray-700"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm text-gray-400">
                Página {page + 1} de {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                disabled={page === totalPages - 1}
                className="border-gray-700"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {trades.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <History className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Nenhum trade encontrado</p>
          </div>
        ) : (
          <div className="space-y-3">
            {trades.map((trade) => (
              <div
                key={trade.id}
                className="border border-gray-800 rounded-lg p-4 bg-gray-950/50"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={trade.side === 'long' ? 'default' : 'destructive'}
                      className={`flex items-center gap-1 ${
                        trade.side === 'long'
                          ? 'bg-green-600 hover:bg-green-700'
                          : 'bg-red-600 hover:bg-red-700'
                      }`}
                    >
                      {trade.side === 'long' ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingDown className="w-3 h-3" />
                      )}
                      {trade.side.toUpperCase()}
                    </Badge>
                    <span className="font-semibold text-white">{trade.symbol}</span>
                    <span className="text-sm text-gray-400">
                      {formatDate(trade.entryTime)}
                    </span>
                  </div>
                  <div className="text-right">
                    <div
                      className={`text-lg font-bold ${
                        trade.pnl >= 0 ? 'text-green-400' : 'text-red-400'
                      }`}
                    >
                      {formatCurrency(trade.pnl)}
                    </div>
                    <div
                      className={`text-sm ${
                        trade.pnlPercentage >= 0 ? 'text-green-400' : 'text-red-400'
                      }`}
                    >
                      {trade.pnlPercentage >= 0 ? '+' : ''}{trade.pnlPercentage.toFixed(2)}%
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400">Entrada</p>
                    <p className="font-semibold">{formatCurrency(trade.entryPrice)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Saída</p>
                    <p className="font-semibold">{formatCurrency(trade.currentPrice)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Quantidade</p>
                    <p className="font-semibold">{trade.quantity.toFixed(6)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Duração</p>
                    <p className="font-semibold">{formatDuration(trade.durationMinutes)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Saída</p>
                    <p className="font-semibold">
                      {trade.exitTime ? formatDate(trade.exitTime) : '-'}
                    </p>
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
