import React, { useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import uuid from 'react-native-uuid';
import { Coordenada, Terreno } from '../types/terreno.types';
import { calcularArea, validarCoordenada } from '../utils/geoUtils';

interface Props {
  visible: boolean;
  onClose: () => void;
  onGuardar: (terreno: Terreno) => void;
}

export default function FormularioTerreno({ visible, onClose, onGuardar }: Props) {
  const [nombre, setNombre] = useState('');
  const [coordenadas, setCoordenadas] = useState<Coordenada[]>([]);
  const [coordInput, setCoordInput] = useState(''); // Campo único

  const resetForm = () => {
    setNombre('');
    setCoordenadas([]);
    setCoordInput('');
  };

  const agregarPunto = () => {
    // Separar por coma y limpiar espacios
    const partes = coordInput.split(',').map(p => p.trim());
    
    if (partes.length !== 2) {
      Alert.alert('Error', 'Formato incorrecto. Usa: latitud,longitud\nEjemplo: 4.7110,-74.0721');
      return;
    }

    const latInput = partes[0];
    const lngInput = partes[1];

    if (!validarCoordenada(latInput, lngInput)) {
      Alert.alert('Error', 'Coordenadas inválidas. Verifica los valores.');
      return;
    }

    const nuevoPunto: Coordenada = {
      lat: parseFloat(latInput),
      lng: parseFloat(lngInput),
    };

    setCoordenadas([...coordenadas, nuevoPunto]);
    setCoordInput(''); // Limpiar el campo
  };

  const eliminarPunto = (index: number) => {
    setCoordenadas(coordenadas.filter((_, i) => i !== index));
  };

  const guardar = () => {
    if (!nombre.trim()) {
      Alert.alert('Error', 'Ingresa un nombre para el terreno');
      return;
    }

    if (coordenadas.length < 3) {
      Alert.alert('Error', 'Se necesitan al menos 3 puntos para formar un polígono');
      return;
    }

    const area = calcularArea(coordenadas);

    const nuevoTerreno: Terreno = {
      id: uuid.v4() as string,
      nombre: nombre.trim(),
      coordenadas,
      area_m2: area,
      created_at: Date.now(),
    };

    onGuardar(nuevoTerreno);
    resetForm();
    onClose();
    Alert.alert('Éxito', `Terreno "${nombre}" guardado\nÁrea: ${area.toLocaleString()} m²`);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Nuevo Terreno</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          <Text style={styles.label}>Nombre del Terreno</Text>
          <TextInput
            style={styles.input}
            value={nombre}
            onChangeText={setNombre}
            placeholder="Ej: Potrero Norte"
          />

          <Text style={styles.sectionTitle}>Coordenadas del Polígono</Text>
          <Text style={styles.hint}>
            Ingresa las esquinas de tu terreno (mínimo 3 puntos)
          </Text>

          {/* CAMPO ÚNICO DE COORDENADAS */}
          <View style={styles.coordInputContainer}>
            <Text style={styles.label}>Coordenadas (Latitud, Longitud)</Text>
            <TextInput
              style={[styles.input, styles.coordInputField]}
              value={coordInput}
              onChangeText={setCoordInput}
              placeholder="Ej: 4.7110,-74.0721"
              keyboardType="numeric"
            />
            <Text style={styles.coordExample}>
              💡 Formato: latitud,longitud (separados por coma)
            </Text>
          </View>

          <TouchableOpacity style={styles.btnAgregar} onPress={agregarPunto}>
            <Text style={styles.btnAgregarText}>+ Agregar Punto</Text>
          </TouchableOpacity>

          {coordenadas.length > 0 && (
            <View style={styles.puntosContainer}>
              <Text style={styles.puntosTitle}>
                Puntos agregados ({coordenadas.length})
              </Text>
              {coordenadas.map((punto, index) => (
                <View key={index} style={styles.puntoItem}>
                  <Text style={styles.puntoText}>
                    {index + 1}. {punto.lat.toFixed(6)}, {punto.lng.toFixed(6)}
                  </Text>
                  <TouchableOpacity onPress={() => eliminarPunto(index)}>
                    <Text style={styles.puntoEliminar}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}

              {coordenadas.length >= 3 && (
                <View style={styles.areaPreview}>
                  <Text style={styles.areaPreviewText}>
                    Área estimada: {calcularArea(coordenadas).toLocaleString()} m²
                  </Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.btn, styles.btnCancelar]}
            onPress={() => {
              resetForm();
              onClose();
            }}
          >
            <Text style={styles.btnCancelarText}>Cancelar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.btnGuardar]} onPress={guardar}>
            <Text style={styles.btnGuardarText}>Guardar Terreno</Text>
          </TouchableOpacity>
        </View>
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
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  closeButton: {
    fontSize: 28,
    color: '#7f8c8d',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 24,
    marginBottom: 8,
  },
  hint: {
    fontSize: 13,
    color: '#7f8c8d',
    marginBottom: 16,
  },
  coordInputContainer: {
    marginBottom: 12,
  },
  coordInputField: {
    backgroundColor: '#f8f9fa',
    borderWidth: 2,
    borderColor: '#3498db',
  },
  coordExample: {
    fontSize: 12,
    color: '#3498db',
    marginTop: 6,
    fontStyle: 'italic',
  },
  btnAgregar: {
    backgroundColor: '#3498db',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  btnAgregarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  puntosContainer: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  puntosTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 12,
  },
  puntoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 6,
    marginBottom: 8,
  },
  puntoText: {
    fontSize: 14,
    color: '#2c3e50',
    flex: 1,
    fontFamily: 'monospace',
  },
  puntoEliminar: {
    fontSize: 20,
    color: '#e74c3c',
    paddingHorizontal: 8,
  },
  areaPreview: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#27ae60',
    borderRadius: 6,
  },
  areaPreviewText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  btn: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnCancelar: {
    backgroundColor: '#ecf0f1',
  },
  btnCancelarText: {
    color: '#2c3e50',
    fontSize: 16,
    fontWeight: '600',
  },
  btnGuardar: {
    backgroundColor: '#27ae60',
  },
  btnGuardarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});