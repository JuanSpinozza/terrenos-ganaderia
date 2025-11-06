import AsyncStorage from '@react-native-async-storage/async-storage';
import { Terreno } from '../types/terreno.types';

const STORAGE_KEY = '@terrenos_ganaderia';

export const guardarTerrenos = async (terrenos: Terreno[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(terrenos));
  } catch (error) {
    console.error('Error guardando terrenos:', error);
    throw error;
  }
};

export const cargarTerrenos = async (): Promise<Terreno[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error cargando terrenos:', error);
    return [];
  }
};

export const limpiarTerrenos = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error limpiando terrenos:', error);
    throw error;
  }
};