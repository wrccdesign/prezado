import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

/** Acesso à revisão jurídica: administrador ou revisor com concessão ativa. O banco decide; a tela só reflete. */
export function useEditorialAccess() {
  const { user, loading: authLoading } = useAuth();
  const q = useQuery({
    queryKey: ["editorial-access", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const [access, admin] = await Promise.all([supabase.rpc("has_editorial_access"), supabase.rpc("has_editorial_admin_access")]);
      if (access.error) throw access.error;
      return { hasAccess: !!access.data, isAdmin: !admin.error && !!admin.data };
    },
  });
  return { hasAccess: !!q.data?.hasAccess, isAdmin: !!q.data?.isAdmin, loading: authLoading || (!!user && q.isLoading), userId: user?.id };
}
