import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, TrendingDown, BarChart3, Target, Activity, DollarSign } from 'lucide-react';
import backend from '~backend/client';

export default function MarketAnalysis() {
  const { data: analysis } = useQuery({
    queryKey: ['market-analysis'],
    queryFn: () => backend.trading.getMarketAnalysis({}),
  });

  if (!analysis) {
    return (
      <Card className="bg-gray-900 border-gray-800 animate-pulse">
        <CardHeader>
          <CardTitle>Análise de Mercado</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 bg-gray-800 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'buy': return 'bg-green-600 hover:bg-green-700';
      case 'sell': return 'bg-red-600 hover:bg-red-700';
      default: return 'bg-gray-600 hover:bg-gray-700';
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'buy': return <TrendingUp className="w-3 h-3" />;
      case 'sell': return <TrendingDown className="w-3 h-3" />;
      default: return <Activity className="w-3 h-3" />;
    }
  };

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case 'accumulation': return 'text-blue-400';
      case 'markup': return 'text-green-400';
      case 'distribution': return 'text-yellow-400';
      case 'markdown': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'bullish': return 'text-green-400';
      case 'bearish': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'risk_on': return 'text-green-400';
      case 'risk_off': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-400" />
          Análise de Mercado
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Trading Signal */}
        <div className="border border-gray-800 rounded-lg p-4 bg-gray-950/50">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-white">Sinal de Trading</h3>
            <Badge className={`flex items-center gap-1 ${getActionColor(analysis.action)}`}>
              {getActionIcon(analysis.action)}
              {analysis.action.toUpperCase()}
            </Badge>
          </div>
          
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Confiança</span>
                <span className="text-white">{(analysis.confidence * 100).toFixed(0)}%</span>
              </div>
              <Progress value={analysis.confidence * 100} className="h-2" />
            </div>

            {analysis.entryPrice && (
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-gray-400">Entrada</p>
                  <p className="font-semibold text-white">{formatCurrency(analysis.entryPrice)}</p>
                </div>
                {analysis.stopLoss && (
                  <div>
                    <p className="text-gray-400">Stop Loss</p>
                    <p className="font-semibold text-red-400">{formatCurrency(analysis.stopLoss)}</p>
                  </div>
                )}
                {analysis.takeProfit && (
                  <div>
                    <p className="text-gray-400">Take Profit</p>
                    <p className="font-semibold text-green-400">{formatCurrency(analysis.takeProfit)}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Wyckoff Analysis */}
        <div className="border border-gray-800 rounded-lg p-4 bg-gray-950/50">
          <h3 className="font-semibold text-white mb-3">Análise Wyckoff</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Fase</span>
              <span className={`font-semibold capitalize ${getPhaseColor(analysis.wyckoff.phase)}`}>
                {analysis.wyckoff.phase}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Confiança</span>
              <span className="text-white">{(analysis.wyckoff.confidence * 100).toFixed(0)}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Volume</span>
              <Badge variant={analysis.wyckoff.volumeConfirmation ? 'default' : 'secondary'}>
                {analysis.wyckoff.volumeConfirmation ? 'Confirmado' : 'Não Confirmado'}
              </Badge>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">Ação do Preço</p>
              <p className="text-white text-sm">{analysis.wyckoff.priceAction}</p>
            </div>
          </div>
        </div>

        {/* VWAP Analysis */}
        <div className="border border-gray-800 rounded-lg p-4 bg-gray-950/50">
          <h3 className="font-semibold text-white mb-3">Análise VWAP</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Valor</span>
              <span className="text-white font-semibold">{formatCurrency(analysis.vwap.value)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Tendência</span>
              <span className={`font-semibold capitalize ${getTrendColor(analysis.vwap.trend)}`}>
                {analysis.vwap.trend}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Distância</span>
              <span className="text-white">
                {formatCurrency(analysis.vwap.distance)} ({analysis.vwap.distancePercentage.toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>

        {/* SPX Analysis */}
        <div className="border border-gray-800 rounded-lg p-4 bg-gray-950/50">
          <h3 className="font-semibold text-white mb-3">Análise SPX GEx</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Preço</span>
              <span className="text-white font-semibold">{analysis.spx.price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Variação</span>
              <span className={`font-semibold ${analysis.spx.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {analysis.spx.change >= 0 ? '+' : ''}{analysis.spx.change.toFixed(2)} ({analysis.spx.changePercentage.toFixed(2)}%)
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Correlação</span>
              <span className="text-white capitalize">{analysis.spx.correlation}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Sentimento</span>
              <span className={`font-semibold capitalize ${getSentimentColor(analysis.spx.sentiment)}`}>
                {analysis.spx.sentiment.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
