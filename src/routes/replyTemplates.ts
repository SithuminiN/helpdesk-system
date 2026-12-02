// Web route (contract: GET, POST /api/reply-templates, Agent + Admin). Mount in app.ts.
import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/mobileAuth';
import * as ctrl from '../controllers/replyTemplateController';

const router = Router();
router.get('/', requireAuth, requireRole('AGENT', 'ADMIN'), ctrl.list);
router.post('/', requireAuth, requireRole('AGENT', 'ADMIN'), ctrl.create);
export default router;
