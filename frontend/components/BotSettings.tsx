import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Settings, Save, RotateCcw, Eye, EyeOff, TestTube } from 'lucide-react';
import backend from '~backend/client';

export default function BotSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showApiKey, setShowApiKey] = useState(false);
  const [showApiSecret, setShowApiSecret] = useState(false);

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
    apiKey: '',
    apiSecret: '',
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
        apiKey: '',
        apiSecret: '',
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

  const testConnectionMutation = useMutation({
    mutationFn: () => backend.trading.testExchangeConnection(),
    onSuccess: (data) => {
      toast({
        title: 'Sucesso',
        description: `Conexão testada com sucesso. ${data.availableSymbols} pares disponíveis.`,
      });
    },
    onError: (error) => {
      console.error('Connection test error:', error);
      toast({
        title: 'Erro',
        description: 'Falha ao testar conexão com a exchange',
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
        apiKey: '',
        apiSecret: '',
      });
    }
  };

  const handleTestConnection = () => {
    if (!formData.apiKey || !formData.apiSecret) {
      toast({
        title: 'Erro',
        description: 'Por favor, insira a API Key e Secret antes de testar a conexão',
        variant: 'destructive',
      });
      return;
    }
    testConnectionMutation.mutate();
  };

  if (!config) {
    return (
      <Card className="bg-gray-900 border-gray-800 animate-pulse">
        <CardHeader>
          <CardTitle className="text-white">Configurações do Bot</CardTitle>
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
        <CardTitle className="flex items-center gap-2 text-white">
          <Settings className="w-5 h-5 text-blue-400" />
          Configurações do Bot
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* API Configuration */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Configuração da API</h3>
            
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label htmlFor="exchange" className="text-white">Exchange</Label>
                <Select
                  value={formData.exchange}
                  onValueChange={(value) => setFormData({ ...formData, exchange: value })}
                >
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue placeholder="Selecione a exchange" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="binance" className="text-white">Binance</SelectItem>
                    <SelectItem value="bybit" className="text-white">Bybit</SelectItem>
                    <SelectItem value="okx" className="text-white">OKX</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="apiKey" className="text-white">API Key</Label>
                <div className="relative">
                  <Input
                    id="apiKey"
                    type={showApiKey ? "text" : "password"}
                    value={formData.apiKey}
                    onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                    className="bg-gray-800 border-gray-700 text-white pr-10"
                    placeholder="Insira sua API Key"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 text-gray-400 hover:text-white"
                    onClick={() => setShowApiKey(!showApiKey)}
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="apiSecret" className="text-white">API Secret</Label>
                <div className="relative">
                  <Input
                    id="apiSecret"
                    type={showApiSecret ? "text" : "password"}
                    value={formData.apiSecret}
                    onChange={(e) => setFormData({ ...formData, apiSecret: e.target.value })}
                    className="bg-gray-800 border-gray-700 text-white pr-10"
                    placeholder="Insira sua API Secret"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 text-gray-400 hover:text-white"
                    onClick={() => setShowApiSecret(!showApiSecret)}
                  >
                    {showApiSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <Button
                type="button"
                onClick={handleTestConnection}
                disabled={testConnectionMutation.isPending}
                variant="outline"
                className="border-blue-600 text-blue-400 hover:bg-blue-600 hover:text-white"
              >
                <TestTube className="w-4 h-4 mr-2" />
                {testConnectionMutation.isPending ? 'Testando...' : 'Testar Conexão'}
              </Button>
            </div>

            <div className="p-4 bg-blue-900/20 border border-blue-600 rounded-lg">
              <p className="text-blue-400 text-sm">
                <strong>Importante:</strong> Suas chaves API são criptografadas e armazenadas com segurança. 
                Certifique-se de que as permissões de trading estão habilitadas e que o IP está na whitelist.
              </p>
            </div>
          </div>

          {/* Trading Pair */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Par de Trading</h3>
            
            <div className="space-y-2">
              <Label htmlFor="symbol" className="text-white">Par de Trading</Label>
              <Input
                id="symbol"
                type="text"
                value={formData.symbol}
                onChange={(e) => setFormData({ ...formData, symbol: e.target.value.toUpperCase() })}
                className="bg-gray-800 border-gray-700 text-white"
                placeholder="Ex: BTC/USDT"
              />
              <p className="text-sm text-gray-400">
                Digite o par de trading manualmente ou teste a conexão para ver os pares disponíveis
              </p>
            </div>
          </div>

          {/* Risk Management */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Gerenciamento de Risco</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="riskPercentage" className="text-white">Risco por Trade (%)</Label>
                <Input
                  id="riskPercentage"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="10"
                  value={formData.riskPercentage}
                  onChange={(e) => setFormData({ ...formData, riskPercentage: parseFloat(e.target.value) || 0 })}
                  className="bg-gray-800 border-gray-700 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxLeverage" className="text-white">Alavancagem Máxima</Label>
                <Input
                  id="maxLeverage"
                  type="number"
                  min="1"
                  max="100"
                  value={formData.maxLeverage}
                  onChange={(e) => setFormData({ ...formData, maxLeverage: parseInt(e.target.value) || 0 })}
                  className="bg-gray-800 border-gray-700 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="maxDailyTrades" className="text-white">Máximo de Trades por Dia</Label>
                <Input
                  id="maxDailyTrades"
                  type="number"
                  min="1"
                  max="100"
                  value={formData.maxDailyTrades}
                  onChange={(e) => setFormData({ ...formData, maxDailyTrades: parseInt(e.target.value) || 0 })}
                  className="bg-gray-800 border-gray-700 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dailyProfitTarget" className="text-white">Meta de Lucro Diário (USD)</Label>
                <Input
                  id="dailyProfitTarget"
                  type="number"
                  min="0"
                  step="10"
                  value={formData.dailyProfitTarget}
                  onChange={(e) => setFormData({ ...formData, dailyProfitTarget: parseFloat(e.target.value) || 0 })}
                  className="bg-gray-800 border-gray-700 text-white"
                  placeholder="Opcional"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <Button
              type="submit"
              disabled={updateMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Save className="w-4 h-4 mr-2" />
              {updateMutation.isPending ? 'Salvando...' : 'Salvar Configurações'}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              className="border-gray-700 text-white hover:bg-gray-800"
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
