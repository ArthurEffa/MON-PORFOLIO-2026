// The functions of documentation/lovable/. Only the server key can call them.
export async function call(name: string, values: Record<string, unknown>): Promise<unknown> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !key) throw new Error("The database is not available.");
  const response = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: key, ...(!key.startsWith("sb_") && { Authorization: `Bearer ${key}` }) },
    body: JSON.stringify(values),
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) throw new Error(`${name} answered ${response.status}.`);
  const text = await response.text();
  return text ? JSON.parse(text) : undefined;
}
