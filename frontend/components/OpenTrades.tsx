import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Clock, Target, Shield, BarChart3 } from 'lucide-react';
import { useBackend } from '../hooks/useBackend';

export default function OpenTrades() {
  const backend = useBackend();
  
  const { data: tradesData } = useQuery({
    queryKey: ['open-trades'],
    queryFn: () => backend.trading.getOpenTrades(),
  });

  const trades = tradesData?.trades || [];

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

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-400" />
          Posições Abertas ({trades.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {trades.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Nenhuma posição aberta no momento</p>
          </div>
        ) : (
          <div className="space-y-4">
            {trades.map((trade) => (
              <div
                key={trade.id}
                className="border border-gray-800 rounded-lg p-4 bg-gray-950/50"
              >
                <div className="flex items-center justify-between mb-3">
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

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400">Entrada</p>
                    <p className="font-semibold">{formatCurrency(trade.entryPrice)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Atual</p>
                    <p className="font-semibold">{formatCurrency(trade.currentPrice)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Quantidade</p>
                    <p className="font-semibold">{trade.quantity.toFixed(6)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-gray-400" />
                    <span className="text-gray-400">{formatDuration(trade.durationMinutes)}</span>
                  </div>
                </div>

                {(trade.stopLoss || trade.takeProfit) && (
                  <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-gray-800 text-sm">
                    {trade.stopLoss && (
                      <div className="flex items-center gap-2">
                        <Shield className="w-3 h-3 text-red-400" />
                        <span className="text-gray-400">Stop Loss:</span>
                        <span className="text-red-400">{formatCurrency(trade.stopLoss)}</span>
                      </div>
                    )}
                    {trade.takeProfit && (
                      <div className="flex items-center gap-2">
                        <Target className="w-3 h-3 text-green-400" />
                        <span className="text-gray-400">Take Profit:</span>
                        <span className="text-green-400">{formatCurrency(trade.takeProfit)}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
