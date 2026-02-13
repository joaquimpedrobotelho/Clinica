import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Baby, Heart, FlaskConical, Activity } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function ServicesPage() {
  const [services, setServices] = useState([]);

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

  const iconMap = {
    Stethoscope: Calendar,
    Baby: Baby,
    Heart: Heart,
    FlaskConical: FlaskConical,
    Activity: Activity,
  };

  return (
    <div className="py-16 md:py-20" data-testid="services-page">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-slate-900" data-testid="services-page-title">
            Nossos Serviços
          </h1>
          <p className="text-base md:text-lg text-slate-600 max-w-2xl mx-auto">
            Oferecemos uma ampla gama de serviços médicos para atender às necessidades de saúde da sua família
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((service) => {
            const IconComponent = iconMap[service.icone] || Calendar;
            return (
              <div
                key={service.id}
                className="bg-white border border-slate-100 rounded-xl p-8 shadow-sm hover:shadow-lg transition-all"
                data-testid={`service-card-${service.nome.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className="bg-secondary rounded-lg w-14 h-14 flex items-center justify-center mb-4">
                  <IconComponent className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-2xl font-semibold text-primary mb-3">{service.nome}</h3>
                <p className="text-base leading-relaxed text-slate-700">{service.descricao}</p>
              </div>
            );
          })}
        </div>

        {services.length === 0 && (
          <div className="text-center py-12" data-testid="no-services-message">
            <p className="text-slate-600">Nenhum serviço disponível no momento.</p>
          </div>
        )}
      </div>
    </div>
  );
}