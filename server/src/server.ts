/**
 * Hub Server - Entry Point
 * 
 * Real-Time Collaborative System Hub
 * Unified Concurrency Protocol Server
 * 
 * Initializes Express HTTP server and Socket.io WebSocket server
 * with polymorphic routing for heterogeneous data types.
 */

import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { config, validateConfig } from './config/env';
import { handleConnection } from './handlers/socketHandler';

/**
 * Initialize and start the Hub server
 */
function startServer(): void {
  // Validate environment configuration
  try {
    validateConfig();
  } catch (error) {
    console.error('[Hub] Configuration validation failed:', error);
    process.exit(1);
  }
  
  // Create Express application
  const app = express();
  
  // Basic middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  
  // Health check endpoint
  app.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      timestamp: Date.now(),
      service: 'hub-server',
      version: '1.0.0'
    });
  });
  
  // Create HTTP server
  const httpServer = createServer(app);
  
  // Initialize Socket.io with CORS configuration
  const io = new Server(httpServer, {
    cors: {
      origin: config.corsOrigin,
      methods: ['GET', 'POST'],
      credentials: true
    },
    // Connection options
    pingTimeout: 60000,
    pingInterval: 25000
  });
  
  // Socket.io connection listener
  io.on('connection', (socket) => {
    handleConnection(socket);
  });


  app.get("/", (req, res) => {
  res.send("<h1>SyncSpace Server is Running 🚀</h1><p>WebSocket endpoint is ready.</p>");
});
  // Start HTTP server
  httpServer.listen(config.port, config.host, () => {
    console.log(`[Hub] Server started on http://${config.host}:${config.port}`);
    console.log(`[Hub] Environment: ${config.nodeEnv}`);
    console.log(`[Hub] CORS Origin: ${config.corsOrigin}`);
    console.log(`[Hub] Waiting for connections...`);
  });
  
  // Graceful shutdown handling
  const shutdown = (signal: string) => {
    console.log(`\n[Hub] Received ${signal}. Starting graceful shutdown...`);
    
    httpServer.close(() => {
      console.log('[Hub] HTTP server closed');
      io.close(() => {
        console.log('[Hub] Socket.io server closed');
        console.log('[Hub] Graceful shutdown complete');
        process.exit(0);
      });
    });
    
    // Force shutdown after 10 seconds
    setTimeout(() => {
      console.error('[Hub] Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  };
  
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  
  // Global error handlers
  process.on('uncaughtException', (error: Error) => {
    console.error('[Hub] Uncaught Exception:', error);
    shutdown('uncaughtException');
  });
  
  process.on('unhandledRejection', (reason: unknown) => {
    console.error('[Hub] Unhandled Rejection:', reason);
    // Don't shutdown on unhandled rejection in production
    if (config.nodeEnv === 'development') {
      shutdown('unhandledRejection');
    }
  });
}


// Start the server
startServer();
