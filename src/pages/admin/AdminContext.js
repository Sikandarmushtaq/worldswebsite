import { authenticatedRequest } from '../../auth/session';
import { makeAdminApi } from './adminApi';

const api = makeAdminApi(authenticatedRequest);

export function useAdmin() { return { api }; }
