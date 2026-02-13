import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LogOut, Calendar, CheckCircle, Clock, Home } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function AdminDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchAppointments();
  }, [navigate]);

  const fetchAppointments = async () => {
    const token = localStorage.getItem('admin_token');
    try {
      const response = await axios.get(`${API}/admin/appointments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAppointments(response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        toast.error('Sessão expirada. Faça login novamente.');
        localStorage.removeItem('admin_token');
        navigate('/admin/login');
      } else {
        toast.error('Erro ao carregar agendamentos.');
      }
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (id, status) => {
    const token = localStorage.getItem('admin_token');
    try {
      await axios.patch(
        `${API}/admin/appointments/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Status atualizado!');
      fetchAppointments();
    } catch (error) {
      toast.error('Erro ao atualizar status.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    toast.success('Logout realizado com sucesso!');
    navigate('/admin/login');
  };

  const pendingCount = appointments.filter((a) => a.status === 'pendente').length;
  const confirmedCount = appointments.filter((a) => a.status === 'confirmado').length;

  return (
    <div className="min-h-screen bg-slate-50" data-testid="admin-dashboard">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Painel Admin</h1>
              <p className="text-sm text-slate-600">Clínica Vida Nova</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" asChild data-testid="admin-home-button">
                <Link to="/">
                  <Home className="w-4 h-4 mr-2" />
                  Site
                </Link>
              </Button>
              <Button variant="outline" onClick={handleLogout} data-testid="admin-logout-button">
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Total de Agendamentos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{appointments.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Pendentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-600">{pendingCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Confirmados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{confirmedCount}</div>
            </CardContent>
          </Card>
        </div>

        {/* Appointments Table */}
        <Card>
          <CardHeader>
            <CardTitle>Agendamentos</CardTitle>
            <CardDescription>Gerir consultas dos pacientes</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-slate-600">A carregar...</div>
            ) : appointments.length === 0 ? (
              <div className="text-center py-8 text-slate-600" data-testid="no-appointments-message">
                Nenhum agendamento ainda.
              </div>
            ) : (
              <div className="space-y-4">
                {appointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors"
                    data-testid={`appointment-${appointment.id}`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-lg">{appointment.nome}</h3>
                          <Badge
                            variant={appointment.status === 'confirmado' ? 'default' : 'secondary'}
                            className={appointment.status === 'confirmado' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
                          >
                            {appointment.status === 'confirmado' ? 'Confirmado' : 'Pendente'}
                          </Badge>
                        </div>
                        <div className="text-sm text-slate-600 space-y-1">
                          <p><strong>Telefone:</strong> {appointment.telefone}</p>
                          <p><strong>Serviço:</strong> {appointment.servico}</p>
                          <p><strong>Data:</strong> {appointment.data_preferida}</p>
                          {appointment.mensagem && (
                            <p><strong>Mensagem:</strong> {appointment.mensagem}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {appointment.status === 'pendente' && (
                          <Button
                            size="sm"
                            onClick={() => updateAppointmentStatus(appointment.id, 'confirmado')}
                            className="bg-green-600 hover:bg-green-700"
                            data-testid={`confirm-appointment-${appointment.id}`}
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Confirmar
                          </Button>
                        )}
                        {appointment.status === 'confirmado' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateAppointmentStatus(appointment.id, 'pendente')}
                            data-testid={`pending-appointment-${appointment.id}`}
                          >
                            <Clock className="w-4 h-4 mr-1" />
                            Pendente
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}