import type { APIRoute } from 'astro';
// @ts-expect-error Node built-in module without @types/node
import { readFile, writeFile } from 'node:fs/promises';
// @ts-expect-error Node built-in module without @types/node
import { resolve } from 'node:path';
// @ts-expect-error Node built-in module without @types/node
import { exec } from 'node:child_process';
// @ts-expect-error Node built-in module without @types/node
import { promisify } from 'node:util';

const execAsync = promisify(exec);

export function getStaticPaths() {
  return [];
}

export const POST: APIRoute = async ({ request }) => {
  const proc = (
    globalThis as {
      process?: { env?: Record<string, string | undefined>; cwd?: () => string };
    }
  ).process;

  if (!import.meta.env.DEV || proc?.env?.ENABLE_LOCAL_EDITOR !== 'true') {
    return new Response(JSON.stringify({ error: 'Not available' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const urlHost = new URL(request.url).hostname;
  const hostHeader = request.headers.get('host');
  const origin = request.headers.get('origin');
  const isLocalHost =
    (urlHost === 'localhost' || urlHost === '127.0.0.1' || urlHost === '::1') &&
    (!hostHeader || /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(hostHeader));
  let isLocalOrigin = true;
  if (origin) {
    try {
      const originHost = new URL(origin).hostname;
      isLocalOrigin =
        originHost === 'localhost' || originHost === '127.0.0.1' || originHost === '::1';
    } catch {
      isLocalOrigin = false;
    }
  }
  if (!isLocalHost || !isLocalOrigin) {
    return new Response(JSON.stringify({ error: 'Forbidden: local host only' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const { profile, projects, push } = body ?? {};

    if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
      return new Response(
        JSON.stringify({ error: 'profile phải là JSON object hợp lệ' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!Array.isArray(projects)) {
      return new Response(
        JSON.stringify({ error: 'projects phải là JSON array hợp lệ' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    for (let i = 0; i < projects.length; i++) {
      const p = projects[i];
      if (!p || typeof p !== 'object' || Array.isArray(p)) {
        return new Response(
          JSON.stringify({ error: `projects[${i}] phải là object hợp lệ` }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (typeof p.id !== 'string' || !p.id.trim()) {
        return new Response(
          JSON.stringify({ error: `projects[${i}].id phải là chuỗi không rỗng` }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (typeof p.title !== 'string' || !p.title.trim()) {
        return new Response(
          JSON.stringify({ error: `projects[${i}].title phải là chuỗi không rỗng` }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (!Array.isArray(p.tags) || !p.tags.every((t: unknown) => typeof t === 'string')) {
        return new Response(
          JSON.stringify({ error: `projects[${i}].tags phải là mảng chuỗi` }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (!Array.isArray(p.actions) || !p.actions.every((a: unknown) => typeof a === 'string')) {
        return new Response(
          JSON.stringify({ error: `projects[${i}].actions phải là mảng chuỗi` }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (
        !Array.isArray(p.metrics) ||
        !p.metrics.every(
          (m: unknown) =>
            m &&
            typeof m === 'object' &&
            !Array.isArray(m) &&
            typeof (m as { label?: unknown }).label === 'string' &&
            typeof (m as { value?: unknown }).value === 'string'
        )
      ) {
        return new Response(
          JSON.stringify({
            error: `projects[${i}].metrics phải là mảng { label, value }`,
          }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    const cwd = proc?.cwd?.() ?? '.';
    const profilePath = resolve(cwd, 'src/data/profile.json');
    const projectsPath = resolve(cwd, 'src/data/projects.json');

    const backupProfile = await readFile(profilePath, 'utf-8');
    const backupProjects = await readFile(projectsPath, 'utf-8');

    await writeFile(profilePath, JSON.stringify(profile, null, 2) + '\n', 'utf-8');
    await writeFile(projectsPath, JSON.stringify(projects, null, 2) + '\n', 'utf-8');

    if (!push) {
      return new Response(JSON.stringify({ ok: true, pushed: false }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    try {
      const env = {
        ...proc?.env,
        PATH: `C:\\Program Files\\Git\\cmd;${proc?.env?.PATH ?? ''}`,
      };

      const { stdout: statusOut } = await execAsync('git status --porcelain', {
        cwd,
        env,
      });
      const changedFiles = (statusOut as string)
        .split(/\r?\n/)
        .map((line: string) => line.trim())
        .filter(Boolean)
        .map((line: string) => line.slice(3).trim());

      if (changedFiles.length === 0) {
        return new Response(
          JSON.stringify({
            ok: true,
            pushed: false,
            message: 'Không có thay đổi mới để commit/push',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const allowedFiles = new Set([
        'src/data/profile.json',
        'src/data/projects.json',
      ]);
      const unexpectedFiles = changedFiles.filter((f: string) => !allowedFiles.has(f));
      if (unexpectedFiles.length > 0) {
        await writeFile(profilePath, backupProfile, 'utf-8');
        await writeFile(projectsPath, backupProjects, 'utf-8');
        return new Response(
          JSON.stringify({
            error: `Phát hiện thay đổi ngoài phạm vi cho phép (đã hủy push): ${unexpectedFiles.join(', ')}`,
          }),
          { status: 409, headers: { 'Content-Type': 'application/json' } }
        );
      }

      await execAsync(
        'git add src/data/profile.json src/data/projects.json',
        { cwd, env }
      );

      await execAsync('git commit -m "content: update portfolio data"', {
        cwd,
        env,
      });

      await execAsync('git push origin main', { cwd, env });
      const { stdout: hashOut } = await execAsync('git rev-parse --short HEAD', {
        cwd,
        env,
      });

      return new Response(
        JSON.stringify({
          ok: true,
          pushed: true,
          commitHash: hashOut.trim(),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    } catch (gitErr: unknown) {
      await writeFile(profilePath, backupProfile, 'utf-8');
      await writeFile(projectsPath, backupProjects, 'utf-8');
      const errMsg =
        gitErr instanceof Error ? gitErr.message : 'Lỗi Git khi push';
      return new Response(
        JSON.stringify({
          error: `Git push thất bại (đã khôi phục bản sao lưu): ${errMsg}`,
        }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Dữ liệu JSON không hợp lệ';
    console.error('[local-save] 400 error:', msg);
    return new Response(
      JSON.stringify({ error: msg }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
