import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

const project = resolve(import.meta.dirname, '..')

type Diagnostic = { filename: string; code: string; message: string; help?: string }

type Forbidden = { path: string; source: string; rule: string; says: string }

type Allowed = { path: string; source: string }

const effects = 'src/hooks/'
const storage = 'src/storage/'
const noReact = 'does not import React'
const noFolders = 'imports nothing from the other folders'

const imports = 'eslint(no-restricted-imports)'
const globals = 'eslint(no-restricted-globals)'
const properties = 'eslint(no-restricted-properties)'
const jsx = 'react(react-in-jsx-scope)'
const typeImports = 'typescript(consistent-type-imports)'

const effectSources = {
  'use-effect': "import { useEffect } from 'react'\nexport const hook = useEffect\n",
  'use-layout-effect':
    "import { useLayoutEffect } from 'react'\nexport const hook = useLayoutEffect\n",
  'use-insertion-effect':
    "import { useInsertionEffect } from 'react'\nexport const hook = useInsertionEffect\n",
  namespace: "import * as React from 'react'\nexport const hook = React.useEffect\n",
  default: "import R from 'react'\nexport const hook = R.useEffect\n",
  're-export': "export { useEffect } from 'react'\n"
}

const dynamicEffectSources = {
  'dynamic-destructured':
    "export async function load() {\n  const { useEffect } = await import('react')\n  return useEffect\n}\n",
  'dynamic-member': "export const load = async () => (await import('react')).useLayoutEffect\n",
  'dynamic-then':
    "export const load = () => import('react').then(({ useInsertionEffect }) => useInsertionEffect)\n"
}

const storageSources = [
  { name: 'global', source: 'export const value = localStorage\n', rule: globals },
  { name: 'window', source: 'export const value = window.localStorage\n', rule: properties },
  { name: 'computed', source: "export const value = window['localStorage']\n", rule: properties },
  {
    name: 'global-this',
    source: 'export const value = globalThis.localStorage\n',
    rule: properties
  },
  { name: 'self', source: 'export const value = self.localStorage\n', rule: properties },
  { name: 'destructured', source: 'export const { localStorage } = window\n', rule: properties }
]

const simulationImports = [
  { name: 'react', source: "export { useState } from 'react'\n", says: noReact },
  { name: 'react-dom', source: "export { createPortal } from 'react-dom'\n", says: noReact },
  {
    name: 'react-type',
    source: "import type { FC } from 'react'\nexport type A = FC\n",
    says: noReact
  },
  { name: 'react-dynamic', source: "export const load = () => import('react')\n", says: noReact },
  { name: 'hooks', source: "export * from '../../hooks/x'\n", says: noFolders },
  { name: 'storage', source: "export * from '../../storage/x'\n", says: noFolders },
  { name: 'ui', source: "export * from '../../ui/x'\n", says: noFolders },
  { name: 'main', source: "export * from '../../main'\n", says: noFolders },
  { name: 'absolute', source: "export * from '/src/hooks/x'\n", says: noFolders }
]

