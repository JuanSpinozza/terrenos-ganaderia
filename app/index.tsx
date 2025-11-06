// app/index.tsx

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Terreno } from '../types/terreno.types';
import { guardarTerrenos, cargarTerrenos } from '../utils/storage';
import FormularioTerreno from '../components/FormularioTerreno';
import VistaTerreno from '../components/VistaTerreno';

export default function Index() {
  const [terrenos, setTerrenos] = useState<Terreno[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [terrenoSeleccionado, setTerrenoSeleccionado] = useState<Terreno | null>(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    const data = await cargarTerrenos();
    setTerrenos(data);
  };

  const agregarTerreno = async (terreno: Terreno) => {
    const nuevosTerrenos = [...terrenos, terreno];
    setTerrenos(nuevosTerrenos);
    await guardarTerrenos(nuevosTerrenos);
  };

  const eliminarTerreno = (id: string) => {
    Alert.alert('Confirmar', '¿Eliminar este terreno?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          const nuevosTerrenos = terrenos.filter(t => t.id !== id);
          setTerrenos(nuevosTerrenos);
          await guardarTerrenos(nuevosTerrenos);
        },
      },
    ]);
  };

  const renderTerreno = ({ item }: { item: Terreno }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => setTerrenoSeleccionado(item)}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.nombre}</Text>
        <TouchableOpacity
          onPress={() => eliminarTerreno(item.id)}
          style={styles.btnEliminar}
        >
          <Text style={styles.btnEliminarText}>✕</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.cardContent}>
        <View style={styles.cardRow}>
          <Text style={styles.cardLabel}>Área:</Text>
          <Text style={styles.cardValue}>{item.area_m2.toLocaleString()} m²</Text>
        </View>
        <View style={styles.cardRow}>
          <Text style={styles.cardLabel}>Hectáreas:</Text>
          <Text style={styles.cardValue}>
            {(item.area_m2 / 10000).toFixed(2)} ha
          </Text>
        </View>
        <View style={styles.cardRow}>
          <Text style={styles.cardLabel}>Puntos:</Text>
          <Text style={styles.cardValue}>{item.coordenadas.length}</Text>
        </View>
      </View>

      <Text style={styles.cardDate}>
        Creado: {new Date(item.created_at).toLocaleDateString()}
      </Text>
      
      <View style={styles.cardFooter}>
        <Text style={styles.verMapaText}>🗺️ Toca para ver el mapa</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Gestión de Terrenos</Text>
          <Text style={styles.headerSubtitle}>Ganadería</Text>
        </View>
        <TouchableOpacity
          style={styles.btnNuevo}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.btnNuevoText}>+ Nuevo</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={terrenos}
        keyExtractor={item => item.id}
        renderItem={renderTerreno}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🌾</Text>
            <Text style={styles.emptyText}>No hay terrenos registrados</Text>
            <Text style={styles.emptySubtext}>
              Presiona "+ Nuevo" para agregar tu primer terreno
            </Text>
          </View>
        }
      />

      <FormularioTerreno
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onGuardar={agregarTerreno}
      />

      <VistaTerreno
        terreno={terrenoSeleccionado}
        onClose={() => setTerrenoSeleccionado(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 2,
  },
  btnNuevo: {
    backgroundColor: '#27ae60',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  btnNuevoText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    flex: 1,
  },
  btnEliminar: {
    padding: 4,
  },
  btnEliminarText: {
    fontSize: 24,
    color: '#e74c3c',
  },
  cardContent: {
    marginBottom: 12,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  cardLabel: {
    fontSize: 15,
    color: '#7f8c8d',
  },
  cardValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2c3e50',
  },
  cardDate: {
    fontSize: 13,
    color: '#95a5a6',
    marginTop: 8,
  },
  cardFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
  },
  verMapaText: {
    fontSize: 14,
    color: '#3498db',
    textAlign: 'center',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 15,
    color: '#7f8c8d',
    textAlign: 'center',
    lineHeight: 22,
  },
});