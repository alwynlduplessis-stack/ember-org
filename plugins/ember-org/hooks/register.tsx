import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

// Matte black and charcoal grays lit by molten amber.
const { theme, problems } = makeColors({
  label: 'Ember Org',
  only: 'dark',
  roles: { accent: '#ff8a2a', danger: '#ff4d4d', success: '#5fcf80', warning: '#ffc44d', pro: '#d9a066' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0a0908',
        'surface-1': '#100e0d',
        'surface-2': '#151312',
        'surface-3': '#1a1816',
        'text-primary': '#f5ede4',
        'text-secondary': '#cfc3b6',
        'text-muted': '#a39586',
      },
    },
  },
})

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'orbital-org', glass: { blur: 18, tint: '#0a0908', opacity: 0.55 } },
}

const LOOK: ThemeSetArgs = {
  ...BASE,
  style: {
    Heading: { color: '#ffb066', fontWeight: 'semibold', letterSpacing: 0.5 },
    UserMessage: {
      backgroundColor: '#1a1410',
      borderColor: '#ff8a2a',
      borderWidth: 1,
      radius: 14,
      paddingX: 14,
      paddingY: 10,
      shadow: { x: 0, y: 0, blur: 16, color: '#ff8a2a44' },
    },
    AssistantMessage: {
      backgroundColor: '#110f0e',
      borderColor: '#3a332d',
      borderWidth: 1,
      radius: 14,
      paddingX: 16,
      paddingY: 12,
      shadow: { x: 0, y: 0, blur: 18, color: '#ff8a2a22' },
    },
    ToolUse: { color: '#ffd2a3', fontFamily: ['mono'], backgroundColor: '#0e0c0b', borderColor: '#ff8a2a55', borderWidth: 1, radius: 8, paddingX: 8 },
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

    return <Svg source={SCENE} alt="An amber-lit organisation chart on matte black, smoke rising from its top node and branches unfolding like dropdowns, over a soft waveform" isInteractive />
  })
}
