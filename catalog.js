(function () {
  const config = window.PC_HELPER_CATALOG_CONFIG || {};
  const configured = config.supabaseUrl && config.anonKey &&
    !config.supabaseUrl.includes("YOUR_PROJECT_ID") &&
    !config.anonKey.includes("YOUR_SUPABASE");

  async function getRecommendation({ task, budget, device }) {
    if (!configured) throw new Error("Сначала укажи адрес проекта и публичный ключ в catalog-config.js.");
    const base = config.supabaseUrl.replace(/\/$/, "");
    const params = new URLSearchParams({
      select: "task_code,device_type,budget_code,title,estimated_min,estimated_max,specs,explanation,updated_on,price_note",
      task_code: `eq.${task}`,
      device_type: `eq.${device}`,
      budget_code: `eq.${budget}`,
      limit: "1"
    });
    const response = await fetch(`${base}/rest/v1/build_recommendations?${params}`, {
      headers: {
        apikey: config.anonKey
      }
    });
    if (!response.ok) {
      const message = await response.text();
      throw new Error(`Supabase ответил ${response.status}: ${message}`);
    }
    const rows = await response.json();
    if (!rows.length) throw new Error("Для выбранных ответов пока нет рекомендации в базе.");
    return rows[0];
  }

  function formatRubles(value) {
    return new Intl.NumberFormat("ru-RU").format(value) + " ₽";
  }

  window.PCHelperCatalog = { getRecommendation, formatRubles, isConfigured: () => configured };
})();
