import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Activity, Star } from 'lucide-react';
import backend from '~backend/client';

interface AssetCarouselProps {
  onAssetSelect?: (symbol: string) => void;
  selectedAsset?: string;
}

export default function AssetCarousel({ onAssetSelect, selectedAsset }: AssetCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const { data: topAssets } = useQuery({
    queryKey: ['top-assets'],
    queryFn: () => backend.trading.getTopAssets(),
    refetchInterval: 30000, // Update every 30 seconds
  });

  const assets = topAssets?.assets || [];

  // Auto-rotate carousel
  useEffect(() => {
    if (assets.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % assets.length);
    }, 3000); // Rotate every 3 seconds

    return () => clearInterval(interval);
  }, [assets.length]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(price);
  };

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 80) return 'bg-green-600 hover:bg-green-700';
    if (score >= 60) return 'bg-yellow-600 hover:bg-yellow-700';
    if (score >= 40) return 'bg-orange-600 hover:bg-orange-700';
    return 'bg-red-600 hover:bg-red-700';
  };

  if (assets.length === 0) {
    return (
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-4">
          <div className="flex items-center justify-center h-20">
            <Activity className="w-6 h-6 text-gray-400 animate-pulse" />
            <span className="ml-2 text-gray-400">Carregando ativos...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const visibleAssets = assets.slice(currentIndex, currentIndex + 5).concat(
    assets.slice(0, Math.max(0, currentIndex + 5 - assets.length))
  );

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-yellow-400" />
            <span className="text-sm font-medium text-white">Top 30 Ativos do Dia</span>
          </div>
          <div className="text-xs text-gray-400">
            Atualizado em tempo real
          </div>
        </div>

        <div className="grid grid-cols-5 gap-3">
          {visibleAssets.map((asset, index) => (
            <div
              key={`${asset.symbol}-${index}`}
              onClick={() => onAssetSelect?.(asset.symbol)}
              className={`cursor-pointer transition-all duration-200 hover:scale-105 ${
                selectedAsset === asset.symbol ? 'ring-2 ring-blue-500' : ''
              }`}
            >
              <div className="bg-gray-950/50 rounded-lg p-3 border border-gray-800 hover:border-gray-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-white text-sm">{asset.symbol}</span>
                  <Badge className={`text-xs ${getScoreBadgeColor(asset.score)}`}>
                    {asset.score}
                  </Badge>
                </div>

                <div className="space-y-1">
                  <div className="text-sm font-medium text-white">
                    {formatPrice(asset.price)}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className={`text-xs flex items-center gap-1 ${
                      asset.change24h >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {asset.change24h >= 0 ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingDown className="w-3 h-3" />
                      )}
                      {formatPercentage(asset.change24h)}
                    </div>
                    
                    <div className={`text-xs ${getScoreColor(asset.score)}`}>
                      Score: {asset.score}
                    </div>
                  </div>
                </div>

                <div className="mt-2 text-xs text-gray-400">
                  Vol: ${(asset.volume24h / 1000000).toFixed(1)}M
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Carousel indicators */}
        <div className="flex justify-center mt-3 space-x-1">
          {Array.from({ length: Math.ceil(assets.length / 5) }).map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index * 5)}
              className={`w-2 h-2 rounded-full transition-colors ${
                Math.floor(currentIndex / 5) === index
                  ? 'bg-blue-500'
                  : 'bg-gray-600 hover:bg-gray-500'
              }`}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
