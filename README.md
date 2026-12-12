# Amer Karim · The Normal Distribution

z scores, the area under the normal curve, and the reading a percentage cuts off. In Arabic.

**Live:** https://amerkarimhm.github.io/Amer-Karim-Normal-Distribution/

## What it does

1. **A reading and its z score.** The mean and the standard deviation turn a reading into a z score, with the area below it, the area above it, and the area between −z and +z.
2. **The area between two z values.** Any two limits, as an area and as a percentage.
3. **The reading a percentage cuts off.** Give the percentage on the left, and it gives back the z score and the reading. This is the direction students usually have no table for.
4. **The common values.** One, two and three standard deviations, and the z values that cut off 90, 95 and 99 percent, with the area inside each.

The area comes from the error function (Abramowitz and Stegun 7.1.26, good to about 1.5 × 10⁻⁷), and the inverse is found by halving the interval until it is tight, so the page never prints a z score read off by eye.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Normal.cdf(1)                // 0.841345
Normal.between(-1, 1)        // 0.682689
Normal.zScore(75, 70, 5)     // 1
Normal.inverse(0.975)        // 1.959964
Normal.valueForArea(0.9, 70, 5)  // z 1.2816, reading 76.41
Normal.commonTable()         // the six common cases with both areas
```

Every refusal throws with an Arabic message the page shows as it is: a spread of zero or below, an area outside zero to one, an upper limit below the lower one, and a non-numeric entry.

## Tests

```bash
npm test
```

Eleven tests with the built-in `node:test` runner: the area at the mean, the areas at one and 1.96 standard deviations, the area between ±1 and ±1.96, a z score from a reading, the inverse at 0.975, 0.5 and 0.8413, the inverse and the curve undoing each other at five areas, the reading an area cuts off, the common table's two areas, six refusals with their Arabic messages, the library in a bare `vm` context, and the page loading that same library without a second copy of the error function.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
