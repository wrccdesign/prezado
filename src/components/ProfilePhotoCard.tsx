import { useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useUserProfile } from "@/contexts/UserProfileContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/UserAvatar";
import { AVATAR_BUCKET, ownAvatarPath, prepareAvatar } from "@/lib/profileAvatar";
import { toast } from "sonner";

export function ProfilePhotoCard() {
  const { user } = useAuth();
  const { profileData, refreshProfile, loading } = useUserProfile();
  const input = useRef<HTMLInputElement>(null);
  const path = ownAvatarPath(profileData?.user_id === user?.id ? profileData?.avatar_url : null, user?.id ?? "");
  const mutation = useMutation({
    mutationFn: async (file: File | null) => {
      if (!user) throw new Error("Entre na sua conta para alterar a foto.");
      let next: string | null = null;
      if (file) {
        const blob = await prepareAvatar(file);
        next = `${user.id}/${crypto.randomUUID()}.webp`;
        const { error } = await supabase.storage.from(AVATAR_BUCKET).upload(next, blob, { contentType: "image/webp", upsert: false });
        if (error) throw new Error("Não foi possível enviar a foto. Tente novamente.");
      }
      const { error } = await supabase.from("profiles").update({ avatar_url: next })
        .eq("user_id", user.id).select("avatar_url").single();
      if (error) {
        if (next) await supabase.storage.from(AVATAR_BUCKET).remove([next]);
        throw new Error("Não foi possível salvar a alteração. Tente novamente.");
      }
      await refreshProfile();
      if (path) {
        const { error: removeError } = await supabase.storage.from(AVATAR_BUCKET).remove([path]);
        if (removeError) toast.warning("Perfil atualizado, mas a foto anterior não pôde ser apagada agora.");
      }
      return !!file;
    },
    onSuccess: uploaded => toast.success(uploaded ? "Foto de perfil atualizada" : "Foto de perfil removida"),
    onError: error => toast.error(error instanceof Error ? error.message : "Não foi possível alterar a foto."),
  });
  return (
    <section aria-labelledby="profile-photo-heading" className="mt-6 rounded-lg border border-cream-dark bg-white p-5">
      <h2 id="profile-photo-heading" className="font-heading text-xl font-medium text-navy">Foto de perfil</h2>
      <p className="mt-1 text-sm text-muted-foreground">Sua foto aparece no menu da conta. Sem foto, mostramos suas iniciais. Não altera o timbre dos documentos.</p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <UserAvatar className="h-16 w-16" />
        <div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={loading || mutation.isPending} onClick={() => input.current?.click()}>
              {mutation.isPending ? "Atualizando foto…" : path ? "Trocar foto" : "Adicionar foto"}
            </Button>
            {path && <Button type="button" variant="ghost" disabled={mutation.isPending} onClick={() => mutation.mutate(null)}>Remover foto</Button>}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">PNG, JPEG ou WebP, até 2 MB. Recorte central automático.</p>
        </div>
      </div>
      <input ref={input} type="file" aria-label="Selecionar foto de perfil" accept="image/png,image/jpeg,image/webp" className="hidden" disabled={mutation.isPending}
        onChange={e => { const file = e.target.files?.[0]; e.target.value = ""; if (file) mutation.mutate(file); }} />
    </section>
  );
}