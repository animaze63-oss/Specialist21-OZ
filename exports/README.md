# Exports

Standalone packages of team agents for use outside this project.

| Package | What it is | Source |
|---------|-----------|--------|
| `dante-creative-director-advisor.zip` | The Creative Director (Dante) as a Claude skill you can upload to your account | `dante-creative-director/` (unzipped copy) |

## Upload to your Claude account
1. Download `dante-creative-director-advisor.zip` from GitHub.
2. In Claude, open **Customize → Skills**, choose to upload a skill, and select the ZIP. Upload it as it is: don't unzip it.
3. Make sure code execution is turned on in your settings, so Dante can run `scripts/contrast.py` for exact contrast ratios.
4. Try it: "Use the dante-creative-director skill: design the last slide of a Maren Vale LinkedIn carousel."

## Updating
The package is a copy. After changing Dante's agent, skills, knowledge or research in this project,
rebuild the folder and zip it again from inside `exports/`:
```bash
zip -rq -X dante-creative-director-advisor.zip dante-creative-director
```
Then upload it again in Claude.
