import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Database, Loader2 } from 'lucide-react';
import backend from '~backend/client';

export default function SampleDataButton() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createSampleDataMutation = useMutation({
    mutationFn: () => backend.trading.createSampleData(),
    onSuccess: (data) => {
      toast({
        title: 'Sucesso',
        description: `${data.message}. ${data.tradesCreated} trades e ${data.logsCreated} logs criados.`,
      });
      // Invalidate all queries to refresh the data
      queryClient.invalidateQueries();
    },
    onError: (error) => {
      console.error('Sample data creation error:', error);
      toast({
        title: 'Erro',
        description: 'Falha ao criar dados de exemplo',
        variant: 'destructive',
      });
    },
  });

  return (
    <Button
      onClick={() => createSampleDataMutation.mutate()}
      disabled={createSampleDataMutation.isPending}
      variant="outline"
      size="sm"
      className="border-gray-700 text-gray-300 hover:bg-gray-800"
    >
      {createSampleDataMutation.isPending ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : (
        <Database className="w-4 h-4 mr-2" />
      )}
      Criar Dados de Exemplo
    </Button>
  );
}
