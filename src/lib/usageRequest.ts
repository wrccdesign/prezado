type Session = { access_token: string; user: { id: string } };
type AuthResult = { data: { session: Session | null }; error?: unknown };
type InvokeResult<T> = { data: T | null; error: { message: string; context?: { status?: number } } | null };

export async function requestUsage<T>(
  userId: string,
  getSession: () => Promise<AuthResult>,
  refreshSession: () => Promise<AuthResult>,
  invoke: (token: string) => Promise<InvokeResult<T>>,
): Promise<T | null> {
  const current = await getSession();
  if (current.error || !current.data.session?.access_token || current.data.session.user.id !== userId) return null;
  let result = await invoke(current.data.session.access_token);
  if (result.error?.context?.status === 401) {
    const renewed = await refreshSession();
    if (renewed.error || !renewed.data.session?.access_token || renewed.data.session.user.id !== userId) return null;
    result = await invoke(renewed.data.session.access_token);
    if (result.error?.context?.status === 401) return null;
  }
  if (result.error) throw new Error(result.error.message);
  return result.data;
}