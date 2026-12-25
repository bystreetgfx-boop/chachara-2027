#!/bin/sh
# Une src/ y empaqueta con esbuild. Antes: npm i three@0.160.0 esbuild
cat src/head.js src/data.js src/lists.js src/world.js src/tail.js > .main.js && npx esbuild .main.js --bundle --minify --format=iife --target=es2020 --outfile=app.js && rm .main.js
