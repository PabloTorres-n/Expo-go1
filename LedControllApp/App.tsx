import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, SafeAreaView } from "react-native";

const API_URL = "http://192.168.1.101:3000/leds"; // Fíjate que cambié la ruta a /leds (en plural)

// Definimos un tipo para nuestros LEDs para que TypeScript no se queje
type LedsState = {
  led1: boolean;
  led2: boolean;
  led3: boolean;
};

export default function App() {
  // 1. Cambiamos el estado a un objeto con 3 llaves
  const [leds, setLeds] = useState<LedsState>({
    led1: false,
    led2: false,
    led3: false,
  });
  const [loading, setLoading] = useState<boolean>(true);

  // Función para obtener el estado de TODOS los LEDs
  const fetchLedStatus = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Error en la red");
      const data = await response.json();

      // Suponiendo que la API responde: { led1: 1, led2: 0, led3: 1 }
      setLeds({
        led1: data.led1 === 1,
        led2: data.led2 === 1,
        led3: data.led3 === 1,
      });
    } catch (error) {
      console.error("Error obteniendo estados:", error);
    } finally {
      setLoading(false);
    }
  };

  // 2. Función genérica para cambiar cualquier LED
  const toggleLed = async (ledId: keyof LedsState) => {
    const nuevoEstadoNumero = leds[ledId] ? 0 : 1;

    try {
      // Enviamos el ID del led y el nuevo estado a la API
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          Led: ledId, 
          estado: nuevoEstadoNumero 
        }),
      });

      // 3. Actualizamos solo el LED que cambió en el estado local
      setLeds((prev) => ({
        ...prev,
        [ledId]: !prev[ledId],
      }));
    } catch (error) {
      console.error("Error al cambiar el LED:", error);
    }
  };

  useEffect(() => {
    fetchLedStatus();
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Panel de Control IoT</Text>

      {/* Botón LED 1 */}
      <TouchableOpacity 
        style={[styles.button, leds.led1 ? styles.on : styles.off]} 
        onPress={() => toggleLed("led1")}
      >
        <Text style={styles.buttonText}>{leds.led1 ? "Apagar LED 1" : "Encender LED 1"}</Text>
      </TouchableOpacity>

      {/* Botón LED 2 */}
      <TouchableOpacity 
        style={[styles.button, leds.led2 ? styles.on : styles.off]} 
        onPress={() => toggleLed("led2")}
      >
        <Text style={styles.buttonText}>{leds.led2 ? "Apagar LED 2" : "Encender LED 2"}</Text>
      </TouchableOpacity>

      {/* Botón LED 3 */}
      <TouchableOpacity 
        style={[styles.button, leds.led3 ? styles.on : styles.off]} 
        onPress={() => toggleLed("led3")}
      >
        <Text style={styles.buttonText}>{leds.led3 ? "Apagar LED 3" : "Encender LED 3"}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 40,
  },
  button: {
    width: 200,
    padding: 15,
    borderRadius: 10,
    marginVertical: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
  },
  on: { backgroundColor: "#4CD964" }, // Verde
  off: { backgroundColor: "#FF3B30" }, // Rojo
});