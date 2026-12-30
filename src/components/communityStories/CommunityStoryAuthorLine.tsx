import { UserAvatar } from "@/components/auth/UserAvatar";

export function CommunityStoryAuthorLine({
  name,
  photoUrl,
  publishedLabel,
}: {
  name: string;
  photoUrl?: string | null;
  publishedLabel?: string | null;
}) {
  const showPhoto = Boolean(photoUrl?.trim());
  return (
    <p className="flex min-w-0 flex-wrap items-center gap-2 text-sm text-[var(--muted-foreground)]">
      {showPhoto ? (
        <UserAvatar
          url={photoUrl}
          name={name}
          className="h-9 w-9 shrink-0 text-[36px] leading-none"
        />
      ) : null}
      <span className="min-w-0">
        <span className="font-medium text-[var(--muted)]">{name}</span>
        {publishedLabel ? (
          <span className="text-[var(--muted-foreground)]">
            {" "}
            · {publishedLabel}
          </span>
        ) : null}
      </span>
    </p>
  );
}