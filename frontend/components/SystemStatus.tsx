import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Activity, Database, Cpu, Play, Square, RefreshCw } from 'lucide-react';
import backend from '~backend/client';

export default function SystemStatus() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: dataCollectionStatus } = useQuery({
    queryKey: ['data-collection-status'],
    queryFn: () => backend.trading.getDataCollectionStatus(),
    refetchInterval: 10000,
  });

  const { data: analysisEngineStatus } = useQuery({
    queryKey: ['analysis-engine-status'],
    queryFn: () => backend.trading.getAnalysisEngineStatus(),
    refetchInterval: 10000,
  });

  const startDataCollectionMutation = useMutation({
    mutationFn: () => backend.trading.startDataCollection(),
    onSuccess: () => {
      toast({ title: 'Sucesso', description: 'Coleta de dados iniciada' });
      queryClient.invalidateQueries({ queryKey: ['data-collection-status'] });
    },
    onError: () => {
      toast({ title: 'Erro', description: 'Falha ao iniciar coleta de dados', variant: 'destructive' });
    },
  });

  const stopDataCollectionMutation = useMutation({
    mutationFn: () => backend.trading.stopDataCollection(),
    onSuccess: () => {
      toast({ title: 'Sucesso', description: 'Coleta de dados parada' });
      queryClient.invalidateQueries({ queryKey: ['data-collection-status'] });
    },
    onError: () => {
      toast({ title: 'Erro', description: 'Falha ao parar coleta de dados', variant: 'destructive' });
    },
  });

  const startAnalysisEngineMutation = useMutation({
    mutationFn: () => backend.trading.startAnalysisEngine(),
    onSuccess: () => {
      toast({ title: 'Sucesso', description: 'Motor de análise iniciado' });
      queryClient.invalidateQueries({ queryKey: ['analysis-engine-status'] });
    },
    onError: () => {
      toast({ title: 'Erro', description: 'Falha ao iniciar motor de análise', variant: 'destructive' });
    },
  });

  const stopAnalysisEngineMutation = useMutation({
    mutationFn: () => backend.trading.stopAnalysisEngine(),
    onSuccess: () => {
      toast({ title: 'Sucesso', description: 'Motor de análise parado' });
      queryClient.invalidateQueries({ queryKey: ['analysis-engine-status'] });
    },
    onError: () => {
      toast({ title: 'Erro', description: 'Falha ao parar motor de análise', variant: 'destructive' });
    },
  });

  const runManualAnalysisMutation = useMutation({
    mutationFn: () => backend.trading.runManualAnalysis(),
    onSuccess: (data) => {
      toast({ 
        title: 'Análise Concluída', 
        description: `${data.results.length} símbolos analisados em ${data.processingTime}ms` 
      });
      queryClient.invalidateQueries();
    },
    onError: () => {
      toast({ title: 'Erro', description: 'Falha na análise manual', variant: 'destructive' });
    },
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Data Collection Status */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Database className="w-5 h-5 text-blue-400" />
            Coletor de Dados
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Status</span>
            <Badge className={dataCollectionStatus?.isRunning ? 'bg-green-600' : 'bg-red-600'}>
              {dataCollectionStatus?.isRunning ? 'Ativo' : 'Parado'}
            </Badge>
          </div>

          {dataCollectionStatus && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Exchanges Conectadas</span>
                <span className="text-white">{dataCollectionStatus.exchangesConnected.length}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400">Símbolos Rastreados</span>
                <span className="text-white">{dataCollectionStatus.symbolsTracked}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400">Pontos de Dados</span>
                <span className="text-white">{dataCollectionStatus.dataPointsCollected.toLocaleString()}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400">Última Atualização</span>
                <span className="text-white text-sm">
                  {new Date(dataCollectionStatus.lastUpdate).toLocaleTimeString('pt-BR')}
                </span>
              </div>
            </>
          )}

          <div className="flex gap-2 pt-2">
            <Button
              onClick={() => startDataCollectionMutation.mutate()}
              disabled={dataCollectionStatus?.isRunning || startDataCollectionMutation.isPending}
              size="sm"
              className="bg-green-600 hover:bg-green-700"
            >
              <Play className="w-4 h-4 mr-2" />
              Iniciar
            </Button>

            <Button
              onClick={() => stopDataCollectionMutation.mutate()}
              disabled={!dataCollectionStatus?.isRunning || stopDataCollectionMutation.isPending}
              size="sm"
              variant="destructive"
            >
              <Square className="w-4 h-4 mr-2" />
              Parar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Engine Status */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Cpu className="w-5 h-5 text-purple-400" />
            Motor de Análise
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Status</span>
            <Badge className={analysisEngineStatus?.isRunning ? 'bg-green-600' : 'bg-red-600'}>
              {analysisEngineStatus?.isRunning ? 'Ativo' : 'Parado'}
            </Badge>
          </div>

          {analysisEngineStatus && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Símbolos Analisados</span>
                <span className="text-white">{analysisEngineStatus.symbolsAnalyzed}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400">Tempo Médio</span>
                <span className="text-white">{analysisEngineStatus.averageProcessingTime}ms</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400">Fila de Análise</span>
                <span className="text-white">{analysisEngineStatus.queueSize}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400">Última Análise</span>
                <span className="text-white text-sm">
                  {new Date(analysisEngineStatus.lastAnalysis).toLocaleTimeString('pt-BR')}
                </span>
              </div>
            </>
          )}

          <div className="flex gap-2 pt-2">
            <Button
              onClick={() => startAnalysisEngineMutation.mutate()}
              disabled={analysisEngineStatus?.isRunning || startAnalysisEngineMutation.isPending}
              size="sm"
              className="bg-green-600 hover:bg-green-700"
            >
              <Play className="w-4 h-4 mr-2" />
              Iniciar
            </Button>

            <Button
              onClick={() => stopAnalysisEngineMutation.mutate()}
              disabled={!analysisEngineStatus?.isRunning || stopAnalysisEngineMutation.isPending}
              size="sm"
              variant="destructive"
            >
              <Square className="w-4 h-4 mr-2" />
              Parar
            </Button>

            <Button
              onClick={() => runManualAnalysisMutation.mutate()}
              disabled={runManualAnalysisMutation.isPending}
              size="sm"
              variant="outline"
              className="border-gray-700 text-white hover:bg-gray-800"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${runManualAnalysisMutation.isPending ? 'animate-spin' : ''}`} />
              Analisar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
