import { getInitials } from "@/lib/formatters";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type UserAvatarProps = {
  name?: string | null;
  image?: string | null;
  className?: string;
  fallbackClassName?: string;
};

// Avatar with photo + initials fallback, used in the navbar, the
// dashboard sidebar and the order/user lists. Size defaults to the
// size-8 used in most places; pass className (e.g. "size-9") to change it.
export function UserAvatar({
  name,
  image,
  className = "size-8",
  fallbackClassName,
}: UserAvatarProps) {
  return (
    <Avatar className={className}>
      {image && <AvatarImage src={image} alt={name ?? ""} />}
      <AvatarFallback className={cn("text-xs font-semibold", fallbackClassName)}>
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
