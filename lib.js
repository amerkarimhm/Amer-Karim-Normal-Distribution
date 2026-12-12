/*
 * The normal distribution: z scores, the area under the curve, and the value a percentage cuts off.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Normal = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SQRT2 = Math.sqrt(2);

  function fail(message) {
    throw new Error(message);
  }

  function number(value, message) {
    var v = Number(value);
    if (!isFinite(v)) fail(message);
    return v;
  }

  // The error function, Abramowitz and Stegun 7.1.26, good to about 1.5e-7.
  function erf(x) {
    var sign = x < 0 ? -1 : 1;
    var ax = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * ax);
    var y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
    return sign * y;
  }

  // The area under the standard curve to the left of z.
  function cdf(z) {
    var v = number(z, 'القيمة لازم تكون رقم');
    return 0.5 * (1 + erf(v / SQRT2));
  }

  // The area between two z values.
  function between(a, b) {
    var low = number(a, 'الحد الأول لازم يكون رقم');
    var high = number(b, 'الحد التاني لازم يكون رقم');
    if (high < low) fail('الحد التاني لازم يكون أكبر من الأول');
    return cdf(high) - cdf(low);
  }

  // How many standard deviations a reading sits from the mean.
  function zScore(x, mean, sd) {
    var value = number(x, 'القراءة لازم تكون رقم');
    var mu = number(mean, 'المتوسط لازم يكون رقم');
    var sigma = number(sd, 'الانحراف المعياري لازم يكون رقم');
    if (sigma <= 0) fail('الانحراف المعياري لازم يكون أكبر من صفر');
    return (value - mu) / sigma;
  }

  // The reading that cuts off a given area on the left.
  function valueForArea(area, mean, sd) {
    var p = number(area, 'المساحة لازم تكون رقم');
    if (p <= 0 || p >= 1) fail('المساحة لازم تكون بين صفر وواحد، اكتبها كنسبة من 100');
    var mu = number(mean, 'المتوسط لازم يكون رقم');
    var sigma = number(sd, 'الانحراف المعياري لازم يكون رقم');
    if (sigma <= 0) fail('الانحراف المعياري لازم يكون أكبر من صفر');
    var z = inverse(p);
    return { z: z, x: mu + z * sigma };
  }

  // The z value for a given area, by halving the interval until it is tight.
  function inverse(p) {
    var target = number(p, 'المساحة لازم تكون رقم');
    if (target <= 0 || target >= 1) fail('المساحة لازم تكون بين صفر وواحد، اكتبها كنسبة من 100');
    var lo = -10;
    var hi = 10;
    for (var i = 0; i < 200; i += 1) {
      var mid = (lo + hi) / 2;
      if (cdf(mid) < target) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  var COMMON = [
    { z: 1, label: 'واحد انحراف معياري' },
    { z: 1.645, label: '٩٠٪ من المساحة' },
    { z: 1.96, label: '٩٥٪ من المساحة' },
    { z: 2, label: 'انحرافان معياريان' },
    { z: 2.58, label: '٩٩٪ من المساحة' },
    { z: 3, label: 'ثلاثة انحرافات معيارية' }
  ];

  // The area to the left of each common z value, and the area within it either side of the mean.
  function commonTable() {
    return COMMON.map(function (row) {
      return { z: row.z, label: row.label, left: cdf(row.z), within: between(-row.z, row.z) };
    });
  }

  return {
    erf: erf,
    cdf: cdf,
    between: between,
    zScore: zScore,
    inverse: inverse,
    valueForArea: valueForArea,
    common: COMMON,
    commonTable: commonTable
  };
});
