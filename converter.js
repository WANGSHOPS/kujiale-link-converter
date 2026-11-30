(function initKujialeLink(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.KujialeLink = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function buildApi() {
  "use strict";

  const DESIGN_ID_PATTERN = /3FO[A-Z0-9]{9}/i;
  const SOURCE_URL_PREFIX = "https://www.kujiale.com/pcenter/design/";
  const SOURCE_URL_SUFFIX = "/list";

  function normalizeDesignId(value) {
    const match = String(value || "").match(DESIGN_ID_PATTERN);
    return match ? match[0].toUpperCase() : null;
  }

  function extractDesignId(input) {
    const raw = String(input || "").trim();
    if (!raw) {
      return null;
    }

    const directId = normalizeDesignId(raw);
    if (directId) {
      return directId;
    }

    try {
      const url = new URL(raw);
      const pathMatch = url.pathname.match(
        /\/(?:cloud\/)?design\/(3FO[A-Z0-9]{9})(?:\/|$)/i,
      );
      if (pathMatch) {
        return pathMatch[1].toUpperCase();
      }

      for (const key of ["designId", "designid", "planId", "planid"]) {
        const fromQuery = normalizeDesignId(url.searchParams.get(key));
        if (fromQuery) {
          return fromQuery;
        }
      }
    } catch (_error) {
      return null;
    }

    return null;
  }

  function toSourceUrl(designId) {
    const normalized = normalizeDesignId(designId);
    return normalized
      ? `${SOURCE_URL_PREFIX}${normalized}${SOURCE_URL_SUFFIX}`
      : null;
  }

  function convert(input) {
    const designId = extractDesignId(input);
    return {
      input: String(input || "").trim(),
      designId,
      sourceUrl: designId ? toSourceUrl(designId) : null,
      valid: Boolean(designId),
    };
  }

  function parseInputs(text) {
    return String(text || "")
      .split(/\r?\n|[\s,，]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return {
    convert,
    extractDesignId,
    parseInputs,
    toSourceUrl,
  };
});
