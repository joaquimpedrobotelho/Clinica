import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, Phone, Clock, Mail } from 'lucide-react';
import BookingForm from '@/components/BookingForm';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function ContactPage() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get(`${API}/settings`);
        setSettings(response.data);
      } catch (error) {
        console.error('Erro ao carregar configurações:', error);
      }
    };
    fetchSettings();
  }, []);

  return (
    <div className="py-16 md:py-20" data-testid="contact-page">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-slate-900" data-testid="contact-page-title">
            Entre em Contacto
          </h1>
          <p className="text-base md:text-lg text-slate-600 max-w-2xl mx-auto">
            Estamos aqui para ajudar. Entre em contacto connosco ou agende a sua consulta
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900 mb-6">Informações de Contacto</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4" data-testid="contact-address">
                  <div className="bg-secondary rounded-lg p-3 flex-shrink-0">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-1">Endereço</h3>
                    <p className="text-slate-600">{settings?.clinic_address || 'Talatona, Luanda, Angola'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4" data-testid="contact-phone">
                  <div className="bg-secondary rounded-lg p-3 flex-shrink-0">
                    <Phone className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-1">Telefone</h3>
                    <p className="text-slate-600">+244 {settings?.whatsapp_number || '921 776 361'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4" data-testid="contact-hours">
                  <div className="bg-secondary rounded-lg p-3 flex-shrink-0">
                    <Clock className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-1">Horário</h3>
                    <p className="text-slate-600">{settings?.clinic_hours || 'Segunda a Sexta: 8h - 18h | Sábado: 8h - 13h'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Map Placeholder */}
            <div className="bg-slate-100 rounded-xl h-64 flex items-center justify-center" data-testid="map-placeholder">
              <div className="text-center text-slate-500">
                <MapPin className="w-12 h-12 mx-auto mb-2" />
                <p>Mapa - Talatona, Luanda</p>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="bg-white border border-slate-100 rounded-xl p-8 shadow-sm">
            <h2 className="text-2xl font-semibold text-slate-900 mb-6">Agendar Consulta</h2>
            <BookingForm />
          </div>
        </div>
      </div>
    </div>
  );
}