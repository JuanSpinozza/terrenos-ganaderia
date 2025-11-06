export interface Coordenada {
  lat: number;
  lng: number;
}

export interface Division {
  id: string;
  nombre: string;
  tipo: 'comedero' | 'descanso' | 'pastoreo';
  coordenadas: Coordenada[];
  area_m2: number;
  capacidad_animales?: {
    peso_kg: number;
    cantidad_maxima: number;
  };
}

export interface Terreno {
  id: string;
  nombre: string;
  coordenadas: Coordenada[];
  area_m2: number;
  created_at: number;
  divisiones?: Division[];
}