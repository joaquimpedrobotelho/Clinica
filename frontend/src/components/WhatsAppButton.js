import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MessageCircle } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function WhatsAppButton() {
  const [whatsappNumber, setWhatsappNumber] = useState('921776361');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get(`${API}/settings`);
        setWhatsappNumber(response.data.whatsapp_number);
      } catch (error) {
        console.error('Erro ao buscar configurações:', error);
      }
    };
    fetchSettings();
  }, []);

  const handleWhatsAppClick = () => {
    const message = encodeURIComponent(
      `Olá, gostaria de agendar uma consulta.\n\nNome:\nServiço:\nData desejada:`
    );
    const url = `https://wa.me/244${whatsappNumber}?text=${message}`;
    window.open(url, '_blank');
  };

  return (
    <button
      onClick={handleWhatsAppClick}
      data-testid="whatsapp-button"
      className="fixed bottom-6 right-6 bg-[#25D366] hover:bg-[#25D366]/90 text-white rounded-full p-4 shadow-lg z-[9999] transition-all hover:scale-110 active:scale-95"
      aria-label="Contactar via WhatsApp"
      style={{ zIndex: 9999 }}
    >
      <MessageCircle className="w-6 h-6" />
    </button>
  );
}