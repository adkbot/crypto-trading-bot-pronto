import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, DollarSign, Target, Clock, BarChart3, AlertTriangle } from 'lucide-react';
import { useBackend } from '../hooks/useBackend';

export default function PerformancePanel() {
  const backend = useBackend();
  
  const { data: status } = useQuery({
    queryKey: ['bot-status'],
    queryFn: () => backend.trading.getBotStatus(),
  });

  if (!status) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="bg-gray-900 border-gray-800 animate-pulse">
            <CardContent className="p-4">
              <div className="h-16 bg-gray-800 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const formatCurrency = (value: number) => {
    if (value === 0) {
      return 'Não conectado';
    }
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    if (status.currentBalance === 0) {
      return 'N/A';
    }
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const isConnected = status.hasCredentials && status.currentBalance > 0;

  const metrics = [
    {
      title: 'P&L Total',
      value: isConnected ? formatCurrency(status.totalPnl) : 'Não conectado',
      percentage: isConnected ? formatPercentage(status.totalPnlPercentage) : undefined,
      icon: status.totalPnl >= 0 ? TrendingUp : TrendingDown,
      color: isConnected ? (status.totalPnl >= 0 ? 'text-green-400' : 'text-red-400') : 'text-yellow-400',
      bgColor: isConnected ? (status.totalPnl >= 0 ? 'bg-green-900/20' : 'bg-red-900/20') : 'bg-yellow-900/20',
    },
    {
      title: 'Saldo Atual',
      value: formatCurrency(status.currentBalance),
      icon: isConnected ? DollarSign : AlertTriangle,
      color: isConnected ? 'text-blue-400' : 'text-yellow-400',
      bgColor: isConnected ? 'bg-blue-900/20' : 'bg-yellow-900/20',
    },
    {
      title: 'Capital em Risco',
      value: isConnected ? formatCurrency(status.capitalAtRisk) : 'Não conectado',
      icon: Target,
      color: isConnected ? 'text-yellow-400' : 'text-gray-400',
      bgColor: isConnected ? 'bg-yellow-900/20' : 'bg-gray-900/20',
    },
    {
      title: 'Posições Abertas',
      value: status.openTrades.toString(),
      icon: BarChart3,
      color: 'text-purple-400',
      bgColor: 'bg-purple-900/20',
    },
    {
      title: 'Trades Hoje',
      value: status.todayTrades.toString(),
      icon: Clock,
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-900/20',
    },
    {
      title: 'Saldo Disponível',
      value: isConnected ? formatCurrency(status.availableBalance) : 'Não conectado',
      icon: isConnected ? DollarSign : AlertTriangle,
      color: isConnected ? 'text-emerald-400' : 'text-yellow-400',
      bgColor: isConnected ? 'bg-emerald-900/20' : 'bg-yellow-900/20',
    },
  ];

  return (
    <div className="space-y-4">
      {!status.hasCredentials && (
        <div className="bg-yellow-900/20 border border-yellow-600 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-400" />
            <p className="text-yellow-400 font-medium">
              Credenciais não configuradas
            </p>
          </div>
          <p className="text-yellow-300 text-sm mt-1">
            Configure suas credenciais API nas configurações para conectar com a exchange e ver dados reais da conta.
          </p>
        </div>
      )}
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <Card key={index} className={`bg-gray-900 border-gray-800 ${metric.bgColor}`}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${metric.color}`} />
                  {metric.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className={`text-2xl font-bold ${metric.color}`}>
                  {metric.value}
                </div>
                {metric.percentage && (
                  <p className={`text-xs ${metric.color} mt-1`}>
                    {metric.percentage}
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
