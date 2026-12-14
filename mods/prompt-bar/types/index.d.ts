/** Claude Code's own figures, as the status line has them. `null`: no reading yet. */
export type Gauges = {
  /** Context window fill, 0-100. */
  contextPercent: number | null
  /** 5-hour usage-limit window, percent used. */
  fiveHour: number | null
  /** 7-day usage-limit window, percent used. */
  sevenDay: number | null
  /** When the main conversation's prompt cache expires, epoch ms. */
  cacheExpiresAt: number | null
}

/** The Master prompt button's state. */
export type Rewrite = {
  isWorking: boolean
  /** The draft before the last rewrite, for Undo; null once sent or undone. */
  original: string | null
}

declare module 'claude-code' {
  interface PluginState {
    'prompt-bar': { gauges: Gauges | null; now: number; lastTurnAt: number | null; rewrite: Rewrite }
  }
}
