import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import BotControls from './BotControls';
import PerformancePanel from './PerformancePanel';
import OpenTrades from './OpenTrades';
import TradeHistory from './TradeHistory';
import MarketAnalysis from './MarketAnalysis';
import TradingLogs from './TradingLogs';
import BotSettings from './BotSettings';
import SampleDataButton from './SampleDataButton';

export default function TradingDashboard() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Crypto Trading Bot
          </h1>
          <p className="text-gray-400 mt-1">
            Sistema Avançado de Day Trade com Análise Wyckoff, VWAP e SPX GEx
          </p>
        </div>
        <div className="flex items-center gap-4">
          <SampleDataButton />
          <BotControls />
        </div>
      </div>

      {/* Performance Overview */}
      <PerformancePanel />

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6 bg-gray-900 border border-gray-800">
          <TabsTrigger value="overview" className="data-[state=active]:bg-blue-600">
            Visão Geral
          </TabsTrigger>
          <TabsTrigger value="trades" className="data-[state=active]:bg-blue-600">
            Posições Abertas
          </TabsTrigger>
          <TabsTrigger value="history" className="data-[state=active]:bg-blue-600">
            Histórico
          </TabsTrigger>
          <TabsTrigger value="analysis" className="data-[state=active]:bg-blue-600">
            Análise
          </TabsTrigger>
          <TabsTrigger value="logs" className="data-[state=active]:bg-blue-600">
            Logs
          </TabsTrigger>
          <TabsTrigger value="settings" className="data-[state=active]:bg-blue-600">
            Configurações
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <OpenTrades />
            <MarketAnalysis />
          </div>
        </TabsContent>

        <TabsContent value="trades">
          <OpenTrades />
        </TabsContent>

        <TabsContent value="history">
          <TradeHistory />
        </TabsContent>

        <TabsContent value="analysis">
          <MarketAnalysis />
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
