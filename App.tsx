import React, { useEffect } from 'react';
import { HomeScreen } from './src/screens/HomeScreen';
import { initializeRUM } from './src/services/elasticRum';
import { RUM_CONFIG } from './src/config/rum.config';

// Inicializar RUM inmediatamente al cargar el módulo
initializeRUM(RUM_CONFIG);

export default function App() {
  return <HomeScreen />;
}