import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Settings, Save, RotateCcw, Eye, EyeOff, TestTube, Shield, AlertTriangle } from 'lucide-react';
import { useBackend } from '../hooks/useBackend';

export default function BotSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const backend = useBackend();
  const [showApiKey, setShowApiKey] = useState(false);
  const [showApiSecret, setShowApiSecret] = useState(false);
  const [showPassphrase, setShowPassphrase] = useState(false);

  const { data: config } = useQuery({
    queryKey: ['bot-config'],
    queryFn: () => backend.trading.getBotConfig(),
  });

  const { data: credentials } = useQuery({
    queryKey: ['user-credentials'],
    queryFn: () => backend.trading.getUserCredentials(),
  });

  const [configData, setConfigData] = useState({
    exchange: '',
    symbol: '',
    riskPercentage: 0,
    maxLeverage: 0,
    maxDailyTrades: 0,
    dailyProfitTarget: 0,
  });

  const [credentialsData, setCredentialsData] = useState({
    exchange: '',
    apiKey: '',
    apiSecret: '',
    passphrase: '',
    isTestnet: true,
  });

  React.useEffect(() => {
    if (config) {
      setConfigData({
        exchange: config.exchange,
        symbol: config.symbol,
        riskPercentage: config.riskPercentage,
        maxLeverage: config.maxLeverage,
        maxDailyTrades: config.maxDailyTrades,
        dailyProfitTarget: config.dailyProfitTarget || 0,
      });
    }
  }, [config]);

  React.useEffect(() => {
    if (credentials) {
      setCredentialsData(prev => ({
        ...prev,
        exchange: credentials.exchange,
        isTestnet: credentials.isTestnet,
      }));
    }
  }, [credentials]);

  const updateConfigMutation = useMutation({
    mutationFn: (data: typeof configData) => backend.trading.updateBotConfig(data),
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

  const updateCredentialsMutation = useMutation({
    mutationFn: (data: typeof credentialsData) => backend.trading.updateUserCredentials(data),
    onSuccess: () => {
      toast({
        title: 'Sucesso',
        description: 'Credenciais atualizadas com sucesso',
      });
      queryClient.invalidateQueries({ queryKey: ['user-credentials'] });
      queryClient.invalidateQueries({ queryKey: ['bot-status'] });
      // Clear sensitive data from form
      setCredentialsData(prev => ({
        ...prev,
        apiKey: '',
        apiSecret: '',
        passphrase: '',
      }));
    },
    onError: (error) => {
      console.error('Credentials update error:', error);
      toast({
        title: 'Erro',
        description: 'Falha ao atualizar credenciais',
        variant: 'destructive',
      });
    },
  });

  const testConnectionMutation = useMutation({
    mutationFn: () => backend.trading.testExchangeConnection(),
    onSuccess: (data) => {
      toast({
        title: data.success ? 'Sucesso' : 'Erro',
        description: data.message,
        variant: data.success ? 'default' : 'destructive',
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

  const handleConfigSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateConfigMutation.mutate(configData);
  };

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!credentialsData.apiKey || !credentialsData.apiSecret) {
      toast({
        title: 'Erro',
        description: 'API Key e Secret são obrigatórios',
        variant: 'destructive',
      });
      return;
    }
    updateCredentialsMutation.mutate(credentialsData);
  };

  const handleTestConnection = () => {
    if (!credentials?.hasApiKey || !credentials?.hasApiSecret) {
      toast({
        title: 'Erro',
        description: 'Configure suas credenciais antes de testar a conexão',
        variant: 'destructive',
      });
      return;
    }
    testConnectionMutation.mutate();
  };

  const handleResetConfig = () => {
    if (config) {
      setConfigData({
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

  // Check if credentials exist (id > 0 means they exist in database)
  const hasCredentials = credentials && credentials.id > 0;

  return (
    <div className="space-y-6">
      {/* Credentials Configuration */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Shield className="w-5 h-5 text-green-400" />
            Credenciais da Exchange
            {hasCredentials && credentials.isActive && (
              <span className="text-xs bg-green-600 text-white px-2 py-1 rounded">
                Configurado
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCredentialsSubmit} className="space-y-4">
            <div className="bg-blue-900/20 border border-blue-600 rounded-lg p-4 mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-blue-400" />
                <span className="text-blue-400 font-medium">Segurança e Privacidade</span>
              </div>
              <p className="text-blue-300 text-sm">
                Suas credenciais são criptografadas e armazenadas com segurança. Cada usuário tem acesso apenas aos seus próprios dados.
                Nunca compartilhamos suas informações com terceiros.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="exchange" className="text-white">Exchange</Label>
                <Select
                  value={credentialsData.exchange}
                  onValueChange={(value) => setCredentialsData({ ...credentialsData, exchange: value })}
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
                <Label className="text-white">Ambiente</Label>
                <Select
                  value={credentialsData.isTestnet ? 'testnet' : 'mainnet'}
                  onValueChange={(value) => setCredentialsData({ ...credentialsData, isTestnet: value === 'testnet' })}
                >
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="testnet" className="text-white">Testnet (Recomendado)</SelectItem>
                    <SelectItem value="mainnet" className="text-white">Mainnet (Real)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="apiKey" className="text-white">API Key</Label>
                <div className="relative">
                  <Input
                    id="apiKey"
                    type={showApiKey ? "text" : "password"}
                    value={credentialsData.apiKey}
                    onChange={(e) => setCredentialsData({ ...credentialsData, apiKey: e.target.value })}
                    className="bg-gray-800 border-gray-700 text-white pr-10"
                    placeholder={hasCredentials && credentials.hasApiKey ? "••••••••••••••••" : "Insira sua API Key"}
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
                    value={credentialsData.apiSecret}
                    onChange={(e) => setCredentialsData({ ...credentialsData, apiSecret: e.target.value })}
                    className="bg-gray-800 border-gray-700 text-white pr-10"
                    placeholder={hasCredentials && credentials.hasApiSecret ? "••••••••••••••••" : "Insira sua API Secret"}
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

              {credentialsData.exchange === 'okx' && (
                <div className="space-y-2">
                  <Label htmlFor="passphrase" className="text-white">Passphrase (OKX)</Label>
                  <div className="relative">
                    <Input
                      id="passphrase"
                      type={showPassphrase ? "text" : "password"}
                      value={credentialsData.passphrase}
                      onChange={(e) => setCredentialsData({ ...credentialsData, passphrase: e.target.value })}
                      className="bg-gray-800 border-gray-700 text-white pr-10"
                      placeholder={hasCredentials && credentials.hasPassphrase ? "••••••••••••••••" : "Insira sua Passphrase"}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 text-gray-400 hover:text-white"
                      onClick={() => setShowPassphrase(!showPassphrase)}
                    >
                      {showPassphrase ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                disabled={updateCredentialsMutation.isPending}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <Save className="w-4 h-4 mr-2" />
                {updateCredentialsMutation.isPending ? 'Salvando...' : 'Salvar Credenciais'}
              </Button>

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
          </form>
        </CardContent>
      </Card>

      {/* Bot Configuration */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Settings className="w-5 h-5 text-blue-400" />
            Configurações do Bot
          </CardTitle>
        </CardHeader>
        <CardContent>
          {(!hasCredentials || !credentials.isActive) && (
            <div className="bg-yellow-900/20 border border-yellow-600 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-yellow-400" />
                <span className="text-yellow-400 font-medium">Credenciais Necessárias</span>
              </div>
              <p className="text-yellow-300 text-sm">
                Configure suas credenciais da exchange acima antes de ajustar as configurações do bot.
              </p>
            </div>
          )}

          <form onSubmit={handleConfigSubmit} className="space-y-6">
            {/* Trading Pair */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Par de Trading</h3>
              
              <div className="space-y-2">
                <Label htmlFor="symbol" className="text-white">Par de Trading</Label>
                <Input
                  id="symbol"
                  type="text"
                  value={configData.symbol}
                  onChange={(e) => setConfigData({ ...configData, symbol: e.target.value.toUpperCase() })}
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
                    value={configData.riskPercentage}
                    onChange={(e) => setConfigData({ ...configData, riskPercentage: parseFloat(e.target.value) || 0 })}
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
                    value={configData.maxLeverage}
                    onChange={(e) => setConfigData({ ...configData, maxLeverage: parseInt(e.target.value) || 0 })}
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
                    value={configData.maxDailyTrades}
                    onChange={(e) => setConfigData({ ...configData, maxDailyTrades: parseInt(e.target.value) || 0 })}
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
                    value={configData.dailyProfitTarget}
                    onChange={(e) => setConfigData({ ...configData, dailyProfitTarget: parseFloat(e.target.value) || 0 })}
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
                disabled={updateConfigMutation.isPending || !hasCredentials || !credentials.isActive}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Save className="w-4 h-4 mr-2" />
                {updateConfigMutation.isPending ? 'Salvando...' : 'Salvar Configurações'}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={handleResetConfig}
                className="border-gray-700 text-white hover:bg-gray-800"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Resetar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
