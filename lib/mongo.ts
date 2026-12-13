import { MongoClient, type Db } from "mongodb"

const mongoUri = process.env.MONGO_DB_URI?.trim()

if (!mongoUri) {
  throw new Error(
    "MONGO_DB_URI is not set. Add it to .env locally and to the Vercel project before deploying."
  )
}

/**
 * Keep one MongoDB client per process. Next.js dev reloads modules on every
 * edit and warm serverless instances reuse their process, so creating a client
 * per import leaks connection pools and causes connection storms on Atlas.
 */
const globalForMongo = globalThis as typeof globalThis & {
  hireloopMongoClient?: MongoClient
}

const client =
  globalForMongo.hireloopMongoClient ??
  new MongoClient(mongoUri, {
    // Each serverless instance gets a small pool. Atlas free tiers cap total
    // connections, and Vercel can run many instances concurrently.
    maxPoolSize: 5,
    maxIdleTimeMS: 60_000,
  })

globalForMongo.hireloopMongoClient = client

export const mongoClient = client

export const db: Db = client.db("hireloopdb")

let connectionPromise: Promise<void> | undefined

/**
 * Make sure the driver has a live topology before touching the database.
 *
 * The MongoDB driver closes its topology when the first connection attempt
 * fails and does not reopen it automatically: every later operation on the
 * same warm serverless instance throws `MongoTopologyClosedError`. Calling
 * `connect()` again rebuilds the topology, so a transient Atlas/network hiccup
 * only fails the request that hit it instead of poisoning the instance.
 */
export function ensureMongoConnection(): Promise<void> {
  const topology = (
    client as MongoClient & { topology?: { isConnected(): boolean } }
  ).topology

  if (topology?.isConnected()) {
    return Promise.resolve()
  }

  if (!connectionPromise) {
    connectionPromise = client
      .connect()
      .then(() => undefined)
      .finally(() => {
        connectionPromise = undefined
      })
  }

  return connectionPromise
}
