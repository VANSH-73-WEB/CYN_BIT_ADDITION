import { MongoClient } from "mongodb";

let clientPromise;

export async function leadsCollection() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  if (!clientPromise) {
    clientPromise = new MongoClient(process.env.MONGODB_URI).connect().catch((e) => { clientPromise = null; throw e; });
  }
  return (await clientPromise).db(process.env.MONGODB_DB || "cynbit").collection("leads");
}
