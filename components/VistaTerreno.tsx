// components/VistaTerreno.tsx

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import Svg, { Polygon, Circle, Line, Text as SvgText } from 'react-native-svg';
import { Terreno, Coordenada } from '../types/terreno.types';

interface Props {
  terreno: Terreno | null;
  onClose: () => void;
}

const SCREEN_WIDTH = Dimensions.get('window').width;
const MAP_SIZE = SCREEN_WIDTH - 40;
const PADDING = 30;

// Convertir coordenadas geográficas a coordenadas de pantalla
function coordenadasAPantalla(coordenadas: Coordenada[]): string {
  if (coordenadas.length === 0) return '';

  // Encontrar límites (bounding box)
  const lats = coordenadas.map(c => c.lat);
  const lngs = coordenadas.map(c => c.lng);
  
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  
  const latRange = maxLat - minLat || 0.001;
  const lngRange = maxLng - minLng || 0.001;
  
  // Calcular área disponible para dibujo
  const dibujoSize = MAP_SIZE - (PADDING * 2);
  
  // Convertir cada coordenada
  const puntos = coordenadas.map(coord => {
    // Normalizar a 0-1
    const x = (coord.lng - minLng) / lngRange;
    const y = (coord.lat - minLat) / latRange;
    
    // Escalar al tamaño del canvas (invertir Y porque SVG crece hacia abajo)
    const screenX = PADDING + (x * dibujoSize);
    const screenY = PADDING + ((1 - y) * dibujoSize);
    
    return `${screenX},${screenY}`;
  });
  
  return puntos.join(' ');
}

// Obtener puntos individuales para dibujar círculos
function obtenerPuntos(coordenadas: Coordenada[]): Array<{x: number, y: number}> {
  if (coordenadas.length === 0) return [];

  const lats = coordenadas.map(c => c.lat);
  const lngs = coordenadas.map(c => c.lng);
  
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  
  const latRange = maxLat - minLat || 0.001;
  const lngRange = maxLng - minLng || 0.001;
  const dibujoSize = MAP_SIZE - (PADDING * 2);
  
  return coordenadas.map(coord => {
    const x = (coord.lng - minLng) / lngRange;
    const y = (coord.lat - minLat) / latRange;
    
    return {
      x: PADDING + (x * dibujoSize),
      y: PADDING + ((1 - y) * dibujoSize),
    };
  });
}

