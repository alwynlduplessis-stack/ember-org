import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

// Carbon-black grays lit by racing red.
const { theme, problems } = makeColors({
  label: 'Rosso Org',
  only: 'dark',
  roles: { accent: '#ff2a2a', danger: '#ff5c7a', success: '#3ad17a', warning: '#ffcc00', pro: '#c8c8d0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0b0b0c',
        'surface-1': '#111113',
        'surface-2': '#161618',
        'surface-3': '#1b1b1e',
        'text-primary': '#f5f5f7',
        'text-secondary': '#cfcfd4',
        'text-muted': '#a0a0a8',
      },
    },
  },
})

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'orbital-org', glass: { blur: 18, tint: '#0b0b0c', opacity: 0.55 } },
}

const LOOK: ThemeSetArgs = {
  ...BASE,
  style: {
    Heading: { color: '#ff4a4a', fontWeight: 'semibold', letterSpacing: 0.5 },
    UserMessage: {
      backgroundColor: '#1c0909',
      borderColor: '#ff2a2a',
      borderWidth: 1,
      radius: 14,
      paddingX: 14,
      paddingY: 10,
      shadow: { x: 0, y: 0, blur: 16, color: '#ff2a2a55' },
    },
    AssistantMessage: {
      backgroundColor: '#111113',
      borderColor: '#2e2e33',
      borderWidth: 1,
      radius: 14,
      paddingX: 16,
      paddingY: 12,
      shadow: { x: 0, y: 0, blur: 18, color: '#ff2a2a22' },
    },
    ToolUse: { color: '#ffd6d6', fontFamily: ['mono'], backgroundColor: '#0d0d0f', borderColor: '#ff2a2a66', borderWidth: 1, radius: 8, paddingX: 8 },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    let set
    try {
      set = await $.theme.set(LOOK)
    } catch (error) {
      $.ui.log(String(error))
      set = await $.theme.set(BASE)
    }

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="A racing-red organisation chart on carbon fibre, heat haze rising from its top node, branches unfolding like dropdowns, speed streaks and a rev-counter waveform" isInteractive />
  })
}
