import type { APIRoute } from 'astro';
import { buildConsoleIndex } from '../lib/console-index';

// The console's index of the whole site. Fetched only when someone uses the console.
export const GET: APIRoute = async () =>
  new Response(JSON.stringify(await buildConsoleIndex()), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
