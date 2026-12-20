import { MongoClient, Db, ObjectId } from 'mongodb';
import { config } from '../config/index.js';

let client: MongoClient | null = null;
let db: Db | null = null;
let isInMemoryFallback = false;

// In-Memory store fallback for immediate zero-dependency testing
const memoryStore = {
  users: new Map<string, any>(),
  papers: new Map<string, any>(),
  chunks: new Map<string, any>(),
  chatSessions: new Map<string, any>(),
  comparisons: new Map<string, any>()
};

export async function connectMongo(): Promise<Db> {
  if (db) return db;

  try {
    const mongoClient = new MongoClient(config.databaseUrl, {
      serverSelectionTimeoutMS: 2000
    });
    await mongoClient.connect();
    client = mongoClient;
    db = client.db(config.mongoDbName);
    console.log(`[Database] Connected to live MongoDB at ${config.databaseUrl}`);
    return db;
  } catch (err: any) {
    console.warn(`[Database] Live MongoDB not detected (${err.message}). Using high-performance in-memory Document & Vector Store.`);
    isInMemoryFallback = true;
    return createMemoryDbProxy();
  }
}

export function getDb(): Db {
  if (!db) {
    return createMemoryDbProxy();
  }
  return db;
}

export function isUsingMemoryFallback(): boolean {
  return isInMemoryFallback;
}

// In-Memory DB Proxy providing standard MongoDB Collection APIs
function createMemoryDbProxy(): any {
  return {
    collection: (name: string) => {
      const store: Map<string, any> = (memoryStore as any)[name] || new Map<string, any>();
      (memoryStore as any)[name] = store;

      return {
        insertOne: async (doc: any) => {
          const _id = doc._id || new ObjectId().toHexString();
          const record = { ...doc, _id };
          store.set(_id.toString(), record);
          return { insertedId: _id, acknowledged: true };
        },
        insertMany: async (docs: any[]) => {
          const insertedIds: any = {};
          docs.forEach((doc, idx) => {
            const _id = doc._id || new ObjectId().toHexString();
            const record = { ...doc, _id };
            store.set(_id.toString(), record);
            insertedIds[idx] = _id;
          });
          return { insertedIds, acknowledged: true };
        },
        findOne: async (query: any) => {
          for (const item of store.values()) {
            if (matchesQuery(item, query)) return item;
          }
          return null;
        },
        find: (query: any = {}) => {
          const matches = [];
          for (const item of store.values()) {
            if (matchesQuery(item, query)) matches.push(item);
          }
          return {
            toArray: async () => matches,
            sort: () => ({ toArray: async () => matches }),
            limit: (n: number) => ({ toArray: async () => matches.slice(0, n) })
          };
        },
        updateOne: async (query: any, update: any) => {
          for (const [key, item] of store.entries()) {
            if (matchesQuery(item, query)) {
              if (update.$set) {
                Object.assign(item, update.$set);
              }
              if (update.$push) {
                for (const field in update.$push) {
                  item[field] = item[field] || [];
                  item[field].push(update.$push[field]);
                }
              }
              store.set(key, item);
              return { matchedCount: 1, modifiedCount: 1, acknowledged: true };
            }
          }
          return { matchedCount: 0, modifiedCount: 0, acknowledged: true };
        },
        deleteOne: async (query: any) => {
          for (const [key, item] of store.entries()) {
            if (matchesQuery(item, query)) {
              store.delete(key);
              return { deletedCount: 1, acknowledged: true };
            }
          }
          return { deletedCount: 0, acknowledged: true };
        },
        aggregate: (pipeline: any[]) => {
          return {
            toArray: async () => {
              // Vector search stage handling in memory
              const vectorStage = pipeline.find(s => s.$vectorSearch);
              let results = Array.from(store.values());

              if (vectorStage) {
                const { queryVector, limit = 10, filter } = vectorStage.$vectorSearch;
                if (filter && filter.paperId) {
                  const targetPaperId = filter.paperId.$eq || filter.paperId;
                  results = results.filter(r => r.paperId?.toString() === targetPaperId?.toString());
                }

                // Compute cosine dot product for in-memory chunks
                results = results.map(r => {
                  const emb = r.embedding || [];
                  let sim = 0;
                  if (emb.length === queryVector.length) {
                    sim = emb.reduce((sum: number, val: number, i: number) => sum + val * queryVector[i], 0);
                  }
                  return { ...r, score: sim };
                });

                results.sort((a, b) => (b.score || 0) - (a.score || 0));
                results = results.slice(0, limit);
              }
              return results;
            }
          };
        }
      };
    }
  };
}

function matchesQuery(item: any, query: any): boolean {
  for (const k in query) {
    const qField = query[k];
    if (qField && typeof qField === 'object' && !Array.isArray(qField)) {
      if (Array.isArray(qField.$in)) {
        const itemVal = item[k]?.toString();
        const inVals = qField.$in.map((x: any) => x?.toString());
        if (!inVals.includes(itemVal)) return false;
        continue;
      }
      if (qField.$eq !== undefined) {
        if (item[k]?.toString() !== qField.$eq?.toString()) return false;
        continue;
      }
    }
    if (k === '_id' || k === 'paperId' || k === 'ownerId') {
      if (qField?.toString() !== item[k]?.toString()) return false;
    } else if (item[k] !== qField) {
      return false;
    }
  }
  return true;
}
