import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import type { RenovationEstimate } from '@/types/estimate';
import { formatPKR, formatDate } from '@/utils/format';

function esc(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildEstimateHtml(
  estimate: RenovationEstimate,
  opts?: { countryLabel?: string; tier?: string },
) {
  const q = estimate.quantitySummary;
  const scopes = estimate.scopeLabels ?? {
    structure: 'Structure',
    interior: 'Interior',
    exterior: 'Exterior',
    labour: 'Labour',
  };
  const labels = estimate.quantityLabels ?? {
    brick: 'Bricks',
    cement: 'Cement',
    sand: 'Sand',
    aggregate: 'Aggregate',
    steel: 'Steel',
  };
  const market = opts?.countryLabel ?? estimate.countryLabel ?? 'Country';
  const variancePct = estimate.variancePercent ?? 5;
  const low = estimate.grandTotalLow ?? estimate.grandTotal * 0.95;
  const high = estimate.grandTotalHigh ?? estimate.grandTotal * 1.05;
  const rows = estimate.materials
    .map(
      (m) =>
        `<tr><td>${esc(m.group)}</td><td>${esc(m.name)}</td><td>${m.quantity} ${esc(m.unit)}</td><td>${m.unitPrice}</td><td>${m.total}</td></tr>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: -apple-system, Helvetica, Arial, sans-serif; color: #111; padding: 32px; }
    h1 { font-size: 22px; margin: 0 0 4px; }
    .brand { color: #2F5D50; font-weight: 700; letter-spacing: 0.5px; }
    .muted { color: #6B6B6F; font-size: 12px; }
    .total { font-size: 28px; color: #2F5D50; font-weight: 700; margin: 16px 0; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 12px; }
    th, td { border-bottom: 1px solid #eee; padding: 8px 4px; text-align: left; }
    th { color: #6B6B6F; font-weight: 600; }
    .box { background: #F0EFEC; padding: 12px; border-radius: 8px; margin-top: 16px; }
  </style>
</head>
<body>
  <div class="brand">AIHomeDecoration</div>
  <h1>${esc(estimate.title)}</h1>
  <p class="muted">Sample estimate · ${esc(market)} · ${formatDate(estimate.updatedAt)}${opts?.tier ? ` · ${esc(opts.tier)}` : ''}</p>
  <div class="total">${formatPKR(estimate.grandTotal)}</div>
  <p class="muted">Likely range ±${variancePct}%: ${formatPKR(low)} – ${formatPKR(high)}</p>
  <p class="muted">${esc(scopes.structure)} ${formatPKR(estimate.structureSubtotal)} · ${esc(scopes.interior)} ${formatPKR(estimate.interiorSubtotal)} · ${esc(scopes.exterior)} ${formatPKR(estimate.exteriorSubtotal)} · ${esc(scopes.labour)} ${formatPKR(estimate.laborSubtotal)}</p>
  <div class="box muted">
    Walls ${q.wallAreaGrossSqm.toFixed(1)} m² · ${esc(labels.brick)} ~${q.brickCount.toLocaleString()} · ${esc(labels.cement)} ~${q.cementBags} · ${esc(labels.aggregate)} ~${(q.bajriCft ?? 0).toLocaleString()} · ${esc(labels.steel)} ~${(q.steelKg ?? 0).toLocaleString()} · Floor ${q.floorAreaSqm.toFixed(1)} m²
  </div>
  <table>
    <thead><tr><th>Group</th><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="box muted" style="margin-top:24px">
    <strong>Assumptions</strong><br/>
    Wastage ${estimate.wastagePercent}% · Sample unit rates only — not a contractor quote.<br/>
    ${esc(estimate.notes || '')}
  </div>
</body>
</html>`;
}

export async function shareEstimatePdf(
  estimate: RenovationEstimate,
  opts?: { countryLabel?: string; tier?: string },
) {
  const html = buildEstimateHtml(estimate, opts);
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: estimate.title,
      UTI: 'com.adobe.pdf',
    });
  }
  const { analyticsService } = await import('@/services/analytics');
  analyticsService.track('pdf_shared', { estimateId: estimate.id });
  return uri;
}
