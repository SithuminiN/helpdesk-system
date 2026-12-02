# How to wire the mobile routes (in Backend 1's app.ts)
```ts
import mobileRoutes from './routes/mobile';
import { errorHandler } from './middleware/errorHandler';
app.use(express.json());
app.use('/api/mobile', mobileRoutes);
app.use(errorHandler); // last
```
Dependencies: express multer jsonwebtoken bcryptjs @prisma/client (+ @types/express @types/jsonwebtoken @types/multer)
Env: JWT_SECRET, ACCESS_TOKEN_TTL=1h, REFRESH_TOKEN_DAYS=30
Env (optional): UPLOAD_DIR=uploads
