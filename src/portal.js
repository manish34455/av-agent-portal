export const api = (import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "http://127.0.0.1:8001" : "")).replace(/\/(api\/?)?$/, "") + "/api";

export function identity(portal) {
  const hostname = location.hostname.toLowerCase();
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
  const preview = local && new URLSearchParams(location.search).get("subdomain");
  if (preview) return { subdomain: preview.trim(), portal };
  const root = import.meta.env.VITE_PLATFORM_DOMAIN || "avmanagement.in";
  // The AV agent site uses both agent.<root> and the older agentportal.<root>.
  if (portal === "agent" && hostname === "agent." + root) return {};
  if (local || hostname === root || ["www","adminportal","agentportal"].some(s => hostname === s + "." + root))
    return {};
  if (hostname.endsWith("." + root)) {
    const slug = hostname.slice(0, -(root.length + 1));
    return { subdomain: portal === "agent" ? slug.replace(/-agent$/, "") : slug, portal };
  }
  return { hostname, portal };
}

export async function call(path, token, body) {
  const response = await fetch(api + path, {
    method: body ? "POST" : "GET",
    headers: { ...(token && {Authorization: "Bearer " + token}), ...(body && {"Content-Type":"application/json"}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const detail = data?.detail || data?.error || data?.message || Object.values(data || {})[0];
    throw Object.assign(new Error(String(detail || "Unable to load this page. Please retry.")),
      { status: response.status, otp: Boolean(data?.otp_required) });
  }
  return data;
}

