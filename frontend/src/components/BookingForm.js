import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function BookingForm({ onSuccess }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await axios.get(`${API}/services`);
        setServices(response.data);
      } catch (error) {
        console.error('Erro ao carregar serviços:', error);
      }
    };
    fetchServices();
  }, []);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await axios.post(`${API}/appointments`, data);
      toast.success('Agendamento enviado com sucesso! Entraremos em contacto em breve.');
      if (onSuccess) onSuccess();
    } catch (error) {
      toast.error('Erro ao enviar agendamento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" data-testid="booking-form">
      <div>
        <Label htmlFor="nome">Nome Completo *</Label>
        <Input
          id="nome"
          data-testid="booking-form-nome"
          {...register('nome', { required: 'Nome é obrigatório' })}
          placeholder="Seu nome completo"
          className="h-12"
        />
        {errors.nome && <span className="text-sm text-red-600">{errors.nome.message}</span>}
      </div>

      <div>
        <Label htmlFor="telefone">Telefone *</Label>
        <Input
          id="telefone"
          data-testid="booking-form-telefone"
          type="tel"
          {...register('telefone', { required: 'Telefone é obrigatório' })}
          placeholder="923 456 789"
          className="h-12"
        />
        {errors.telefone && <span className="text-sm text-red-600">{errors.telefone.message}</span>}
      </div>

      <div>
        <Label htmlFor="servico">Serviço *</Label>
        <Select
          onValueChange={(value) => setValue('servico', value)}
          data-testid="booking-form-servico"
        >
          <SelectTrigger className="h-12">
            <SelectValue placeholder="Selecione um serviço" />
          </SelectTrigger>
          <SelectContent>
            {services.map((service) => (
              <SelectItem key={service.id} value={service.nome}>
                {service.nome}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.servico && <span className="text-sm text-red-600">{errors.servico.message}</span>}
      </div>

      <div>
        <Label htmlFor="data_preferida">Data Preferida *</Label>
        <Input
          id="data_preferida"
          data-testid="booking-form-data"
          type="date"
          {...register('data_preferida', { required: 'Data é obrigatória' })}
          className="h-12"
        />
        {errors.data_preferida && <span className="text-sm text-red-600">{errors.data_preferida.message}</span>}
      </div>

      <div>
        <Label htmlFor="mensagem">Mensagem (Opcional)</Label>
        <Textarea
          id="mensagem"
          data-testid="booking-form-mensagem"
          {...register('mensagem')}
          placeholder="Alguma observação adicional?"
          rows={3}
        />
      </div>

      <Button
        type="submit"
        disabled={loading}
        className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-semibold"
        data-testid="booking-form-submit"
      >
        {loading ? 'Enviando...' : 'Enviar Agendamento'}
      </Button>
    </form>
  );
}