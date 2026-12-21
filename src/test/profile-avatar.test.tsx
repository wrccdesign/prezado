import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { avatarFileError, avatarInitials, ownAvatarPath, AVATAR_MAX_BYTES } from "@/lib/profileAvatar";
import { ProfilePhotoCard } from "@/components/ProfilePhotoCard";
const m = vi.hoisted(() => ({ prepare: vi.fn(), upload: vi.fn(), save: vi.fn(), remove: vi.fn(), refresh: vi.fn(), success: vi.fn(), error: vi.fn() }));
vi.mock("@/lib/profileAvatar", async original => ({ ...await original<object>(), prepareAvatar: m.prepare }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "user" } }) }));
vi.mock("@/contexts/UserProfileContext", () => ({ useUserProfile: () => ({ profileData: { user_id: "user", avatar_url: `user/${"a".repeat(36)}.webp` }, refreshProfile: m.refresh, loading: false }) }));
vi.mock("@/components/UserAvatar", () => ({ UserAvatar: () => <span>Avatar</span> }));
vi.mock("sonner", () => ({ toast: { success: m.success, error: m.error, warning: vi.fn() } }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
 storage: { from: () => ({ upload: m.upload, remove: m.remove }) },
 from: () => ({ update: () => ({ eq: () => ({ select: () => ({ single: m.save }) }) }) }),
} }));
beforeEach(() => { cleanup(); vi.clearAllMocks(); m.prepare.mockResolvedValue(new Blob()); m.upload.mockResolvedValue({ error: null }); m.save.mockResolvedValue({ data: { avatar_url: null }, error: null }); m.remove.mockResolvedValue({ error: null }); m.refresh.mockResolvedValue(undefined); });
function open() { render(<QueryClientProvider client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}><ProfilePhotoCard /></QueryClientProvider>); }
function upload() { fireEvent.change(screen.getByLabelText("Selecionar foto de perfil"), { target: { files: [new File(["img"], "test.png", { type: "image/png" })] } }); }
describe("foto pessoal", () => {
 it("usa primeira e última inicial sem inventar nome", () => { expect(avatarInitials(" Wagner Rosati da Costa Carvalho ")).toBe("WC"); expect(avatarInitials("Antônio")).toBe("A"); expect(avatarInitials(null)).toBe("?"); });
 it("aceita somente formatos e tamanho informados", () => { for (const type of ["image/png", "image/jpeg", "image/webp"]) expect(avatarFileError({ type, size: AVATAR_MAX_BYTES })).toBeNull(); expect(avatarFileError({ type: "image/svg+xml", size: 100 })).not.toBeNull(); expect(avatarFileError({ type: "image/png", size: AVATAR_MAX_BYTES + 1 })).not.toBeNull(); expect(avatarFileError({ type: "image/png", size: 0 })).not.toBeNull(); });
 it("não resolve caminho de outra conta nem URL externa", () => { expect(ownAvatarPath(`user/${"a".repeat(36)}.webp`, "user")).not.toBeNull(); expect(ownAvatarPath(`other/${"a".repeat(36)}.webp`, "user")).toBeNull(); expect(ownAvatarPath("https://example.org/photo.webp", "user")).toBeNull(); });
 it("validação rejeitada não envia nem salva", async () => { m.prepare.mockRejectedValue(new Error("Envie uma imagem PNG, JPEG ou WebP.")); open(); upload(); await waitFor(() => expect(m.error).toHaveBeenCalled()); expect(m.upload).not.toHaveBeenCalled(); expect(m.save).not.toHaveBeenCalled(); });
 it("falha de upload mantém a referência anterior", async () => { m.upload.mockResolvedValue({ error: new Error("storage") }); open(); upload(); await waitFor(() => expect(m.error).toHaveBeenCalled()); expect(m.save).not.toHaveBeenCalled(); expect(m.remove).not.toHaveBeenCalled(); });
 it("falha ao salvar limpa só o novo arquivo e preserva a foto anterior", async () => { m.save.mockResolvedValue({ error: new Error("save") }); open(); upload(); await waitFor(() => expect(m.error).toHaveBeenCalled()); expect(m.remove).toHaveBeenCalledTimes(1); expect(m.remove.mock.calls[0][0][0]).toBe(m.upload.mock.calls[0][0]); expect(m.remove.mock.calls[0][0][0]).not.toBe(`user/${"a".repeat(36)}.webp`); expect(m.success).not.toHaveBeenCalled(); });
 it("substitui sem apagar o arquivo antigo antes de salvar", async () => { open(); upload(); await waitFor(() => expect(m.success).toHaveBeenCalledWith("Foto de perfil atualizada")); expect(m.save.mock.invocationCallOrder[0]).toBeLessThan(m.remove.mock.invocationCallOrder[0]); expect(m.refresh).toHaveBeenCalled(); });
 it("remoção só apaga o arquivo depois de retirar referência", async () => { open(); fireEvent.click(screen.getByRole("button", { name: "Remover foto" })); await waitFor(() => expect(m.success).toHaveBeenCalledWith("Foto de perfil removida")); expect(m.upload).not.toHaveBeenCalled(); expect(m.save.mock.invocationCallOrder[0]).toBeLessThan(m.remove.mock.invocationCallOrder[0]); });
});
