import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, DollarSign, Target, Clock, BarChart3 } from 'lucide-react';
import backend from '~backend/client';

export default function PerformancePanel() {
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
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const metrics = [
    {
      title: 'P&L Total',
      value: formatCurrency(status.totalPnl),
      percentage: formatPercentage(status.totalPnlPercentage),
      icon: status.totalPnl >= 0 ? TrendingUp : TrendingDown,
      color: status.totalPnl >= 0 ? 'text-green-400' : 'text-red-400',
      bgColor: status.totalPnl >= 0 ? 'bg-green-900/20' : 'bg-red-900/20',
    },
    {
      title: 'Saldo Atual',
      value: formatCurrency(status.currentBalance),
      icon: DollarSign,
      color: 'text-blue-400',
      bgColor: 'bg-blue-900/20',
    },
    {
      title: 'Capital em Risco',
      value: formatCurrency(status.capitalAtRisk),
      icon: Target,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-900/20',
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
      value: formatCurrency(status.availableBalance),
      icon: DollarSign,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-900/20',
    },
  ];

  return (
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
  );
}
