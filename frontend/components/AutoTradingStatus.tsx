import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Zap, TrendingUp, Target, Clock, BarChart3 } from 'lucide-react';
import { useBackend } from '../hooks/useBackend';

export default function AutoTradingStatus() {
  const backend = useBackend();
  
  const { data: autoStatus } = useQuery({
    queryKey: ['auto-trading-status'],
    queryFn: () => backend.trading.getAutoTradingStatus(),
    refetchInterval: 5000,
  });

  if (!autoStatus) {
    return (
      <Card className="bg-gray-900 border-gray-800 animate-pulse">
        <CardHeader>
          <CardTitle className="text-white">Status do Trading Automático</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-32 bg-gray-800 rounded"></div>
        </CardContent>
      </Card>
    );
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white">
          <Zap className="w-5 h-5 text-yellow-400" />
          Trading Automático
          <Badge className={autoStatus.isActive ? 'bg-green-600' : 'bg-red-600'}>
            {autoStatus.isActive ? 'Ativo' : 'Inativo'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {autoStatus.isActive && (
          <div className="bg-green-900/20 border border-green-600 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-green-400" />
              <span className="text-green-400 font-medium">Sistema Operando Automaticamente</span>
            </div>
            <p className="text-green-300 text-sm">
              Análise em tempo real ativa • Execução automática de trades • Gerenciamento de risco ativo
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Trades Executados Hoje</span>
              <span className="text-white font-semibold">{autoStatus.tradesExecuted}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Taxa de Sucesso</span>
              <span className="text-white font-semibold">{autoStatus.successRate.toFixed(1)}%</span>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Performance</span>
                <span className="text-white">{autoStatus.successRate.toFixed(0)}%</span>
              </div>
              <Progress value={autoStatus.successRate} className="h-2" />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">P&L Automático</span>
              <span className={`font-semibold ${autoStatus.totalPnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {formatCurrency(autoStatus.totalPnl)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Última Execução</span>
              <span className="text-white text-sm">
                {new Date(autoStatus.lastExecution).toLocaleTimeString('pt-BR')}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <BarChart3 className="w-3 h-3 text-blue-400" />
              <span className="text-gray-400">Analisando 30 ativos</span>
            </div>
          </div>
        </div>

        {autoStatus.isActive && (
          <div className="border-t border-gray-800 pt-3">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>Próxima análise em tempo real</span>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Contínua</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
