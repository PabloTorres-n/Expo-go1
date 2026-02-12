import React, { useState, useEffect } from "react";
import { View, Text, Button, ActivityIndicator, StyleSheet } from "react-native";

const API_URL = "http://192.168.1.103:3000/led"; // Reemplaza con tu IP local

export default function App() {
const [ledOn, setLedOn] = useState<boolean | null>(null);
const [loading, setLoading] = useState<boolean>(true);

// Función para obtener el estado del LED desde la API
const fetchLedStatus = async () => {
  try {
    const response = await fetch(API_URL);
    
    // Si la respuesta no es OK, no intentes procesar el JSON
    if (!response.ok) throw new Error("Respuesta de red no fue ok");

    const data = await response.json();
    
    // Verifica qué llega por consola para estar seguro
    console.log("Datos recibidos:", data); 
    
    setLedOn(data.estado === 1);
  } catch (error) {
    console.error("Error obteniendo estado del LED:", error);
  } finally {
    setLoading(false);
  }
};

// Función para encender/apagar el LED
const toggleLed = async () => {
const newState = ledOn ? 0 : 1;
try {
await fetch(API_URL, {

method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ estado: newState }),
});
setLedOn(!ledOn); // Actualizar estado local
} catch (error) {
console.error("Error cambiando el estado del LED:", error);
}
};

useEffect(() => {
fetchLedStatus(); // Obtener estado del LED al cargar la app
}, []);

if (loading) {
return (
<View style={styles.container}>
<ActivityIndicator size="large" color="#007AFF" />
<Text>Cargando estado del LED...</Text>
</View>
);
}

return (
<View style={styles.container}>
<Text style={styles.text}>
Estado del LED: {ledOn ? "Encendido " : "Apagado "}
</Text>
<Button title={ledOn ? "Apagar" : "Encender"} onPress={toggleLed} />

</View>
);
}

const styles = StyleSheet.create({
container: {
flex: 1,
justifyContent: "center",
alignItems: "center",
},
text: {
fontSize: 20,
marginBottom: 20,
},
});