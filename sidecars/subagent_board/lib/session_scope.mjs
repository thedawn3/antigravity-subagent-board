const UUID_OR_ID_RE = /^[0-9a-f-]{8,}$/i;

export function sessionId(value) {
  return typeof value === 'string' && UUID_OR_ID_RE.test(value.trim()) ? value.trim() : '';
}

export async function resolveAgentSession(boundValue, requestedValue, groupContext) {
  const bound = sessionId(boundValue);
  if (!bound) return '';
  if (requestedValue == null || requestedValue === '') return bound;
  const requested = sessionId(requestedValue);
  if (!requested || requested === bound) return requested;
  const { roleById } = await groupContext(bound);
  return roleById && Object.hasOwn(roleById, bound) && Object.hasOwn(roleById, requested) ? requested : '';
}
