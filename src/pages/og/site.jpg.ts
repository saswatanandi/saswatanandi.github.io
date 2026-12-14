import type { APIRoute } from 'astro';
import { site } from '../../lib/config';
import { renderSiteCard } from '../../lib/og-card';

export const GET: APIRoute = async () => {
  const jpg = await renderSiteCard({ name: site.name, role: site.role, seed: 'site' });
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
};