const forbidden: Forbidden[] = [
  ...Object.entries(effectSources).map(([name, source]) => ({
    path: `src/app/${name}.ts`,
    source,
    rule: imports,
    says: effects
  })),
  {
    path: 'src/storage/effect.ts',
    source: effectSources['use-effect'],
    rule: imports,
    says: effects
  },
  ...Object.entries(dynamicEffectSources).map(([name, source]) => ({
    path: `src/app/${name}.ts`,
    source,
    rule: properties,
    says: effects
  })),
  {
    path: 'src/storage/dynamic-effect.ts',
    source: dynamicEffectSources['dynamic-member'],
    rule: properties,
    says: effects
  },
  ...storageSources.map(({ name, source, rule }) => ({
    path: `src/app/storage-${name}.ts`,
    source,
    rule,
    says: storage
  })),
  { path: 'src/hooks/storage.ts', source: storageSources[0]!.source, rule: globals, says: storage },
  ...simulationImports.map(({ name, source, says }) => ({
    path: `src/simulations/buffer/${name}.ts`,
    source,
    rule: imports,
    says
  })),
  {
    path: 'src/simulations/flat.ts',
    source: "export * from '../hooks/x'\n",
    rule: imports,
    says: noFolders
  },
  {
    path: 'src/simulations/flat-main.ts',
    source: "export * from '../main'\n",
    rule: imports,
    says: noFolders
  },
  {
    path: 'src/simulations/buffer/detour.ts',
    source: "export * from '../other-simulation/../../hooks/x'\n",
    rule: imports,
    says: noFolders
  },
  {
    path: 'src/simulations/buffer/type-annotation.ts',
    source: "export type A = import('react').FC\n",
    rule: typeImports,
    says: 'import()'
  },
  {
    path: 'src/simulations/buffer/jsx.tsx',
    source: 'export const view = <p />\n',
    rule: jsx,
    says: 'React'
  }
]

const allowed: Allowed[] = [
  ...Object.entries(effectSources).map(([name, source]) => ({
    path: `src/hooks/${name}.ts`,
    source
  })),
  ...Object.entries(dynamicEffectSources).map(([name, source]) => ({
    path: `src/hooks/${name}.ts`,
    source
  })),
  { path: 'src/app/use-state.ts', source: "export { useState } from 'react'\n" },
  ...storageSources.map(({ name, source }) => ({ path: `src/storage/${name}.ts`, source })),
  { path: 'src/simulations/buffer/sibling.ts', source: "export * from './x'\n" },
  { path: 'src/simulations/buffer/other.ts', source: "export * from '../other-simulation/x'\n" },
  // Names of other src/ folders are free inside src/simulations/.
  { path: 'src/simulations/buffer/own-hooks.ts', source: "export * from './hooks'\n" },
  { path: 'src/simulations/buffer/own-storage.ts', source: "export * from './storage'\n" },
  { path: 'src/simulations/buffer/own-app.ts', source: "export * from './app'\n" },
  { path: 'src/simulations/buffer/sibling-ui.ts', source: "export * from '../ui/x'\n" },
  { path: 'src/simulations/buffer/package.ts', source: "export * from 'some-lib/styles'\n" },
  { path: 'src/simulations/flat-child.ts', source: "export * from './hooks/x'\n" }
]

let sandbox: string
let diagnostics: Diagnostic[]

beforeAll(() => {
  sandbox = mkdtempSync(join(tmpdir(), 'lint-boundaries-'))
  copyFileSync(join(project, '.oxlintrc.json'), join(sandbox, '.oxlintrc.json'))

  for (const { path, source } of [...forbidden, ...allowed]) {
    mkdirSync(dirname(join(sandbox, path)), { recursive: true })
    writeFileSync(join(sandbox, path), source)
  }

  const oxlint = join(project, 'node_modules/.bin/oxlint')
  const run = spawnSync(oxlint, ['--format=json', 'src'], { cwd: sandbox, encoding: 'utf8' })

  diagnostics = JSON.parse(run.stdout).diagnostics
})

afterAll(() => rmSync(sandbox, { recursive: true, force: true }))

const reportedIn = (path: string) => diagnostics.filter(({ filename }) => filename === path)

describe('lint boundaries', () => {
  test.each(forbidden)('rejects $path', ({ path, rule, says }) => {
    const reported = reportedIn(path).map(
      ({ code, message, help }) => `${code}: ${message} ${help}`
    )
    const expected = new RegExp(`^${RegExp.escape(rule)}: .*${RegExp.escape(says)}`)

    expect(reported).toContainEqual(expect.stringMatching(expected))
  })

  test.each(allowed)('accepts $path', ({ path }) => {
    expect(reportedIn(path)).toEqual([])
  })
})
