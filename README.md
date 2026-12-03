# Phaser game template

Versioned starter used when the platform creates a game repository. The template intentionally contains a minimal Phaser scene and no platform server. Login/save SDK integration belongs to Step 5 and must be added without replacing this template contract.

```sh
npm ci
npm run typecheck
npm run build
```

The platform copies only regular, non-hidden files from this directory into the game repository during initialization.
