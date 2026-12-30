import type { APIRoute } from 'astro';
// @ts-expect-error Node built-in module without @types/node
import { writeFile } from 'node:fs/promises';
// @ts-expect-error Node built-in module without @types/node
import { resolve } from 'node:path';

export function getStaticPaths() {
  return [];
}

export const POST: APIRoute = async ({ request }) => {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined>; cwd?: () => string } }).process;
  if (!import.meta.env.DEV || proc?.env?.ENABLE_LOCAL_EDITOR !== 'true') {
    return new Response(JSON.stringify({ error: 'Not available' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const { profile, projects } = body ?? {};

    if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
      return new Response(JSON.stringify({ error: 'profile phải là JSON object hợp lệ' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!Array.isArray(projects)) {
      return new Response(JSON.stringify({ error: 'projects phải là JSON array hợp lệ' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const cwd = proc?.cwd?.() ?? '.';
    const profilePath = resolve(cwd, 'src/data/profile.json');
    const projectsPath = resolve(cwd, 'src/data/projects.json');

    await writeFile(profilePath, JSON.stringify(profile, null, 2) + '\n', 'utf-8');
    await writeFile(projectsPath, JSON.stringify(projects, null, 2) + '\n', 'utf-8');

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Dữ liệu JSON không hợp lệ' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
