import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Heart, Users, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import BookingForm from '@/components/BookingForm';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function HomePage() {
  const [services, setServices] = useState([]);
  const [showBookingForm, setShowBookingForm] = useState(false);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await axios.get(`${API}/services`);
        setServices(response.data.slice(0, 3));
      } catch (error) {
        console.error('Erro ao carregar serviços:', error);
      }
    };
    fetchServices();
  }, []);

  const iconMap = {
    Stethoscope: Calendar,
    Baby: Users,
    Heart: Heart,
    FlaskConical: Calendar,
  };

  return (
    <div data-testid="home-page">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/5 via-white to-secondary/30 py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight text-slate-900" data-testid="hero-title">
                Cuidados de Saúde de{' '}
                <span className="text-primary">Qualidade</span> em Luanda
              </h1>
              <p className="text-base md:text-lg leading-relaxed text-slate-700" data-testid="hero-subtitle">
                Atendimento médico profissional para toda a família. Agende sua consulta hoje mesmo.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Dialog open={showBookingForm} onOpenChange={setShowBookingForm}>
                  <DialogTrigger asChild>
                    <Button
                      size="lg"
                      className="bg-primary text-white hover:bg-primary/90 h-14 px-8 rounded-lg font-semibold text-lg"
                      data-testid="book-appointment-button"
                    >
                      Agendar Consulta
                      <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Agendar Consulta</DialogTitle>
                    </DialogHeader>
                    <BookingForm onSuccess={() => setShowBookingForm(false)} />
                  </DialogContent>
                </Dialog>
                <Button
                  variant="outline"
                  size="lg"
                  asChild
                  className="h-14 px-8 rounded-lg font-semibold text-lg border-primary text-primary hover:bg-primary/5"
                  data-testid="emergency-contact-button"
                >
                  <a href="tel:+244921776361">
                    <Calendar className="mr-2 w-5 h-5" />
                    Emergência: 921 776 361
                  </a>
                </Button>
              </div>
            </div>
            <div className="relative hidden md:block animate-in fade-in duration-700 delay-300">
              <img
                src="https://images.unsplash.com/photo-1678695972687-033fa0bdbac9?auto=format&fit=crop&w=800&q=60"
                alt="Médico profissional"
                className="rounded-2xl shadow-2xl"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-12 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div data-testid="trust-item-experience">
              <div className="text-4xl font-bold text-primary mb-2">15+</div>
              <div className="text-slate-600">Anos de Experiência</div>
            </div>
            <div data-testid="trust-item-patients">
              <div className="text-4xl font-bold text-primary mb-2">5000+</div>
              <div className="text-slate-600">Pacientes Atendidos</div>
            </div>
            <div data-testid="trust-item-specialists">
              <div className="text-4xl font-bold text-primary mb-2">10+</div>
              <div className="text-slate-600">Especialistas</div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Preview */}
      <section className="py-16 md:py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900 mb-3" data-testid="services-section-title">
              Nossos Serviços
            </h2>
            <p className="text-base text-slate-600">Atendimento completo para sua saúde</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services.map((service) => {
              const IconComponent = iconMap[service.icone] || Calendar;
              return (
                <div
                  key={service.id}
                  className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
                  data-testid={`service-card-${service.nome.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="bg-secondary rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                    <IconComponent className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-primary mb-2">{service.nome}</h3>
                  <p className="text-base text-slate-600">{service.descricao}</p>
                </div>
              );
            })}
          </div>
          <div className="text-center mt-8">
            <Button
              variant="outline"
              asChild
              className="border-primary text-primary hover:bg-primary/5"
              data-testid="view-all-services-button"
            >
              <Link to="/servicos">
                Ver Todos os Serviços
                <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary text-white">
        <div className="max-w-4xl mx-auto px-4 md:px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="cta-title">
            Pronto para Cuidar da Sua Saúde?
          </h2>
          <p className="text-lg mb-8 text-white/90">
            Entre em contacto connosco hoje e agende a sua consulta
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  size="lg"
                  className="bg-white text-primary hover:bg-white/90 h-12 px-8 font-semibold"
                  data-testid="cta-book-button"
                >
                  Agendar Agora
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Agendar Consulta</DialogTitle>
                </DialogHeader>
                <BookingForm />
              </DialogContent>
            </Dialog>
            <Button
              variant="outline"
              size="lg"
              asChild
              className="h-12 px-8 font-semibold border-white text-white hover:bg-white/10"
              data-testid="cta-contact-button"
            >
              <Link to="/contacto">Contactar-nos</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}