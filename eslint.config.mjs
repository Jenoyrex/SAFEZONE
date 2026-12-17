import nextVitals from 'eslint-config-next/core-web-vitals';

const config = [
  ...nextVitals,
  {
    // These effects synchronize with browser storage and route/session state.
    // Keep their existing behavior while using the stricter React 19 lint set.
    rules: { 'react-hooks/set-state-in-effect': 'off' },
  },
];

export default config;
