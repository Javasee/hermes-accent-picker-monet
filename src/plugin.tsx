/**
 * Accent — pick the theme's accent color and watch the whole app retint live.
 *
 * The COLOR MATH is not here. `themes/retint.ts` owns re-seeding a palette from
 * one color, and it works on any theme with any accent; this plugin is only the
 * control surface for it. That split is deliberate: the retint is core behavior
 * that Appearance settings and ⌘K should be able to drive too, while the
 * statusbar picker is an authoring tool most users never need.
 *
 * Local fork of NousResearch Accent Picker 1.1.1. Independent commands and storage.
 */

import type { HermesPlugin, PaletteContribution } from '@hermes/plugin-sdk'
import { $accentOverride, normalizeHex, PALETTE_AREA, setAccentOverride, STATUSBAR_AREAS } from '@hermes/plugin-sdk'

import { AccentPickerTrigger } from './picker.tsx'

const STORAGE_KEY = 'accent'
const FILE_NAME = 'accent.txt'

const plugin: HermesPlugin = {
  id: 'accent-picker-monet',
  name: 'Accent Picker · 莫奈',
  description:
    '从图片提取莫奈色板、吸取屏幕颜色，或用 OKLCH 调色。只在本机处理，自动记忆主题色。',
  defaultEnabled: true,
  register(ctx) {
    // The pick is the plugin's own saved setting, applied as the live override.
    // Disabling the plugin clears the override (the saved pick stays), so no
    // colour is stranded without a control; re-enabling restores it.
    let disposed = false
    let persisted = false
    let fileTimer: ReturnType<typeof setTimeout> | undefined
    let pendingDiskValue: string | undefined

    const restore = (value: unknown) => {
      const hex = typeof value === 'string' ? normalizeHex(value) : null

      if (hex) {
        setAccentOverride(hex)
      }
    }

    const stored = ctx.storage.get<null | string | undefined>(STORAGE_KEY, undefined)
    restore(stored)
    // ctx.files is the disk copy, for shells whose localStorage did not survive.
    // Only fall back to it when the storage key is absent: a stored `null` means
    // the user explicitly reset the accent and takes priority over a stale file.
    if (stored === undefined) {
      void ctx.files.readText(ctx.files.dataFolder, FILE_NAME).then(result => {
        if (!disposed && !persisted && result.ok && !$accentOverride.get()) {
          restore(result.text.trim())
        }
      })
    }

    // A drag commits on every pointer move: write storage at once, the file
    // once the pointer settles. A reset writes the file immediately so a quick
    // disable or quit cannot leave a stale colour on disk.
    const persist = (value: null | string) => {
      if (disposed) {
        return
      }

      const hex = value === null ? null : normalizeHex(value)

      if (value !== null && !hex) {
        return
      }

      persisted = true
      setAccentOverride(hex)
      ctx.storage.set(STORAGE_KEY, hex)
      clearTimeout(fileTimer)
      fileTimer = undefined

      if (hex === null) {
        pendingDiskValue = undefined
        void ctx.files.writeText(ctx.files.dataFolder, FILE_NAME, '')
        return
      }

      pendingDiskValue = hex
      fileTimer = setTimeout(() => {
        fileTimer = undefined
        const next = pendingDiskValue
        pendingDiskValue = undefined

        if (next !== undefined) {
          void ctx.files.writeText(ctx.files.dataFolder, FILE_NAME, next)
        }
      }, 400)
    }

    // Inherit a live preview only on the very first activation; explicit resets stay null.
    const inherited = $accentOverride.get()
    if (stored === undefined && inherited) persist(inherited)

    ctx.onDispose(() => {
      disposed = true
      clearTimeout(fileTimer)
      fileTimer = undefined

      if (pendingDiskValue !== undefined) {
        const next = pendingDiskValue
        pendingDiskValue = undefined
        void ctx.files.writeText(ctx.files.dataFolder, FILE_NAME, next)
      }

      setAccentOverride(null)
    })

    ctx.registerMany([
      {
        id: 'picker',
        area: STATUSBAR_AREAS.right,
        order: 90,
        render: () => <AccentPickerTrigger persist={persist} />
      },
      {
        id: 'reset',
        area: PALETTE_AREA,
        data: {
          id: 'accent-picker-monet.reset',
          label: '莫奈：重置主题色',
          keywords: ['accent', 'color', 'theme', 'reset', 'default'],
          run: () => persist(null)
        } satisfies PaletteContribution
      },
      {
        id: 'copy',
        area: PALETTE_AREA,
        data: {
          id: 'accent-picker-monet.copy',
          label: '莫奈：复制当前主题色',
          keywords: ['accent', 'color', 'hex', 'copy', 'clipboard'],
          run: () => {
            const hex = $accentOverride.get()

            if (hex) {
              void navigator.clipboard?.writeText(hex)
            }
          }
        } satisfies PaletteContribution
      }
    ])
  }
}

export default plugin