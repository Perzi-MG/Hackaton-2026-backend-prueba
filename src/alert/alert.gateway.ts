// src/alert/alert.gateway.ts
import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

// Habilitamos CORS para que tu frontend en Next.js (usualmente en localhost:3000) pueda conectarse
@WebSocketGateway({ cors: true })
export class AlertGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private interval: NodeJS.Timeout | undefined;

  // Diccionario de partes del cuerpo que definimos para el SVG
  private parts = [
    // 'head',
    // 'hand_left',
    // 'hand_right',
    'arm_upper_left',
    'arm_upper_right',
    'arm_lower_left',
    'arm_lower_right',
    'torso_left',
    'torso_right',
    'leg_left',
    'leg_right'
  ];

  // Niveles de intensidad acordados
  private intensities = ['low', 'medium', 'high'];

  handleConnection(client: Socket) {
    console.log(`🟢 Frontend conectado: ${client.id}`);
    
    // Si es el primer cliente en conectarse, iniciamos la simulación
    if (!this.interval) {
      this.startSimulation();
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`🔴 Frontend desconectado: ${client.id}`);
    
    // Si no hay clientes conectados (en un escenario real manejarías esto mejor), 
    // detenemos el intervalo para no consumir memoria.
    if (this.server.engine.clientsCount === 0) {
      clearInterval(this.interval);
      this.interval = undefined;
    }
  }

  // Esta función simula lo que haría Gemini 1.5 Flash al procesar el video
  // Esta función simula lo que haría Gemini 1.5 Flash procesando el frame
  private startSimulation() {
    console.log('🚀 Iniciando simulación de alertas simultáneas...');
    
    this.interval = setInterval(() => {
      // Decidimos aleatoriamente cuántas alertas enviar a la vez (entre 1 y 3)
      const numAlerts = Math.floor(Math.random() * 8) + 1;
      const currentAlerts: { part: string; intensity: string }[] = [];
      
      // Hacemos una copia del arreglo de partes para no repetir la misma parte en un solo envío
      const availableParts = [...this.parts];

      for (let i = 0; i < numAlerts; i++) {
        // Seleccionamos y removemos una parte al azar
        const randomIndex = Math.floor(Math.random() * availableParts.length);
        const randomPart = availableParts.splice(randomIndex, 1)[0];
        
        // Asignamos una intensidad al azar
        const randomIntensity = this.intensities[Math.floor(Math.random() * this.intensities.length)];

        currentAlerts.push({
          part: randomPart,
          intensity: randomIntensity
        });
      }

      // Nuevo formato de payload con un array "alerts"
      const payload = {
        alerts: currentAlerts,
        timestamp: new Date().toISOString(),
        mockMessage: `Detección múltiple en ${numAlerts} zona(s) simultáneas`
      };

      console.log('Emitiendo alerta:', payload);
      this.server.emit('security_alert', payload);
      
      // Timeout para "apagar" esas partes específicas simulando que pasó el peligro
      setTimeout(() => {
        // Mapeamos el mismo array para enviar todo con intensidad "none"
        const clearAlerts = currentAlerts.map(alert => ({
          part: alert.part,
          intensity: 'none'
        }));
        
        this.server.emit('security_alert', { alerts: clearAlerts });
      }, 10000);

    }, 500);
  }
}