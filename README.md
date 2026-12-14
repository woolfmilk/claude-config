# Min Claude-konfiguration

Mina egna skills, agenter, mods, inställningar och plugins för Claude Code, så att de finns på alla mina datorer.

Repot *är* mappen `~/.claude` (en vitlista i `.gitignore` styr vad som laddas upp). Inloggningsuppgifter, chatthistorik, cache och projekt laddas aldrig upp.

## På en ny dator

1. Installera [Git](https://git-scm.com), [GitHub CLI](https://cli.github.com) och Claude Code.
2. Logga in i GitHub:

   ```powershell
   gh auth login --web
   ```

3. Hämta och installera allt (Windows):

   ```powershell
   gh repo clone woolfmilk/claude-config "$env:TEMP\claude-config"; & "$env:TEMP\claude-config\install.ps1"
   ```

   Mac/Linux:

   ```bash
   gh repo clone woolfmilk/claude-config /tmp/claude-config && bash /tmp/claude-config/install.sh
   ```

4. Starta om Claude.

Skriptet sparar en kopia av datorns gamla `settings.json` och `CLAUDE.md` i `~/.claude/backup-before-sync-…` innan det skriver över dem.

## Synka ändringar

När du har laddat ner nya skills eller ändrat inställningar, på vilken dator som helst:

```powershell
& "$HOME\.claude\sync.ps1"
```

Det laddar upp dina ändringar och hämtar det du har gjort på andra datorer.

## Det som inte ligger i repot

- **Plugins** (context-mode, animation-skills, hyperframes) installeras om från sina källor av installationsskriptet.
- **img2threejs** klonas från sitt eget repo av installationsskriptet.
- **Skills och plugins från claude.ai** (docx, pdf, Canva, design, productivity med flera) följer med ditt Claude-konto automatiskt.
