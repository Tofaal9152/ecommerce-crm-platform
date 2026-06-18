const allowedOrigins = process.env.CORS_ORIGIN?.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const corsConfig = {
  origin: allowedOrigins?.length ? allowedOrigins : true,
  methods: 'GET,POST,PUT,DELETE,OPTIONS,PATCH',
  credentials: true,
};