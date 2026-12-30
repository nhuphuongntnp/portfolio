import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

function localEditorApiPlugin() {
  return {
    name: 'local-editor-api',
    configureServer(server) {
      if (process.env.ENABLE_LOCAL_EDITOR !== 'true') return;

      server.middlewares.use(async (req, res, next) => {
        const reqPath = (req.url || '').split('?')[0];
        if (req.method !== 'POST' || !reqPath.endsWith('/api/local-save')) {
          return next();
        }

        const sendJson = (status, data) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(data));
        };

        const hostHeader = req.headers.host || '';
        const origin = req.headers.origin;
        const isLocalHost = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(hostHeader);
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
          return sendJson(403, { error: 'Forbidden: local host only' });
        }

        try {
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const rawBody = Buffer.concat(chunks).toString('utf-8');
          const body = JSON.parse(rawBody);
          const { profile, projects, push } = body ?? {};

          if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
            return sendJson(400, { error: 'profile phải là JSON object hợp lệ' });
          }
          if (!Array.isArray(projects)) {
            return sendJson(400, { error: 'projects phải là JSON array hợp lệ' });
          }
          for (let i = 0; i < projects.length; i++) {
            const p = projects[i];
            if (!p || typeof p !== 'object' || Array.isArray(p)) {
              return sendJson(400, { error: `projects[${i}] phải là object hợp lệ` });
            }
            if (typeof p.id !== 'string' || !p.id.trim()) {
              return sendJson(400, { error: `projects[${i}].id phải là chuỗi không rỗng` });
            }
            if (typeof p.title !== 'string' || !p.title.trim()) {
              return sendJson(400, { error: `projects[${i}].title phải là chuỗi không rỗng` });
            }
            if (!Array.isArray(p.tags) || !p.tags.every((t) => typeof t === 'string')) {
              return sendJson(400, { error: `projects[${i}].tags phải là mảng chuỗi` });
            }
            if (!Array.isArray(p.actions) || !p.actions.every((a) => typeof a === 'string')) {
              return sendJson(400, { error: `projects[${i}].actions phải là mảng chuỗi` });
            }
            if (
              !Array.isArray(p.metrics) ||
              !p.metrics.every(
                (m) =>
                  m &&
                  typeof m === 'object' &&
                  !Array.isArray(m) &&
                  typeof m.label === 'string' &&
                  typeof m.value === 'string'
              )
            ) {
              return sendJson(400, { error: `projects[${i}].metrics phải là mảng { label, value }` });
            }
          }

          const cwd = process.cwd();
          const profilePath = resolve(cwd, 'src/data/profile.json');
          const projectsPath = resolve(cwd, 'src/data/projects.json');

          const backupProfile = await readFile(profilePath, 'utf-8');
          const backupProjects = await readFile(projectsPath, 'utf-8');

          await writeFile(profilePath, JSON.stringify(profile, null, 2) + '\n', 'utf-8');
          await writeFile(projectsPath, JSON.stringify(projects, null, 2) + '\n', 'utf-8');

          if (!push) {
            return sendJson(200, { ok: true, pushed: false });
          }

          try {
            const env = {
              ...process.env,
              PATH: `C:\\Program Files\\Git\\cmd;${process.env.PATH ?? ''}`,
            };
            const { stdout: statusOut } = await execAsync('git status --porcelain', { cwd, env });
            const changedFiles = statusOut
              .split(/\r?\n/)
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line) => line.slice(3).trim());

            if (changedFiles.length === 0) {
              return sendJson(200, {
                ok: true,
                pushed: false,
                message: 'Không có thay đổi mới để commit/push',
              });
            }

            const allowedFiles = new Set(['src/data/profile.json', 'src/data/projects.json']);
            const unexpectedFiles = changedFiles.filter((f) => !allowedFiles.has(f));
            if (unexpectedFiles.length > 0) {
              await writeFile(profilePath, backupProfile, 'utf-8');
              await writeFile(projectsPath, backupProjects, 'utf-8');
              return sendJson(409, {
                error: `Phát hiện thay đổi ngoài phạm vi cho phép (đã hủy push): ${unexpectedFiles.join(', ')}`,
              });
            }

            await execAsync('git add src/data/profile.json src/data/projects.json', { cwd, env });
            await execAsync('git commit -m "content: update portfolio data"', { cwd, env });
            await execAsync('git push origin main', { cwd, env });
            const { stdout: hashOut } = await execAsync('git rev-parse --short HEAD', { cwd, env });

            return sendJson(200, { ok: true, pushed: true, commitHash: hashOut.trim() });
          } catch (gitErr) {
            await writeFile(profilePath, backupProfile, 'utf-8');
            await writeFile(projectsPath, backupProjects, 'utf-8');
            const errMsg = gitErr instanceof Error ? gitErr.message : 'Lỗi Git khi push';
            return sendJson(500, { error: `Git push thất bại (đã khôi phục bản sao lưu): ${errMsg}` });
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Dữ liệu JSON không hợp lệ';
          return sendJson(400, { error: msg });
        }
      });
    },
  };
}

export default defineConfig({
  site: 'https://nhuphuongntnp.github.io',
  base: '/portfolio',
  output: 'static',
  integrations: [tailwind()],
  vite: {
    plugins: [localEditorApiPlugin()],
  },
});
