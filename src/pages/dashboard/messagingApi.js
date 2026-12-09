import { apiPaths } from '../../api/config';
import { authenticatedRequest } from '../../auth/session';

const base = apiPaths.workspace;
const conversation = (id) => `${base}/conversations/${encodeURIComponent(id)}`;
const message = (id) => `${base}/messages/${encodeURIComponent(id)}`;
const get = (path, query) => authenticatedRequest(path, { query });
const write = (method, path, body, idempotencyKey) => authenticatedRequest(path, { method, body, idempotencyKey, keepMessage: true });

export const messagingApi = {
  numbers: () => get(`${base}/phone-numbers`),
  sender: (id) => get(`${base}/phone-numbers/${encodeURIComponent(id)}`),
  conversations: (query) => get(`${base}/conversations`, query),
  conversation: (id) => get(conversation(id)),
  history: (id, query) => get(`${conversation(id)}/messages`, query),
  message: (id) => get(message(id)),
  send: (body, key) => write('POST', `${base}/messages`, body, key),
  reply: (id, body, key) => write('POST', `${conversation(id)}/messages`, body, key),
  markRead: (id, throughMessageId) => write('PATCH', `${conversation(id)}/read`, { throughMessageId }),
  cancel: (id) => write('POST', `${message(id)}/cancel`, {}),
  consents: (query) => get(`${base}/messaging-consents`, query),
  recordConsent: (body) => write('POST', `${base}/messaging-consents`, body),
  suppress: (body) => write('POST', `${base}/messaging-suppressions`, body),
  resubscriptionRequests: (recipient) => get(`${base}/messaging-resubscription-requests`, { recipient }),
};

export const smsUseCases = ['CUSTOMER_CARE', 'TRANSACTIONAL', 'MARKETING'];