export default function VistaTerreno({ terreno, onClose }: Props) {
  if (!terreno) return null;

  const puntosPoligono = coordenadasAPantalla(terreno.coordenadas);
  const puntosCirculos = obtenerPuntos(terreno.coordenadas);

  return (
    <Modal visible={!!terreno} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>{terreno.nombre}</Text>
            <Text style={styles.subtitle}>
              {terreno.area_m2.toLocaleString()} m² • {(terreno.area_m2 / 10000).toFixed(2)} ha
            </Text>
          </View>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {/* Vista del terreno */}
          <View style={styles.mapContainer}>
            <Text style={styles.mapTitle}>Vista del Terreno</Text>
            <View style={styles.mapWrapper}>
              <Svg width={MAP_SIZE} height={MAP_SIZE} style={styles.svg}>
                {/* Cuadrícula de fondo */}
                <Line x1="0" y1={MAP_SIZE/2} x2={MAP_SIZE} y2={MAP_SIZE/2} stroke="#e0e0e0" strokeWidth="1" />
                <Line x1={MAP_SIZE/2} y1="0" x2={MAP_SIZE/2} y2={MAP_SIZE} stroke="#e0e0e0" strokeWidth="1" />
                
                {/* Polígono del terreno */}
                <Polygon
                  points={puntosPoligono}
                  fill="rgba(46, 204, 113, 0.3)"
                  stroke="#27ae60"
                  strokeWidth="3"
                />
                
                {/* Puntos/esquinas */}
                {puntosCirculos.map((punto, index) => (
                  <React.Fragment key={index}>
                    <Circle
                      cx={punto.x}
                      cy={punto.y}
                      r="6"
                      fill="#e74c3c"
                      stroke="#fff"
                      strokeWidth="2"
                    />
                    <SvgText
                      x={punto.x + 10}
                      y={punto.y - 10}
                      fill="#2c3e50"
                      fontSize="12"
                      fontWeight="bold"
                    >
                      {index + 1}
                    </SvgText>
                  </React.Fragment>
                ))}
              </Svg>
              
              <View style={styles.compass}>
                <Text style={styles.compassText}>N ↑</Text>
              </View>
            </View>
            <Text style={styles.mapHint}>
              Los números rojos indican las esquinas del terreno
            </Text>
          </View>

          {/* Información detallada */}
          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>Información General</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Área total:</Text>
              <Text style={styles.infoValue}>{terreno.area_m2.toLocaleString()} m²</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Hectáreas:</Text>
              <Text style={styles.infoValue}>
                {(terreno.area_m2 / 10000).toFixed(4)} ha
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Puntos definidos:</Text>
              <Text style={styles.infoValue}>{terreno.coordenadas.length}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Fecha de creación:</Text>
              <Text style={styles.infoValue}>
                {new Date(terreno.created_at).toLocaleDateString()}
              </Text>
            </View>
          </View>

          {/* Coordenadas */}
          <View style={styles.coordSection}>
            <Text style={styles.infoTitle}>Coordenadas (Esquinas)</Text>
            {terreno.coordenadas.map((coord, index) => (
              <View key={index} style={styles.coordItem}>
                <View style={styles.coordNumber}>
                  <Text style={styles.coordNumberText}>{index + 1}</Text>
                </View>
                <View style={styles.coordData}>
                  <Text style={styles.coordText}>
                    Lat: {coord.lat.toFixed(6)}
                  </Text>
                  <Text style={styles.coordText}>
                    Lng: {coord.lng.toFixed(6)}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Capacidad ganadera estimada */}
          <View style={styles.ganaderiaSection}>
            <Text style={styles.infoTitle}>💡 Capacidad Estimada</Text>
            <Text style={styles.ganaderiaHint}>
              Basado en normativas ganaderas:
            </Text>
            
            <View style={styles.ganaderiaCard}>
              <Text style={styles.ganaderiaType}>🐄 Bovinos (&lt;150 kg)</Text>
              <Text style={styles.ganaderiaCapacity}>
                Hasta {Math.floor(terreno.area_m2 / 1.5)} animales
              </Text>
              <Text style={styles.ganaderiaDetail}>1.5 m² por animal</Text>
            </View>

            <View style={styles.ganaderiaCard}>
              <Text style={styles.ganaderiaType}>🐂 Bovinos (150-220 kg)</Text>
              <Text style={styles.ganaderiaCapacity}>
                Hasta {Math.floor(terreno.area_m2 / 1.7)} animales
              </Text>
              <Text style={styles.ganaderiaDetail}>1.7 m² por animal</Text>
            </View>

            <View style={styles.ganaderiaCard}>
              <Text style={styles.ganaderiaType}>🐃 Bovinos (&gt;220 kg)</Text>
              <Text style={styles.ganaderiaCapacity}>
                Hasta {Math.floor(terreno.area_m2 / 1.8)} animales
              </Text>
              <Text style={styles.ganaderiaDetail}>1.8 m² por animal</Text>
            </View>

            <View style={styles.ganaderiaCard}>
              <Text style={styles.ganaderiaType}>🐮 Adultos (500 kg)</Text>
              <Text style={styles.ganaderiaCapacity}>
                Hasta {Math.floor(terreno.area_m2 / 2.25)} animales
              </Text>
              <Text style={styles.ganaderiaDetail}>2.25 m² por animal</Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  subtitle: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 4,
  },
  closeButton: {
    fontSize: 28,
    color: '#7f8c8d',
  },
  content: {
    flex: 1,
  },
  mapContainer: {
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  mapTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 12,
  },
  mapWrapper: {
    position: 'relative',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  svg: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  compass: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#3498db',
  },
  compassText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#3498db',
  },
  mapHint: {
    fontSize: 12,
    color: '#7f8c8d',
    marginTop: 8,
    textAlign: 'center',
  },
  infoSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ecf0f1',
  },
  infoLabel: {
    fontSize: 15,
    color: '#7f8c8d',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2c3e50',
  },
  coordSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  coordItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 8,
  },
  coordNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e74c3c',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  coordNumberText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  coordData: {
    flex: 1,
  },
  coordText: {
    fontSize: 14,
    color: '#2c3e50',
    fontFamily: 'monospace',
  },
  ganaderiaSection: {
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  ganaderiaHint: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 16,
  },
  ganaderiaCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#27ae60',
  },
  ganaderiaType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 8,
  },
  ganaderiaCapacity: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#27ae60',
    marginBottom: 4,
  },
  ganaderiaDetail: {
    fontSize: 13,
    color: '#7f8c8d',
  },
});