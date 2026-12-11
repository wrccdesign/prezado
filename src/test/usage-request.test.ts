import { describe, it, expect, vi } from "vitest";
import { requestUsage } from "@/lib/usageRequest";

const session = (token: string, id = "owner") => ({ data: { session: { access_token: token, user: { id } } } });
const unauthorized = { data: null, error: { message: "Não autenticado", context: { status: 401 } } };

describe("usage request authentication", () => {
  it("sends the current user's token explicitly", async () => {
    const invoke = vi.fn().mockResolvedValue({ data: { plan: "free" }, error: null });
    expect(await requestUsage("owner", async () => session("current"), vi.fn(), invoke)).toEqual({ plan: "free" });
    expect(invoke).toHaveBeenCalledWith("current");
  });
  it("refreshes and retries once after a 401", async () => {
    const invoke = vi.fn().mockResolvedValueOnce(unauthorized).mockResolvedValueOnce({ data: { plan: "profissional" }, error: null });
    const refresh = vi.fn().mockResolvedValue(session("renewed"));
    expect(await requestUsage("owner", async () => session("expired"), refresh, invoke)).toEqual({ plan: "profissional" });
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(invoke).toHaveBeenNthCalledWith(2, "renewed");
  });
  it("does not request usage after logout or account change", async () => {
    const invoke = vi.fn();
    expect(await requestUsage("owner", async () => ({ data: { session: null } }), vi.fn(), invoke)).toBeNull();
    expect(await requestUsage("owner", async () => session("other", "another-user"), vi.fn(), invoke)).toBeNull();
    expect(invoke).not.toHaveBeenCalled();
  });
  it("stops after a second 401 without throwing or looping", async () => {
    const invoke = vi.fn().mockResolvedValue(unauthorized);
    expect(await requestUsage("owner", async () => session("expired"), async () => session("renewed"), invoke)).toBeNull();
    expect(invoke).toHaveBeenCalledTimes(2);
  });
  it("does not hide or retry non-authentication failures", async () => {
    const refresh = vi.fn();
    await expect(requestUsage("owner", async () => session("current"), refresh, async () => ({ data: null, error: { message: "Unavailable", context: { status: 500 } } }))).rejects.toThrow("Unavailable");
    expect(refresh).not.toHaveBeenCalled();
  });
});