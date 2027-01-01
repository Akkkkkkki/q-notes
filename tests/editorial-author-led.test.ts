import { mkdirSync, mkdtempSync, readFileSync, rmSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

// Run real bilingual text through CI's mechanical gate. This is deliberately NOT
// an editorial-quality test: the unsupported pair demonstrates why critic KEEP
// and author approval remain separate from a successful build/content gate.
function mechanicalGate(stem: string) {
  const dir = mkdtempSync(join(tmpdir(), 'author-led-'));
  try {
    const paths = ['en', 'zh'].map((lang) => {
      const target = join(dir, `${stem}.${lang}.md`);
      copyFileSync(new URL(`./editorial/author-led/${stem}.${lang}.md`, import.meta.url), target);
      return target;
    });
    return spawnSync(process.execPath, ['scripts/content-gate.mjs', ...paths], { encoding: 'utf8' });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('author-led writing: mechanical versus editorial evidence', () => {
  it('accepts a complete short bilingual observation with no prediction or theory', () => {
    const en = readFileSync(new URL('./editorial/author-led/short-observation.en.md', import.meta.url), 'utf8');
    const body = en.split('---')[2];
    expect(body.trim().split(/\s+/).length).toBeLessThan(250);
    const run = mechanicalGate('short-observation');
    expect(run.error).toBeUndefined();
    expect(run.status, run.stdout + run.stderr).toBe(0);
  });

  it('does not mistake structural acceptance of unsupported claims for editorial review', () => {
    const run = mechanicalGate('unsupported-inference');
    expect(run.error).toBeUndefined();
    // Semantic verdict for this exact fixture is CUT/blocked in author-led-v1.md.
    // Passing this structural gate cannot establish source support or Q ownership.
    expect(run.status, run.stdout + run.stderr).toBe(0);
  });
});

describe('publishing a Chinese original and translating it later', () => {
  it('checks the actual collection as each edition arrives or is removed', { timeout: 30000 }, () => {
    const cwd = mkdtempSync(join(tmpdir(), 'chinese-first-'));
    const posts = join(cwd, 'src/content/posts');
    const script = fileURLToPath(new URL('../scripts/content-gate.mjs', import.meta.url));
    const gate = () => spawnSync(process.execPath, [script], { cwd, encoding: 'utf8' });
    const file = (lang: string) => `short-observation.${lang}.md`;
    const add = (lang: string) => copyFileSync(
      new URL(`./editorial/author-led/${file(lang)}`, import.meta.url), join(posts, file(lang)),
    );
    try {
      mkdirSync(posts, { recursive: true });
      add('zh');
      expect(gate().status).toBe(0);
      add('en');
      expect(gate().status).toBe(0);
      rmSync(join(posts, file('zh')));
      const orphan = gate();
      expect(orphan.status).toBe(1);
      expect(orphan.stdout).toContain('missing Chinese original');
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  });
});
