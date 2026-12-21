import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useUserProfile } from "@/contexts/UserProfileContext";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AVATAR_BUCKET, avatarInitials, ownAvatarPath } from "@/lib/profileAvatar";

export function UserAvatar({ className = "h-8 w-8", onDark = false }: { className?: string; onDark?: boolean }) {
  const { user } = useAuth();
  const { profileData } = useUserProfile();
  const profile = profileData?.user_id === user?.id ? profileData : null;
  const path = ownAvatarPath(profile?.avatar_url, user?.id ?? "");
  const { data: url } = useQuery({
    queryKey: ["profile-avatar", user?.id, path],
    enabled: !!user && !!path,
    staleTime: 240_000,
    refetchInterval: 240_000,
    queryFn: async () => {
      const { data, error } = await supabase.storage.from(AVATAR_BUCKET).createSignedUrl(path!, 600);
      if (error) throw error;
      return data.signedUrl;
    },
  });
  const name = profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name;
  return (
    <Avatar className={className}>
      {path && url && <AvatarImage src={url} alt="Foto de perfil" className="object-cover" />}
      <AvatarFallback className={onDark ? "bg-cream/10 text-cream text-sm font-medium" : "bg-navy/10 text-navy text-sm font-medium"}>
        {avatarInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}