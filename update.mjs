// Renews data.json. radar.js was written for Google Apps Script, so the few things it expects from there are given here.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';

const here = import.meta.dirname, file = path.join(here, 'data.json'), body = path.join(mkdtempSync(path.join(os.tmpdir(), 'marsad-')), 'body');
const UrlFetchApp = { fetch(url, { headers = {} } = {}) {
  const args = ['-sS', '-L', '--compressed', '--max-time', '30', '--max-filesize', '20000000', '--proto', '=http,https', '--proto-redir', '=http,https', '-o', body, '-w', '%{http_code}'];
  for (const [k, v] of Object.entries(headers)) args.push('-H', `${k}: ${v}`);
  if (existsSync(body)) unlinkSync(body);
  let code;
  try { code = Number(execFileSync(process.platform === 'win32' ? 'curl.exe' : 'curl', [...args, '--url', url], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })); } catch (e) { throw new Error('fetch failed ' + String(e.stderr ?? '').slice(0, 80)); }
  return { getResponseCode: () => code, getContentText: () => (existsSync(body) ? readFileSync(body, 'utf8') : '') };
} };
const g = vm.createContext({ UrlFetchApp, console });
vm.runInContext(readFileSync(path.join(here, 'radar.js'), 'utf8'), g);
g.MARSAD.daily({ limit: 12 * 60 * 1000, load: () => readFileSync(file, 'utf8'), save: (json) => { writeFileSync(file, json); return ['GitHub']; } });