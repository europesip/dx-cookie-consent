// SPDX-License-Identifier: MIT
// Copyright (c) 2026 EuropeSIP Communications, S.L.
// Fake gtag.js for the demo and the tests: no request leaves the browser. Records that it was loaded.
(window.__dxccDemo = window.__dxccDemo || {}).ga4 = true;
console.log('[demo] fake GA4 loaded');
