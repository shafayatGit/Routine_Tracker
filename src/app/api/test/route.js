import clientPromise from "../../../../lib/config/db";


export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("routineTracker");
    const collections = await db.listCollections().toArray();
    return Response.json({ message: "Connected to database", collections });
  } catch (err) {
    return Response.json({ ok: false, error: err.message });
  }
}
