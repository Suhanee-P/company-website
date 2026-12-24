import type { APIRoute } from 'astro';
import { imports, products } from '../../data/markets';
import { asCsv } from '../../lib/files';

export const GET: APIRoute = () => {
  const lines = imports.filter(d => d.year === '2025').map(d => {
    const prev = imports.find(p => p.year === '2024' && p.iso === d.iso && p.code === d.code);
    return [
      d.name, d.iso, d.iso === 'EUN' ? 'External EU imports only' : 'Includes intra-EU imports',
      d.code, products[d.code], Number(d.share.toFixed(4)),
      prev ? Number(prev.share.toFixed(4)) : '',
      prev ? Number((d.share - prev.share).toFixed(4)) : '',
      d.url, prev?.url ?? '', 'Aresyn calculations using UN Comtrade via World Bank WITS'
    ];
  });
  const csv = asCsv([[
    'Reporter', 'Reporter code', 'Coverage', 'HS', 'Product',
    'India share 2025 (%)', 'India share 2024 (%)', 'Change 2025 minus 2024 (percentage points)',
    'Source 2025', 'Source 2024', 'Attribution'
  ], ...lines]);
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
};
