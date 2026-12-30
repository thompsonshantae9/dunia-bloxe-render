# DUNIA BLOXE Render

Public GitHub Actions render farm for DUNIA BLOXE Three.js scenes.

- Five Ubuntu runners render five frame shards in parallel.
- Each shard uploads PNG frames as an artifact.
- A merge job downloads all shards and encodes one MP4 artifact.
- Run it from **Actions → Render DUNIA BLOXE → Run workflow**.
- Default test: 150 frames at 30 fps, 540×960.

No tokens or secrets are stored in this repository. GitHub Actions uses its
built-in job token with read-only repository contents permission.
