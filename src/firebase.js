// Firebase REST API helpers (no SDK needed)
const FB_PROJECT = "ielts-exam-e702d";
const FB_API_KEY = "AIzaSyDVVODoIu9RgnEoMAtxsz7PB1FHRrTVyiw";
const FB_BASE = `https://firestore.googleapis.com/v1/projects/${FB_PROJECT}/databases/(default)/documents`;

function toField(v) {
  if (typeof v === "string")  return { stringValue: v };
  if (typeof v === "number")  return { integerValue: String(Math.round(v)) };
  if (typeof v === "boolean") return { booleanValue: v };
  if (Array.isArray(v))       return { arrayValue: { values: v.map(i => toField(typeof i === "string" ? i : String(i))) } };
  if (typeof v === "object" && v !== null) return { stringValue: JSON.stringify(v) };
  return { stringValue: String(v) };
}

export async function fbAdd(col, data) {
  const fields = {};
  for (const [k, v] of Object.entries(data)) {
    if (v === null || v === undefined) continue;
    fields[k] = toField(v);
  }
  fields.timestamp = { timestampValue: new Date().toISOString() };

  const res = await fetch(`${FB_BASE}/${col}?key=${FB_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fbGet(col) {
  const res = await fetch(
    `${FB_BASE}/${col}?key=${FB_API_KEY}&pageSize=200&orderBy=timestamp%20desc`
  );
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  if (!data.documents) return [];

  return data.documents.map(doc => {
    const out = { id: doc.name.split("/").pop() };
    for (const [k, v] of Object.entries(doc.fields || {})) {
      if      (v.stringValue  !== undefined) { try { out[k] = JSON.parse(v.stringValue); } catch { out[k] = v.stringValue; } }
      else if (v.integerValue !== undefined) out[k] = parseInt(v.integerValue);
      else if (v.booleanValue !== undefined) out[k] = v.booleanValue;
      else if (v.timestampValue !== undefined) out[k] = new Date(v.timestampValue);
      else if (v.arrayValue !== undefined)   out[k] = (v.arrayValue.values || []).map(x => x.stringValue || x.integerValue || "");
    }
    return out;
  });
}
