import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Settings, Save, RotateCcw } from 'lucide-react';
import backend from '~backend/client';

export default function BotSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: config } = useQuery({
    queryKey: ['bot-config'],
    queryFn: () => backend.trading.getBotConfig(),
  });

  const [formData, setFormData] = useState({
    exchange: '',
    symbol: '',
    riskPercentage: 0,
    maxLeverage: 0,
    maxDailyTrades: 0,
    dailyProfitTarget: 0,
  });

  React.useEffect(() => {
    if (config) {
      setFormData({
        exchange: config.exchange,
        symbol: config.symbol,
        riskPercentage: config.riskPercentage,
        maxLeverage: config.maxLeverage,
        maxDailyTrades: config.maxDailyTrades,
        dailyProfitTarget: config.dailyProfitTarget || 0,
      });
    }
  }, [config]);

  const updateMutation = useMutation({
    mutationFn: (data: typeof formData) => backend.trading.updateBotConfig(data),
    onSuccess: () => {
      toast({
        title: 'Sucesso',
        description: 'Configurações atualizadas com sucesso',
      });
      queryClient.invalidateQueries({ queryKey: ['bot-config'] });
    },
    onError: (error) => {
      console.error('Config update error:', error);
      toast({
        title: 'Erro',
        description: 'Falha ao atualizar configurações',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  const handleReset = () => {
    if (config) {
      setFormData({
        exchange: config.exchange,
        symbol: config.symbol,
        riskPercentage: config.riskPercentage,
        maxLeverage: config.maxLeverage,
        maxDailyTrades: config.maxDailyTrades,
        dailyProfitTarget: config.dailyProfitTarget || 0,
      });
    }
  };

  if (!config) {
    return (
      <Card className="bg-gray-900 border-gray-800 animate-pulse">
        <CardHeader>
          <CardTitle>Configurações do Bot</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-16 bg-gray-800 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-400" />
          Configurações do Bot
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Exchange and Symbol */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="exchange">Exchange</Label>
              <Select
                value={formData.exchange}
                onValueChange={(value) => setFormData({ ...formData, exchange: value })}
              >
                <SelectTrigger className="bg-gray-800 border-gray-700">
                  <SelectValue placeholder="Selecione a exchange" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="binance">Binance</SelectItem>
                  <SelectItem value="bybit">Bybit</SelectItem>
                  <SelectItem value="okx">OKX</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="symbol">Par de Trading</Label>
              <Select
                value={formData.symbol}
                onValueChange={(value) => setFormData({ ...formData, symbol: value })}
              >
                <SelectTrigger className="bg-gray-800 border-gray-700">
                  <SelectValue placeholder="Selecione o par" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BTC/USDT">BTC/USDT</SelectItem>
                  <SelectItem value="ETH/USDT">ETH/USDT</SelectItem>
                  <SelectItem value="SOL/USDT">SOL/USDT</SelectItem>
                  <SelectItem value="ADA/USDT">ADA/USDT</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Risk Management */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Gerenciamento de Risco</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="riskPercentage">Risco por Trade (%)</Label>
                <Input
                  id="riskPercentage"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="10"
                  value={formData.riskPercentage}
                  onChange={(e) => setFormData({ ...formData, riskPercentage: parseFloat(e.target.value) || 0 })}
                  className="bg-gray-800 border-gray-700"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxLeverage">Alavancagem Máxima</Label>
                <Input
                  id="maxLeverage"
                  type="number"
                  min="1"
                  max="100"
                  value={formData.maxLeverage}
                  onChange={(e) => setFormData({ ...formData, maxLeverage: parseInt(e.target.value) || 0 })}
                  className="bg-gray-800 border-gray-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="maxDailyTrades">Máximo de Trades por Dia</Label>
                <Input
                  id="maxDailyTrades"
                  type="number"
                  min="1"
                  max="100"
                  value={formData.maxDailyTrades}
                  onChange={(e) => setFormData({ ...formData, maxDailyTrades: parseInt(e.target.value) || 0 })}
                  className="bg-gray-800 border-gray-700"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dailyProfitTarget">Meta de Lucro Diário (USD)</Label>
                <Input
                  id="dailyProfitTarget"
                  type="number"
                  min="0"
                  step="10"
                  value={formData.dailyProfitTarget}
                  onChange={(e) => setFormData({ ...formData, dailyProfitTarget: parseFloat(e.target.value) || 0 })}
                  className="bg-gray-800 border-gray-700"
                  placeholder="Opcional"
                />
              </div>
            </div>
          </div>

          {/* API Configuration */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Configuração da API</h3>
            <div className="p-4 bg-yellow-900/20 border border-yellow-600 rounded-lg">
              <p className="text-yellow-400 text-sm">
                <strong>Importante:</strong> As chaves da API devem ser configuradas diretamente na exchange.
                Certifique-se de que as permissões de trading estão habilitadas e que o IP está na whitelist.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <Button
              type="submit"
              disabled={updateMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Save className="w-4 h-4 mr-2" />
              {updateMutation.isPending ? 'Salvando...' : 'Salvar Configurações'}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              className="border-gray-700"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Resetar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
