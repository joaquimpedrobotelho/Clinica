import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white py-12" data-testid="footer">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About */}
          <div>
            <h3 className="text-xl font-bold mb-4">Clínica Vida Nova</h3>
            <p className="text-slate-300 leading-relaxed">
              Cuidados de saúde de qualidade para toda a família em Luanda.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xl font-bold mb-4">Links Rápidos</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/servicos" className="text-slate-300 hover:text-white transition-colors" data-testid="footer-link-servicos">
                  Serviços
                </Link>
              </li>
              <li>
                <Link to="/medicos" className="text-slate-300 hover:text-white transition-colors" data-testid="footer-link-medicos">
                  Médicos
                </Link>
              </li>
              <li>
                <Link to="/contacto" className="text-slate-300 hover:text-white transition-colors" data-testid="footer-link-contacto">
                  Contacto
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-xl font-bold mb-4">Contacto</h3>
            <ul className="space-y-3 text-slate-300">
              <li className="flex items-start gap-2">
                <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>Talatona, Luanda, Angola</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-5 h-5 flex-shrink-0" />
                <span>+244 921 776 361</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-5 h-5 flex-shrink-0" />
                <span>Seg-Sex: 8h-18h | Sáb: 8h-13h</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-700 mt-8 pt-8 text-center text-slate-400">
          <p>&copy; {new Date().getFullYear()} Clínica Vida Nova. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}