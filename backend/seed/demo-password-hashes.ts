// Precomputed scrypt hashes ("salt:key") of the public demo passwords in
// demo-credentials.ts. The seed stores these values as-is, so the demo
// accounts always match the passwords shown on the login screen.
// Backend only: the frontend imports demo-credentials.ts, not this file.
export const demoPasswordHashes = {
  admin:
    "a26064451f927b3a9800d53743d70d50:4b7169a199d800c1b95343e29800b177df44f75e98d63a6e5bf844c93cd45331ada7494545c350e7d7bb2db952ba186d0a14ba1bb6de25fc7901ee4921b7c45e",
  manager:
    "41a89b4090ee3fc4ee3b7c31ecd223e0:c06827371525439cf67e9a6b69247ac06e814a68323242b7f8d272bd01fd163372f3a3975348862c05e0dff0468f9be6847f4b959b31268bde847604086ee11d",
  support:
    "98d63a0e4ea33010c46c9097701a00cc:e0cdb4ba20872b05377164cdad1a302501ea1538eb7899be8f70821f3ee46589967f1b7f6586e690de12ada70d10189cc3130dfcbed3f55cb3750dc286662ba5",
  logistics:
    "e9ff596c6ec10e41769ccbbf714e4ce9:149a4ebc0d57b277caa561a113ced67748bbde5b2e1bb6b90da90d071147934653b7ba9cd82ce2cf8c69d915955d1f97b493bb20616cb5ae01349d7059fef48b",
  customer:
    "f00a80fe6c3c14d0add07ad16fd7d10f:dbaabf188f7036c274ad480a467c569e086eaae6876ec873bc90cc9077567189f847361105b9506e3a43c513aca64ca15975715e6028dfc0cb3bb02b9959b967",
} as const;
