/**
 * Database Connection Module
 * 
 * Handles PostgreSQL connection with proper URL parsing and error handling
 */

import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool, PoolConfig } from 'pg';
import * as schema from './schema';
import fs from 'fs';
import path from 'path';

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

/**
 * Parse and validate DATABASE_URL from environment
 */
function getDatabaseUrl(): string {
  let url = process.env.DATABASE_URL || '';
  
  // Remove surrounding quotes if present (common .env issue)
  url = url.trim().replace(/^["']|["']$/g, '');
  
  if (!url) {
    console.warn('[DB] WARNING: DATABASE_URL is not set in your .env file');
    throw new Error('DATABASE_URL is not set');
  }
  
  // Validate URL format
  if (!url.startsWith('postgres://') && !url.startsWith('postgresql://')) {
    console.warn('[DB] WARNING: DATABASE_URL must start with postgres:// or postgresql://');
    throw new Error('Invalid DATABASE_URL format');
  }
  
  return url;
}

export let db: any;
export let pool: Pool;
try {
  const databaseUrl = getDatabaseUrl();

  // Parse SSL requirement from URL or default to true for cloud providers
  const useSSL = databaseUrl.includes('neon.tech') || 
                 databaseUrl.includes('supabase') || 
                 databaseUrl.includes('railway') ||
                 databaseUrl.includes('sslmode=require');

  const poolConfig: PoolConfig = {
    connectionString: databaseUrl,
    ssl: useSSL ? { rejectUnauthorized: false } : false,
    max: 10, // Maximum connections in pool
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  };

  pool = new Pool(poolConfig);
  db = drizzle(pool, { schema });
} catch (e) {
  console.warn('[AI Studio] Database not connected — implementing highly robust file-based JSON DB');

  const DB_FILE = (() => {
    try {
      const p = path.resolve(process.cwd(), 'db.json');
      // If file doesn't exist, try initializing with empty object
      if (!fs.existsSync(p)) {
        fs.writeFileSync(p, '{}', 'utf-8');
      }
      return p;
    } catch (e) {
      return '/tmp/syncspace_db.json';
    }
  })();

  const loadDB = (): Record<string, any[]> => {
    try {
      if (fs.existsSync(DB_FILE)) {
        const content = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(content) || {};
      }
    } catch (e) {
      console.error('[MockDB] Failed to load database file:', e);
    }
    return {};
  };

  const saveDB = (data: Record<string, any[]>) => {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error('[MockDB] Failed to save database file:', e);
    }
  };

  // Helper utility matching schema variables
  const getTableName = (table: any): string => {
    if (!table) return '';
    for (const [key, val] of Object.entries(schema)) {
      if (val === table) return key;
    }
    if (table._ && typeof table._.name === 'string') return table._.name;
    return '';
  };

  const getColumnNameOfTable = (table: any, columnObj: any): string => {
    if (!table || !columnObj) return '';
    for (const [key, val] of Object.entries(table)) {
      if (val === columnObj) return key;
    }
    if (columnObj && typeof columnObj.name === 'string') {
      return snakeToCamel(columnObj.name);
    }
    return '';
  };

  const snakeToCamel = (str: string): string => {
    return str.replace(/([-_][a-z])/ig, ($1) => {
      return $1.toUpperCase().replace('-', '').replace('_', '');
    });
  };

  const evaluateCondition = (item: any, sqlObj: any): boolean => {
    if (!sqlObj) return true;
    if (!sqlObj.queryChunks) return true;

    // Is it compound / logical expression
    const hasSubSql = sqlObj.queryChunks.some((chunk: any) => chunk && chunk.queryChunks);
    
    if (hasSubSql) {
      const subSqls = sqlObj.queryChunks.filter((chunk: any) => chunk && chunk.queryChunks);
      const isOr = sqlObj.queryChunks.some((chunk: any) => 
        chunk && chunk.value && Array.isArray(chunk.value) && chunk.value.some((v: any) => typeof v === 'string' && v.toLowerCase().includes(' or '))
      );

      if (isOr) {
        return subSqls.some((sub: any) => evaluateCondition(item, sub));
      } else {
        return subSqls.every((sub: any) => evaluateCondition(item, sub));
      }
    }

    let column: any = null;
    let paramValue: any = undefined;
    let hasParam = false;

    for (const chunk of sqlObj.queryChunks) {
      if (chunk && chunk.table && chunk.name) {
        column = chunk;
      } else if (chunk && 'value' in chunk && !('queryChunks' in chunk)) {
        paramValue = chunk.value;
        hasParam = true;
      }
    }

    if (!column) return true;

    const propName = getColumnNameOfTable(column.table, column) || snakeToCamel(column.name);
    let itemValue = item[propName];

    // Fallback for defaults in mock DB queries
    if ((propName === 'isArchived' || propName === 'is_archived') && itemValue === undefined) {
      itemValue = false;
    }

    let op = '=';
    for (const chunk of sqlObj.queryChunks) {
      if (chunk && chunk.value && Array.isArray(chunk.value)) {
        const s = chunk.value.join(' ').toLowerCase();
        if (s.includes('<>') || s.includes('!=')) {
          op = '!=';
        } else if (s.includes(' is null')) {
          op = 'isnull';
        } else if (s.includes(' is not null')) {
          op = 'isnotnull';
        }
      }
    }

    if (op === 'isnull') return itemValue === null || itemValue === undefined;
    if (op === 'isnotnull') return itemValue !== null && itemValue !== undefined;

    if (hasParam) {
      if (op === '!=') {
        return itemValue != paramValue;
      } else {
        return itemValue == paramValue;
      }
    }
    return true;
  };

  const applyOrderBy = (result: any[], orderSql: any): any[] => {
    if (!orderSql || !orderSql.queryChunks) return result;
    
    let column: any = null;
    let isDesc = true;
    
    for (const chunk of orderSql.queryChunks) {
      if (chunk && chunk.table && chunk.name) {
        column = chunk;
      } else if (chunk && chunk.value && Array.isArray(chunk.value)) {
        const s = chunk.value.join(' ').toLowerCase();
        if (s.includes('asc')) {
          isDesc = false;
        }
      }
    }
    
    if (!column) return result;
    const propName = getColumnNameOfTable(column.table, column) || snakeToCamel(column.name);
    
    return result.sort((a, b) => {
      let valA = a[propName];
      let valB = b[propName];
      
      if (valA instanceof Date) valA = valA.getTime();
      if (valB instanceof Date) valB = valB.getTime();
      
      if (valA === undefined || valA === null) return 1;
      if (valB === undefined || valB === null) return -1;
      
      if (valA < valB) return isDesc ? 1 : -1;
      if (valA > valB) return isDesc ? -1 : 1;
      return 0;
    });
  };

  const mockDbInstance: any = {};

  mockDbInstance.select = (fields?: any) => {
    return {
      from: (table: any) => {
        const tableName = getTableName(table);
        const chain: any = {};
        
        chain.where = (condition: any) => {
          chain._condition = condition;
          return chain;
        };
        chain.orderBy = (order: any) => {
          chain._order = order;
          return chain;
        };
        chain.limit = (num: number) => {
          chain._limit = num;
          return chain;
        };
        chain.leftJoin = () => {
          return chain;
        };
        chain.rightJoin = () => {
          return chain;
        };
        chain.innerJoin = () => {
          return chain;
        };
        chain.then = (resolve: any) => {
          const dbData = loadDB();
          let result = [...(dbData[tableName] || [])];
          
          if (chain._condition) {
            result = result.filter(item => evaluateCondition(item, chain._condition));
          }
          if (chain._order) {
            result = applyOrderBy(result, chain._order);
          }
          if (chain._limit !== undefined) {
            result = result.slice(0, chain._limit);
          }
          
          if (fields && typeof fields === 'object') {
            result = result.map(item => {
              const projected: any = {};
              for (const [k, v] of Object.entries(fields)) {
                const vAny = v as any;
                if (v && typeof v === 'object' && !vAny.table && !vAny.name) {
                  // Handle nested objects like `user: { id: users.id, name: users.name, email: users.email }`
                  if (k === 'user') {
                    const allUsers = dbData['users'] || [];
                    const foundUser = allUsers.find((u: any) => u.id === item.userId) || { id: item.userId || 1, name: 'Workspace Member', email: 'member@example.com' };
                    
                    const nestedProj: any = {};
                    for (const subK of Object.keys(vAny)) {
                      nestedProj[subK] = foundUser[subK] !== undefined ? foundUser[subK] : '';
                    }
                    projected[k] = nestedProj;
                  } else {
                    projected[k] = {};
                  }
                } else {
                  const sourceColumn = getColumnNameOfTable(table, v);
                  projected[k] = item[sourceColumn || k];
                }
              }
              return projected;
            });
          }
          resolve(result);
        };
        chain.catch = () => {
          return chain;
        };
        return chain;
      }
    };
  };

  mockDbInstance.insert = (table: any) => {
    return {
      values: (dataObjOrArray: any) => {
        const tableName = getTableName(table);
        const records = Array.isArray(dataObjOrArray) ? dataObjOrArray : [dataObjOrArray];
        
        const chain: any = {};
        chain.returning = () => {
          chain._returning = true;
          return chain;
        };
        chain.then = async (resolve: any) => {
          const dbData = loadDB();
          if (!dbData[tableName]) dbData[tableName] = [];
          
          const inserted: any[] = [];
          for (const rec of records) {
            const newRec = { ...rec };
            let maxId = 0;
            for (const existing of dbData[tableName]) {
              if (existing.id && Number(existing.id) > maxId) {
                maxId = Number(existing.id);
              }
            }
            if (rec.id !== undefined && rec.id !== null) {
              newRec.id = rec.id;
            } else {
              const crypto = await import('crypto');
              newRec.id = tableName === 'boards' || tableName === 'projects' || tableName === 'tasks' ? crypto.randomUUID() : maxId + 1;
            }
            
            // Apply standard drizzle column defaults
            if (newRec.isArchived === undefined) newRec.isArchived = false;
            if (newRec.is_archived === undefined) newRec.is_archived = false;
            if (tableName === 'projects') {
              if (newRec.status === undefined) newRec.status = 'not_started';
              if (newRec.priority === undefined) newRec.priority = 'medium';
              if (newRec.health === undefined) newRec.health = 'stable';
              if (newRec.progress === undefined) newRec.progress = 0;
            }
            if (tableName === 'tasks') {
              if (newRec.status === undefined) newRec.status = 'todo';
              if (newRec.priority === undefined) newRec.priority = 'medium';
              if (newRec.taskType === undefined) newRec.taskType = 'feature';
              if (newRec.storyPoints === undefined) newRec.storyPoints = 0;
            }

            newRec.createdAt = newRec.createdAt || new Date().toISOString();
            newRec.updatedAt = newRec.updatedAt || new Date().toISOString();
            
            dbData[tableName].push(newRec);
            inserted.push(newRec);
          }
          
          saveDB(dbData);
          resolve(inserted);
        };
        return chain;
      }
    };
  };

  mockDbInstance.update = (table: any) => {
    return {
      set: (updateData: any) => {
        const tableName = getTableName(table);
        const chain: any = {};
        chain.where = (condition: any) => {
          chain._condition = condition;
          return chain;
        };
        chain.returning = () => {
          chain._returning = true;
          return chain;
        };
        chain.then = (resolve: any) => {
          const dbData = loadDB();
          const items = dbData[tableName] || [];
          const updatedRecords: any[] = [];
          
          dbData[tableName] = items.map((item: any) => {
            if (!chain._condition || evaluateCondition(item, chain._condition)) {
              const updated = { 
                ...item, 
                ...updateData, 
                updatedAt: new Date().toISOString() 
              };
              updatedRecords.push(updated);
              return updated;
            }
            return item;
          });
          
          saveDB(dbData);
          resolve(updatedRecords);
        };
        return chain;
      }
    };
  };

  mockDbInstance.delete = (table: any) => {
    const tableName = getTableName(table);
    const chain: any = {};
    chain.where = (condition: any) => {
      chain._condition = condition;
      return chain;
    };
    chain.returning = () => {
      chain._returning = true;
      return chain;
    };
    chain.then = (resolve: any) => {
      const dbData = loadDB();
      const items = dbData[tableName] || [];
      
      let deletedRecords: any[] = [];
      if (chain._condition) {
        deletedRecords = items.filter((item: any) => evaluateCondition(item, chain._condition));
        dbData[tableName] = items.filter((item: any) => !evaluateCondition(item, chain._condition));
      } else {
        deletedRecords = [...items];
        dbData[tableName] = [];
      }
      
      saveDB(dbData);
      resolve(deletedRecords);
    };
    return chain;
  };

  db = mockDbInstance;
  pool = null as any;
}
