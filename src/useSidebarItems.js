import { useEffect, useState } from "react";

export default function useSidebarItems(role, token) {
  const [result, setResult] = useState(null);
  const host = window.location.hostname.split(".");
  const subdomain = new URLSearchParams(window.location.search).get("subdomain") ||
    (host.length >= 3 && !["www", "adminportal", "localhost"].includes(host[0]) ? host[0] : "");
  const query = new URLSearchParams({ subdomain, role }).toString();

  useEffect(() => {
    if (!role || (!token && !subdomain)) return;
    const controller = new AbortController();
    const base = (import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE_URL ||
      "http://127.0.0.1:8001").replace(/\/(api\/?)?$/, "");
    fetch(`${base}/api/accounts/sidebar-config/?${query}`, {
      signal: controller.signal,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then(response => {
        if (!response.ok) throw new Error("Sidebar configuration unavailable");
        return response.json();
      })
      .then(({ allowed_items }) => {
        if (!Array.isArray(allowed_items)) throw new Error("Invalid sidebar configuration");
        if (!controller.signal.aborted) setResult({ query, token, items: allowed_items });
      })
      .catch(error => {
        if (!controller.signal.aborted) console.error(error);
      });
    return () => controller.abort();
  }, [query, role, token, subdomain]);

  if (!token && !subdomain) return [];
  return result?.query === query && result.token === token ? result.items : null;
}
