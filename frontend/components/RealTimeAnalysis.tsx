import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Activity, TrendingUp, TrendingDown, Zap, Globe, Target } from 'lucide-react';
import backend from '~backend/client';

interface RealTimeAnalysisProps {
  symbol: string;
}

export default function RealTimeAnalysis({ symbol }: RealTimeAnalysisProps) {
  const { data: analysis } = useQuery({
    queryKey: ['real-time-analysis', symbol],
    queryFn: () => backend.trading.getRealTimeAnalysis({ symbol }),
    refetchInterval: 2000, // Update every 2 seconds for real-time feel
  });

  if (!analysis) {
    return (
      <Card className="bg-gray-900 border-gray-800 animate-pulse">
        <CardHeader>
          <CardTitle className="text-white">Análise em Tempo Real</CardTitle>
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

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-900/20';
    if (score >= 60) return 'bg-yellow-900/20';
    if (score >= 40) return 'bg-orange-900/20';
    return 'bg-red-900/20';
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish': return <TrendingUp className="w-4 h-4 text-green-400" />;
      case 'bearish': return <TrendingDown className="w-4 h-4 text-red-400" />;
      default: return <Activity className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white">
          <Zap className="w-5 h-5 text-yellow-400" />
          Análise em Tempo Real - {symbol}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall Score */}
        <div className={`border border-gray-800 rounded-lg p-4 ${getScoreBgColor(analysis.overallScore)}`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-white">Score Geral</h3>
            <Badge className={`${getScoreColor(analysis.overallScore)} bg-transparent border`}>
              {analysis.overallScore}/100
            </Badge>
          </div>
          <Progress value={analysis.overallScore} className="h-3" />
          <p className="text-sm text-gray-400 mt-2">{analysis.recommendation}</p>
        </div>

        {/* Technical Analysis */}
        <div className="border border-gray-800 rounded-lg p-4 bg-gray-950/50">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-4 h-4 text-blue-400" />
            <h3 className="font-semibold text-white">Análise Técnica</h3>
            <Badge className={getScoreColor(analysis.technicalScore)}>
              {analysis.technicalScore}/100
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-400">RSI (14)</p>
              <p className={`font-semibold ${
                analysis.technical.rsi > 70 ? 'text-red-400' : 
                analysis.technical.rsi < 30 ? 'text-green-400' : 'text-white'
              }`}>
                {analysis.technical.rsi.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-gray-400">Volume Score</p>
              <p className={`font-semibold ${getScoreColor(analysis.technical.volumeScore)}`}>
                {analysis.technical.volumeScore}/100
              </p>
            </div>
            <div>
              <p className="text-gray-400">Momentum</p>
              <div className="flex items-center gap-1">
                {getSentimentIcon(analysis.technical.momentum)}
                <span className="text-white capitalize">{analysis.technical.momentum}</span>
              </div>
            </div>
            <div>
              <p className="text-gray-400">Suporte/Resistência</p>
              <p className="text-white">${analysis.technical.supportResistance.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Macro Analysis */}
        <div className="border border-gray-800 rounded-lg p-4 bg-gray-950/50">
          <div className="flex items-center gap-2 mb-3">
            <Globe className="w-4 h-4 text-purple-400" />
            <h3 className="font-semibold text-white">Análise Macroeconômica</h3>
            <Badge className={getScoreColor(analysis.macroScore)}>
              {analysis.macroScore}/100
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-400">Sentimento Global</p>
              <div className="flex items-center gap-1">
                {getSentimentIcon(analysis.macro.globalSentiment)}
                <span className="text-white capitalize">{analysis.macro.globalSentiment}</span>
              </div>
            </div>
            <div>
              <p className="text-gray-400">DXY Impact</p>
              <p className={`font-semibold ${
                analysis.macro.dxyImpact > 0 ? 'text-red-400' : 'text-green-400'
              }`}>
                {analysis.macro.dxyImpact > 0 ? '+' : ''}{analysis.macro.dxyImpact.toFixed(2)}%
              </p>
            </div>
            <div>
              <p className="text-gray-400">Fear & Greed</p>
              <p className={`font-semibold ${getScoreColor(analysis.macro.fearGreedIndex)}`}>
                {analysis.macro.fearGreedIndex}
              </p>
            </div>
            <div>
              <p className="text-gray-400">BTC Correlation</p>
              <p className="text-white">{(analysis.macro.btcCorrelation * 100).toFixed(1)}%</p>
            </div>
          </div>
        </div>

        {/* Derivatives Analysis */}
        <div className="border border-gray-800 rounded-lg p-4 bg-gray-950/50">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-4 h-4 text-orange-400" />
            <h3 className="font-semibold text-white">Análise de Derivativos</h3>
            <Badge className={getScoreColor(analysis.derivativesScore)}>
              {analysis.derivativesScore}/100
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-400">GEX Exposure</p>
              <p className={`font-semibold ${
                analysis.derivatives.gexExposure > 0 ? 'text-green-400' : 'text-red-400'
              }`}>
                ${(analysis.derivatives.gexExposure / 1000000).toFixed(1)}M
              </p>
            </div>
            <div>
              <p className="text-gray-400">Open Interest</p>
              <p className="text-white">${(analysis.derivatives.openInterest / 1000000).toFixed(1)}M</p>
            </div>
            <div>
              <p className="text-gray-400">Funding Rate</p>
              <p className={`font-semibold ${
                analysis.derivatives.fundingRate > 0 ? 'text-red-400' : 'text-green-400'
              }`}>
                {(analysis.derivatives.fundingRate * 100).toFixed(4)}%
              </p>
            </div>
            <div>
              <p className="text-gray-400">Liquidations</p>
              <p className="text-white">${(analysis.derivatives.liquidations24h / 1000000).toFixed(1)}M</p>
            </div>
          </div>
        </div>

        {/* Last Update */}
        <div className="text-center text-xs text-gray-400">
          Última atualização: {new Date(analysis.lastUpdate).toLocaleTimeString('pt-BR')}
        </div>
      </CardContent>
    </Card>
  );
}
