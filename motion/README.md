# Motion layer

`public/js/motion.js` is a bundle of [Motion](https://motion.dev) 12.43.0, [NumberFlow](https://number-flow.barvian.me) 0.6.2 and [bezier-easing](https://github.com/gre/bezier-easing) 2.1.0 with `entry.js`. It is checked in so the site keeps loading only its own files.

To rebuild after editing `entry.js`, from an empty folder outside the repo:

```
npm install motion@12.43.0 number-flow@0.6.2 bezier-easing@2.1.0 esbuild@0.28.2
NODE_PATH=./node_modules npx esbuild /path/to/repo/motion/entry.js --bundle --format=iife --minify --target=es2020 --outfile=/path/to/repo/public/js/motion.js
```

All animation uses one curve, `cubic-bezier(.4, 0, .2, 1)`: `--ease` in `index.html`, `CURVE` in `entry.js`, and the canvas dot fields in `site.js` through `window.oleaMotion.ease`.
