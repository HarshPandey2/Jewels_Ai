/**
 * KaratPlus API Service
 * Preserves existing backend communication logic.
 * DO NOT modify endpoints or request/response format.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const PROCESSING_STATUSES = new Set(['Processing']);
const AUTH_TOKEN_KEY = 'karatplus_admin_token';

let authToken = sessionStorage.getItem(AUTH_TOKEN_KEY) || '';

export function setAuthToken(token) {
  authToken = token || '';
  if (authToken) {
    sessionStorage.setItem(AUTH_TOKEN_KEY, authToken);
  } else {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
  }
}

export function getAuthToken() {
  return authToken;
}

export function clearAuthToken() {
  setAuthToken('');
}

function authHeaders(extra = {}) {
  return {
    ...extra,
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
  };
}

function buildQuery(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, value);
    }
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

function firstPresent(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== '');
}

function formatWeight(data) {
  const metalWeights = [
    ['14K Gold', data.gold_weight_14kt_gm],
    ['18K Gold', data.gold_weight_18kt_gm],
    ['22K Gold', data.gold_weight_22kt_gm],
    ['Silver', data.silver_weight_gm],
    ['Platinum', data.platinum_weight_gm],
  ].filter(([, value]) => value !== undefined && value !== null);

  if (metalWeights.length > 0) {
    return metalWeights.map(([label, value]) => `${value}g ${label}`).join(', ');
  }

  if (Array.isArray(data.metal_weights) && data.metal_weights.length > 0) {
    return data.metal_weights
      .map((item) => {
        const metal = firstPresent(item.metal, item.type, 'Metal');
        const weight = firstPresent(item.weight_gm, item.weight, item.grams);
        return weight ? `${weight}g ${metal}` : metal;
      })
      .join(', ');
  }

  return undefined;
}

function formatComposition(data) {
  const metals = [];
  if (data.gold_weight_14kt_gm !== undefined && data.gold_weight_14kt_gm !== null) metals.push('14K Gold');
  if (data.gold_weight_18kt_gm !== undefined && data.gold_weight_18kt_gm !== null) metals.push('18K Gold');
  if (data.gold_weight_22kt_gm !== undefined && data.gold_weight_22kt_gm !== null) metals.push('22K Gold');
  if (data.silver_weight_gm !== undefined && data.silver_weight_gm !== null) metals.push('Silver');
  if (data.platinum_weight_gm !== undefined && data.platinum_weight_gm !== null) metals.push('Platinum');
  if (metals.length > 0) return metals.join(', ');

  if (Array.isArray(data.metal_weights) && data.metal_weights.length > 0) {
    return data.metal_weights
      .map((item) => firstPresent(item.metal, item.type, item.name))
      .filter(Boolean)
      .join(', ');
  }

  return undefined;
}

function inferType(data) {
  if (data.ring_size) return 'Ring';
  if (data.length_mm && data.width_mm && data.height_mm) return 'Jewellery CAD Spec';
  if (data.dimensions_mm) return 'Jewellery Spec';
  return 'Jewellery Item';
}

function adaptJewelryRecord(record) {
  const data = record.extracted_data || {};
  const stones = [];

  if (data.diamond_count || data.diamond_weight_ct || data.diamond_shape) {
    stones.push(
      [
        data.diamond_count ? `${data.diamond_count} diamonds` : 'Diamonds',
        data.diamond_weight_ct ? `${data.diamond_weight_ct}ct` : '',
        data.diamond_shape || '',
      ].filter(Boolean).join(' / ')
    );
  }

  if (data.stone_count || data.stone_weight_ct || data.stone_type) {
    stones.push(
      [
        data.stone_count ? `${data.stone_count} stones` : 'Stones',
        data.stone_weight_ct ? `${data.stone_weight_ct}ct` : '',
        data.stone_type || '',
      ].filter(Boolean).join(' / ')
    );
  }

  return {
    type: inferType(data),
    purity: firstPresent(
      data.gold_weight_22kt_gm !== undefined && data.gold_weight_22kt_gm !== null ? '22K Gold' : undefined,
      data.gold_weight_18kt_gm !== undefined && data.gold_weight_18kt_gm !== null ? '18K Gold' : undefined,
      data.gold_weight_14kt_gm !== undefined && data.gold_weight_14kt_gm !== null ? '14K Gold' : undefined,
      formatComposition(data)
    ),
    weight: formatWeight(data),
    estimated_value: firstPresent(data.dimensions_mm, stones.join(', '), 'Manual review recommended'),
    confidence: Math.round((record.confidence_score || 0) * 100),
    metal_composition: formatComposition(data),
    craftsmanship: record.source,
    hallmark_detected: !record.review_required,
    analysis_id: record.id,
    status: record.status,
    raw_record: record,
  };
}

async function parseResponse(response) {
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.detail || payload.message || `Server error: ${response.status}`);
  }
  return payload;
}

export async function loginAdmin({ adminId, password }) {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ admin_id: adminId, password }),
  });
  const payload = await parseResponse(response);
  setAuthToken(payload.token);
  return payload;
}

export async function verifyAdminSession() {
  if (!authToken) return false;
  const response = await fetch(`${API_BASE_URL}/api/auth/verify`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    clearAuthToken();
    return false;
  }
  return true;
}

async function getJewelryRecord(id) {
  const response = await fetch(`${API_BASE_URL}/api/jewelry/${id}`, {
    headers: authHeaders(),
  });
  return parseResponse(response);
}

export async function fetchJewelryHistory({ dateFrom, dateTo, limit = 500 } = {}) {
  const response = await fetch(`${API_BASE_URL}/api/jewelry${buildQuery({
    date_from: dateFrom,
    date_to: dateTo,
    limit,
  })}`, {
    headers: authHeaders(),
  });
  return parseResponse(response);
}

export async function downloadJewelryExport({ dateFrom, dateTo } = {}) {
  const response = await fetch(`${API_BASE_URL}/api/jewelry/export${buildQuery({
    date_from: dateFrom,
    date_to: dateTo,
  })}`, {
    headers: authHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || error.message || `Export failed: ${response.status}`);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const from = dateFrom || 'all';
  const to = dateTo || 'latest';
  a.href = url;
  a.download = `karatplus-export-${from}-to-${to}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

async function waitForProcessing(record) {
  if (!record?.id || !PROCESSING_STATUSES.has(record.status)) {
    return record;
  }

  const deadline = Date.now() + 60000;
  let latest = record;

  while (Date.now() < deadline && PROCESSING_STATUSES.has(latest.status)) {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    latest = await getJewelryRecord(record.id);
  }

  if (PROCESSING_STATUSES.has(latest.status)) {
    throw new Error('Analysis is still processing. Please try again in a moment.');
  }

  return latest;
}

/**
 * Analyzes a jewellery image via backend API.
 * @param {File} imageFile - The uploaded image file
 * @returns {Promise<JewelleryAnalysis>} Structured jewellery data
 */
export async function analyzeJewellery(imageFile) {
  const formData = new FormData();
  formData.append('file', imageFile);

  const response = await fetch(`${API_BASE_URL}/api/jewelry/upload`, {
    method: 'POST',
    headers: authHeaders(),
    body: formData,
  });

  const uploaded = await parseResponse(response);
  const completed = await waitForProcessing(uploaded);
  return adaptJewelryRecord(completed);
}

/**
 * Mock API for development/demo purposes.
 * Remove or gate behind env flag in production.
 */
export async function mockAnalyzeJewellery(imageFile) {
  await new Promise(resolve => setTimeout(resolve, 3500));

  return {
    type: 'Gold Necklace',
    purity: '22K (91.6%)',
    weight: '18.4g',
    estimated_value: '₹92,000 – ₹96,000',
    confidence: 94.7,
    metal_composition: 'Yellow Gold',
    craftsmanship: 'Handcrafted',
    hallmark_detected: true,
    analysis_id: `KP-${Date.now()}`,
  };
}
