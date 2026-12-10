import { authenticatedRequest } from '../../services/auth/session';
import { makeAdminApi } from '../../services/admin/admin.api';

const api = makeAdminApi(authenticatedRequest);

export function useAdmin() { return { api }; }
