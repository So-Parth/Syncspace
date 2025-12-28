/**
 * Unified Concurrency Protocol - Message Type Definitions
 * 
 * Defines the core protocol interface for heterogeneous data synchronization
 * across multiple client types (Whiteboard, Code Editor, Kanban Board).
 */

/**
 * Data Type Discriminator
 * Determines the routing and transmission strategy for the message
 */
export enum DataType {
  /** Spatial vector data (e.g., whiteboard drawings) - Low latency, lossy transmission */
  SPATIAL_VECTOR = 'SPATIAL_VECTOR',
  /** Sequential text data (e.g., code edits) - Reliable, ordered transmission */
  SEQUENTIAL_TEXT = 'SEQUENTIAL_TEXT',
  /** Structural list data (e.g., kanban tasks) - Reliable, structural updates */
  STRUCTURAL_LIST = 'STRUCTURAL_LIST'
}

/**
 * Core Synchronization Message Interface
 * 
 * This is the generic packet structure that all clients must conform to.
 * The `dataType` field acts as a discriminator for polymorphic routing.
 */
export interface SyncMessage {
  /** Protocol version identifier */
  protocol: string;
  
  /** Unix timestamp in milliseconds */
  timestamp: number;
  
  /** Session/Room identifier - groups related clients */
  sessionId: string;
  
  /** Unique client identifier - identifies the sender */
  clientId: string;
  
  /** Data type discriminator - determines routing strategy */
  dataType: DataType;
  
  /** Action identifier (e.g., 'draw', 'insert', 'delete', 'update') */
  action: string;
  
  /** Type-specific payload - structure depends on dataType */
  payload: unknown;
}

/**
 * Type guard to check if an object conforms to SyncMessage interface
 */
export function isSyncMessage(obj: unknown): obj is SyncMessage {
  if (typeof obj !== 'object' || obj === null) {
    return false;
  }
  
  const msg = obj as Record<string, unknown>;
  
  return (
    typeof msg.protocol === 'string' &&
    typeof msg.timestamp === 'number' &&
    typeof msg.sessionId === 'string' &&
    typeof msg.clientId === 'string' &&
    Object.values(DataType).includes(msg.dataType as DataType) &&
    typeof msg.action === 'string' &&
    'payload' in msg
  );
}
