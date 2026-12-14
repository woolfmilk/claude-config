# prompt-bar

A Claude Code mod that adds one bar above the prompt box, in the terminal and in the Desktop app:

- **Rings** for how full the context window is and how much of the 5-hour and 7-day usage limits you've used. They turn green, then amber at 50%, then red at 80%. The Desktop app draws real rings. The terminal draws ○ ◔ ◑ ◕ ●.
- **Prompt cache**: `warm · Nm left` or `cold`, counting down between turns.
- **Master prompt**: rewrites the draft in your prompt box into a stronger, more ambitious prompt and puts it back in the box for you to read before you send it. **Undo** restores your original. Press Master prompt again while it's working to cancel.

The bar reads Claude Code's own numbers (`$.session.usage()` and the `session.measure` event, the same figures the status line uses) and makes no model calls. Only a press of Master prompt calls the model, using your session's current model.

## Install (every session, terminal and Desktop)

1. Copy the mod folder somewhere stable, for example `~/.claude/mods/prompt-bar`.
2. Add it to the `env` block of `~/.claude/settings.json`:

   ```json
   { "env": { "CLAUDE_CODE_PLUGIN_DIRS": "~/.claude/mods/prompt-bar" } }
   ```

3. Start a new session, in the terminal (`claude`) or in the Desktop app.

For a single terminal session: `claude --plugin-dir ~/.claude/mods/prompt-bar`.

## Using it in the terminal

Click a button. Or press `ctrl+x tab` to focus the bar, then `m` for Master prompt or `u` for Undo, and `Esc` to go back to the prompt. Press `ctrl+x ctrl+a` to collapse the bar.

## Notes

- The usage-limit rings need a Claude subscription and fill in after the first reply. Before that they show `–`.
- The cache figure comes from Claude Code itself, so it follows your real cache lifetime (one hour on your setup). Claude Code versions older than 2.1.337 don't report the cache, so there the bar estimates it as warm for one hour after the last turn.
- If you keep typing while a rewrite runs, your draft is left alone and the rewrite is dropped.

## Tests

`claude plugin test <folder>` runs `tests/prompt-bar.test.tsx`, which checks the bar on the terminal and Desktop surfaces.
