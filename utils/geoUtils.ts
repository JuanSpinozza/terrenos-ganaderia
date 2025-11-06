import * as turf from '@turf/turf';
import { Coordenada } from '../types/terreno.types';

export const calcularArea = (coordenadas: Coordenada[]): number => {
  if (coordenadas.length < 3) return 0;
  
  try {
    const coords = coordenadas.map(c => [c.lng, c.lat]);
    coords.push([coordenadas[0].lng, coordenadas[0].lat]); // Cerrar polígono
    
    const polygon = turf.polygon([coords]);
    const area = turf.area(polygon); // Retorna en m²
    
    return Math.round(area * 100) / 100;
  } catch (error) {
    console.error('Error calculando área:', error);
    return 0;
  }
};

export const validarCoordenada = (lat: string, lng: string): boolean => {
  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);
  
  return (
    !isNaN(latNum) && 
    !isNaN(lngNum) && 
    latNum >= -90 && 
    latNum <= 90 && 
    lngNum >= -180 && 
    lngNum <= 180
  );
};

export const calcularCentroide = (coordenadas: Coordenada[]): Coordenada | null => {
  if (coordenadas.length === 0) return null;
  
  try {
    const coords = coordenadas.map(c => [c.lng, c.lat]);
    coords.push([coordenadas[0].lng, coordenadas[0].lat]);
    
    const polygon = turf.polygon([coords]);
    const centroid = turf.centroid(polygon);
    
    return {
      lat: centroid.geometry.coordinates[1],
      lng: centroid.geometry.coordinates[0],
    };
  } catch (error) {
    console.error('Error calculando centroide:', error);
    return null;
  }
};