import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Play, Pause, Square, Activity, Zap, AlertTriangle } from 'lucide-react';
import { useBackend } from '../hooks/useBackend';

export default function BotControls() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const backend = useBackend();

  const { data: status } = useQuery({
    queryKey: ['bot-status'],
    queryFn: () => backend.trading.getBotStatus(),
  });

  const controlMutation = useMutation({
    mutationFn: (action: 'start' | 'pause' | 'stop') =>
      backend.trading.controlBot({ action }),
    onSuccess: (data) => {
      toast({
        title: data.success ? 'Sucesso' : 'Erro',
        description: data.message,
        variant: data.success ? 'default' : 'destructive',
      });
      queryClient.invalidateQueries({ queryKey: ['bot-status'] });
      
      // If starting the bot, also trigger automatic systems
      if (data.isActive) {
        toast({
          title: 'Sistema Automático Ativado',
          description: 'Análise em tempo real e execução automática de trades iniciadas',
          duration: 5000,
        });
      }
    },
    onError: (error) => {
      console.error('Bot control error:', error);
      toast({
        title: 'Erro',
        description: 'Falha ao controlar o bot',
        variant: 'destructive',
      });
    },
  });

  const handleControl = (action: 'start' | 'pause' | 'stop') => {
    controlMutation.mutate(action);
  };

  const isRunning = status?.isRunning || false;
  const isPaused = status?.isPaused || false;
  const hasCredentials = status?.hasCredentials || false;

  return (
    <div className="flex items-center gap-4">
      {/* Status Badge */}
      <Badge 
        variant={isRunning ? 'default' : 'secondary'}
        className={`flex items-center gap-2 px-3 py-1 ${
          isRunning 
            ? 'bg-green-600 hover:bg-green-700 text-white' 
            : 'bg-gray-600 hover:bg-gray-700 text-white'
        }`}
      >
        {isRunning ? <Zap className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
        {isRunning ? 'Automático' : isPaused ? 'Pausado' : 'Parado'}
      </Badge>

      {!hasCredentials && (
        <Badge className="bg-yellow-600 hover:bg-yellow-700 text-white flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" />
          Sem Credenciais
        </Badge>
      )}

      {/* Control Buttons */}
      <div className="flex gap-2">
        <Button
          onClick={() => handleControl('start')}
          disabled={isRunning || controlMutation.isPending || !hasCredentials}
          size="sm"
          className="bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
          title={!hasCredentials ? 'Configure suas credenciais primeiro' : ''}
        >
          <Play className="w-4 h-4 mr-2" />
          Iniciar Automático
        </Button>

        <Button
          onClick={() => handleControl('pause')}
          disabled={!isRunning || controlMutation.isPending}
          size="sm"
          variant="outline"
          className="border-yellow-600 text-yellow-600 hover:bg-yellow-600 hover:text-white"
        >
          <Pause className="w-4 h-4 mr-2" />
          Pausar
        </Button>

        <Button
          onClick={() => handleControl('stop')}
          disabled={!isRunning || controlMutation.isPending}
          size="sm"
          variant="destructive"
          className="bg-red-600 hover:bg-red-700 text-white"
        >
          <Square className="w-4 h-4 mr-2" />
          Parar Tudo
        </Button>
      </div>
    </div>
  );
}
