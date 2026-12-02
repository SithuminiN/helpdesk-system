export const env = {
  jwtSecret: process.env.JWT_SECRET ?? 'dev-only-change-me',
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL ?? '1h',
  refreshTokenDays: Number(process.env.REFRESH_TOKEN_DAYS ?? 30),
};
