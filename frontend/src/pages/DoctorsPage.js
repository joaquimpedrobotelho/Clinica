import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Award } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await axios.get(`${API}/doctors`);
        setDoctors(response.data);
      } catch (error) {
        console.error('Erro ao carregar médicos:', error);
      }
    };
    fetchDoctors();
  }, []);

  return (
    <div className="py-16 md:py-20" data-testid="doctors-page">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-slate-900" data-testid="doctors-page-title">
            Nossa Equipa Médica
          </h1>
          <p className="text-base md:text-lg text-slate-600 max-w-2xl mx-auto">
            Profissionais qualificados e experientes dedicados ao seu bem-estar
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {doctors.map((doctor) => (
            <div
              key={doctor.id}
              className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all"
              data-testid={`doctor-card-${doctor.nome.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <div className="aspect-square overflow-hidden bg-slate-100">
                <img
                  src={doctor.imagem}
                  alt={doctor.nome}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold text-slate-900 mb-1">{doctor.nome}</h3>
                <div className="flex items-center gap-2 text-primary mb-3">
                  <Award className="w-4 h-4" />
                  <span className="text-sm font-medium">{doctor.especialidade}</span>
                </div>
                <p className="text-base text-slate-600 leading-relaxed">{doctor.descricao}</p>
              </div>
            </div>
          ))}
        </div>

        {doctors.length === 0 && (
          <div className="text-center py-12" data-testid="no-doctors-message">
            <p className="text-slate-600">Nenhum médico disponível no momento.</p>
          </div>
        )}
      </div>
    </div>
  );
}