import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import BotControls from './BotControls';
import PerformancePanel from './PerformancePanel';
import OpenTrades from './OpenTrades';
import TradeHistory from './TradeHistory';
import MarketAnalysis from './MarketAnalysis';
import TradingLogs from './TradingLogs';
import BotSettings from './BotSettings';
import TradingChart from './TradingChart';
import AssetCarousel from './AssetCarousel';
import RealTimeAnalysis from './RealTimeAnalysis';
import SystemStatus from './SystemStatus';
import AutoTradingStatus from './AutoTradingStatus';

export default function TradingDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedSymbol, setSelectedSymbol] = useState('BTC/USDT');
  const [selectedTimeframe, setSelectedTimeframe] = useState('15m');

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Crypto Trading Bot
          </h1>
          <p className="text-gray-400 mt-1">
            Sistema Avançado de Day Trade com Análise Wyckoff, VWAP e SPX GEx - Execução Automática
          </p>
        </div>
        <div className="flex items-center gap-4">
          <BotControls />
        </div>
      </div>

      {/* Asset Carousel */}
      <AssetCarousel 
        onAssetSelect={setSelectedSymbol}
        selectedAsset={selectedSymbol}
      />

      {/* Performance Overview */}
      <PerformancePanel />

      {/* Auto Trading Status */}
      <AutoTradingStatus />

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-7 bg-gray-900 border border-gray-800">
          <TabsTrigger value="overview" className="data-[state=active]:bg-blue-600 text-white">
            Visão Geral
          </TabsTrigger>
          <TabsTrigger value="chart" className="data-[state=active]:bg-blue-600 text-white">
            Gráfico
          </TabsTrigger>
          <TabsTrigger value="trades" className="data-[state=active]:bg-blue-600 text-white">
            Posições
          </TabsTrigger>
          <TabsTrigger value="analysis" className="data-[state=active]:bg-blue-600 text-white">
            Análise
          </TabsTrigger>
          <TabsTrigger value="system" className="data-[state=active]:bg-blue-600 text-white">
            Sistema
          </TabsTrigger>
          <TabsTrigger value="logs" className="data-[state=active]:bg-blue-600 text-white">
            Logs
          </TabsTrigger>
          <TabsTrigger value="settings" className="data-[state=active]:bg-blue-600 text-white">
            Configurações
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <OpenTrades />
            <RealTimeAnalysis symbol={selectedSymbol} />
          </div>
          <TradeHistory />
        </TabsContent>

        <TabsContent value="chart" className="space-y-6">
          <TradingChart 
            symbol={selectedSymbol}
            timeframe={selectedTimeframe}
            onSymbolChange={setSelectedSymbol}
            onTimeframeChange={setSelectedTimeframe}
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MarketAnalysis />
            <RealTimeAnalysis symbol={selectedSymbol} />
          </div>
        </TabsContent>

        <TabsContent value="trades" className="space-y-6">
          <OpenTrades />
          <TradeHistory />
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MarketAnalysis />
            <RealTimeAnalysis symbol={selectedSymbol} />
          </div>
        </TabsContent>

        <TabsContent value="system">
          <SystemStatus />
        </TabsContent>

        <TabsContent value="logs">
          <TradingLogs />
        </TabsContent>

        <TabsContent value="settings">
          <BotSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}
