export async function GET() {
  try {
    return Response.json({ message: "Connected to database" });
  } catch (err) {
    return Response.json({ ok: false, error: err.message });
  }
}
