import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, RefreshCw, AlertTriangle } from 'lucide-react';
import backend from '~backend/client';

interface TradingChartProps {
  symbol: string;
  timeframe: string;
  onSymbolChange?: (symbol: string) => void;
  onTimeframeChange?: (timeframe: string) => void;
}

export default function TradingChart({ 
  symbol, 
  timeframe, 
  onSymbolChange, 
  onTimeframeChange 
}: TradingChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);

  const { data: chartData, refetch, error } = useQuery({
    queryKey: ['chart-data', symbol, timeframe],
    queryFn: () => backend.trading.getChartData({ symbol, timeframe }),
    refetchInterval: 5000, // Update every 5 seconds
  });

  const { data: topAssets } = useQuery({
    queryKey: ['top-assets'],
    queryFn: () => backend.trading.getTopAssets(),
    refetchInterval: 30000, // Update every 30 seconds
  });

  const timeframes = [
    { value: '1m', label: '1m' },
    { value: '5m', label: '5m' },
    { value: '15m', label: '15m' },
    { value: '1h', label: '1h' },
    { value: '4h', label: '4h' },
    { value: '1d', label: '1d' },
  ];

  // Initialize chart with Canvas-based implementation
  useEffect(() => {
    if (!chartContainerRef.current || !chartData) return;

    try {
      setChartError(null);
      
      // Clear previous content
      chartContainerRef.current.innerHTML = '';
      
      // Create canvas element
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        setChartError('Não foi possível inicializar o contexto do gráfico');
        return;
      }

      // Set canvas size
      canvas.width = chartContainerRef.current.clientWidth;
      canvas.height = 400;
      canvas.style.width = '100%';
      canvas.style.height = '400px';
      canvas.style.backgroundColor = '#0f172a';
      
      chartContainerRef.current.appendChild(canvas);

      // Draw simple candlestick chart
      const candles = chartData.candles.slice(-50); // Show last 50 candles
      const vwapData = chartData.vwap.slice(-50);
      
      if (candles.length === 0) {
        setChartError('Nenhum dado de vela disponível');
        return;
      }

      // Calculate price range
      const prices = candles.flatMap(c => [c.high, c.low]);
      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);
      const priceRange = maxPrice - minPrice;
      const padding = priceRange * 0.1;

      const chartMinPrice = minPrice - padding;
      const chartMaxPrice = maxPrice + padding;
      const chartPriceRange = chartMaxPrice - chartMinPrice;

      // Chart dimensions
      const chartWidth = canvas.width - 80; // Leave space for price labels
      const chartHeight = canvas.height - 60; // Leave space for time labels
      const chartStartX = 40;
      const chartStartY = 20;

      // Draw background grid
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      
      // Horizontal grid lines
      for (let i = 0; i <= 10; i++) {
        const y = chartStartY + (chartHeight / 10) * i;
        ctx.beginPath();
        ctx.moveTo(chartStartX, y);
        ctx.lineTo(chartStartX + chartWidth, y);
        ctx.stroke();
      }

      // Vertical grid lines
      for (let i = 0; i <= 10; i++) {
        const x = chartStartX + (chartWidth / 10) * i;
        ctx.beginPath();
        ctx.moveTo(x, chartStartY);
        ctx.lineTo(x, chartStartY + chartHeight);
        ctx.stroke();
      }

      // Draw price labels
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '12px Arial';
      ctx.textAlign = 'right';
      
      for (let i = 0; i <= 5; i++) {
        const price = chartMaxPrice - (chartPriceRange / 5) * i;
        const y = chartStartY + (chartHeight / 5) * i;
        ctx.fillText(price.toFixed(2), chartStartX - 5, y + 4);
      }

      // Draw candlesticks
      const candleWidth = Math.max(2, chartWidth / candles.length - 2);
      
      candles.forEach((candle, index) => {
        const x = chartStartX + (chartWidth / candles.length) * index + (chartWidth / candles.length) / 2;
        
        // Calculate y positions
        const openY = chartStartY + chartHeight - ((candle.open - chartMinPrice) / chartPriceRange) * chartHeight;
        const closeY = chartStartY + chartHeight - ((candle.close - chartMinPrice) / chartPriceRange) * chartHeight;
        const highY = chartStartY + chartHeight - ((candle.high - chartMinPrice) / chartPriceRange) * chartHeight;
        const lowY = chartStartY + chartHeight - ((candle.low - chartMinPrice) / chartPriceRange) * chartHeight;

        // Determine candle color
        const isGreen = candle.close > candle.open;
        ctx.fillStyle = isGreen ? '#10b981' : '#ef4444';
        ctx.strokeStyle = isGreen ? '#10b981' : '#ef4444';
        ctx.lineWidth = 1;

        // Draw wick
        ctx.beginPath();
        ctx.moveTo(x, highY);
        ctx.lineTo(x, lowY);
        ctx.stroke();

        // Draw body
        const bodyTop = Math.min(openY, closeY);
        const bodyHeight = Math.abs(closeY - openY);
        
        if (bodyHeight < 1) {
          // Doji - draw line
          ctx.beginPath();
          ctx.moveTo(x - candleWidth/2, openY);
          ctx.lineTo(x + candleWidth/2, openY);
          ctx.stroke();
        } else {
          // Normal candle
          ctx.fillRect(x - candleWidth/2, bodyTop, candleWidth, bodyHeight);
        }
      });

      // Draw VWAP line
      if (vwapData.length > 0) {
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        vwapData.forEach((vwap, index) => {
          const x = chartStartX + (chartWidth / vwapData.length) * index + (chartWidth / vwapData.length) / 2;
          const y = chartStartY + chartHeight - ((vwap.value - chartMinPrice) / chartPriceRange) * chartHeight;
          
          if (index === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        });
        
        ctx.stroke();
      }

      // Draw legend
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '14px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(`${symbol} - ${timeframe}`, chartStartX, chartStartY + chartHeight + 20);
      
      // VWAP legend
      ctx.fillStyle = '#3b82f6';
      ctx.fillText('VWAP', chartStartX + 150, chartStartY + chartHeight + 20);

    } catch (error) {
      console.error('Chart rendering error:', error);
      setChartError('Erro ao renderizar o gráfico');
    }
  }, [chartData, symbol, timeframe]);

  const handleRefresh = async () => {
    setIsLoading(true);
    try {
      await refetch();
    } catch (error) {
      console.error('Chart refresh error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (error || chartError) {
    return (
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            Gráfico de Trading - {symbol}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-96 bg-gray-950/50 rounded-lg">
            <div className="text-center">
              <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-yellow-400" />
              <p className="text-white mb-2">Erro ao carregar o gráfico</p>
              <p className="text-gray-400 text-sm mb-4">
                {chartError || 'Falha na conexão com os dados de mercado'}
              </p>
              <Button onClick={handleRefresh} variant="outline" className="border-gray-700 text-white">
                <RefreshCw className="w-4 h-4 mr-2" />
                Tentar Novamente
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-white">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            Gráfico de Trading - {symbol}
          </CardTitle>
          
          <div className="flex items-center gap-2">
            {/* Symbol Selector */}
            <Select value={symbol} onValueChange={onSymbolChange}>
              <SelectTrigger className="w-32 bg-gray-800 border-gray-700 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                {topAssets?.assets.map((asset) => (
                  <SelectItem key={asset.symbol} value={asset.symbol} className="text-white">
                    {asset.symbol}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Timeframe Selector */}
            <Select value={timeframe} onValueChange={onTimeframeChange}>
              <SelectTrigger className="w-20 bg-gray-800 border-gray-700 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                {timeframes.map((tf) => (
                  <SelectItem key={tf.value} value={tf.value} className="text-white">
                    {tf.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Refresh Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isLoading}
              className="border-gray-700 text-white hover:bg-gray-800"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!chartData ? (
          <div className="flex items-center justify-center h-96 bg-gray-950/50 rounded-lg">
            <div className="text-center">
              <RefreshCw className="w-8 h-8 mx-auto mb-4 text-blue-400 animate-spin" />
              <p className="text-white">Carregando dados do gráfico...</p>
            </div>
          </div>
        ) : (
          <div ref={chartContainerRef} className="w-full h-96" />
        )}
      </CardContent>
    </Card>
  );
}
