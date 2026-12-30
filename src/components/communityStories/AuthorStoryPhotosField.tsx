"use client";

import Image from "next/image";

import { CommunityStoryPhotoUploadField } from "@/components/communityStories/CommunityStoryPhotoUploadField";
import type { AuthorStoryPhotoRow } from "@/domains/communityStories/authorEditContent";
import {
  communityStoryRejectedSurfaceClass,
  communityStoryRejectedTextClass,
} from "@/domains/communityStories/communityStorySurfaces";
import { postMediaSrc } from "@/lib/postMediaSrc";
import { portalImageShouldUnoptimize } from "@/lib/portalImageSrc";

export function AuthorStoryPhotosField({
  photos,
  onRemove,
  uploading,
  maxPhotos,
  onPickFiles,
}: {
  photos: AuthorStoryPhotoRow[];
  onRemove: (src: string) => void;
  uploading: boolean;
  maxPhotos: number;
  onPickFiles: (files: FileList | null) => void;
}) {
  const rejectedCount = photos.filter((photo) => photo.rejected).length;

  const acceptedUrls = photos
    .filter((photo) => !photo.rejected)
    .map((photo) => photo.src);
  const rejectedPhotos = photos.filter((photo) => photo.rejected);

  return (
    <div className="flex flex-col gap-4">
      {rejectedCount > 0 ? (
        <p className={`text-sm font-medium ${communityStoryRejectedTextClass}`}>
          {rejectedCount} foto{rejectedCount === 1 ? "" : "s"} precisa
          {rejectedCount === 1 ? "" : "m"} de ajuste. Veja o motivo abaixo,
          substitua ou remova e envie novas se necessário.
        </p>
      ) : null}
      {rejectedPhotos.length > 0 ? (
        <ul className="flex flex-col gap-3" aria-label="Fotos com ajuste pedido">
          {rejectedPhotos.map((photo) => (
            <AuthorStoryPhotoCard
              key={photo.src}
              photo={photo}
              onRemove={() => onRemove(photo.src)}
            />
          ))}
        </ul>
      ) : null}
      <CommunityStoryPhotoUploadField
        inputId="story-photos-edit"
        photoUrls={acceptedUrls}
        attachedCount={photos.length}
        uploading={uploading}
        maxPhotos={maxPhotos}
        onPickFiles={onPickFiles}
        onRemove={onRemove}
      />
    </div>
  );
}

function AuthorStoryPhotoCard({
  photo,
  onRemove,
}: {
  photo: AuthorStoryPhotoRow;
  onRemove: () => void;
}) {
  const src = postMediaSrc(photo.src);
  const unoptimized = portalImageShouldUnoptimize(src);

  return (
    <li
      className={`p-3 ${
        photo.rejected
          ? communityStoryRejectedSurfaceClass
          : "rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div
          className={`relative mx-auto aspect-[4/3] w-full max-w-[200px] overflow-hidden rounded-xl bg-[var(--card)] sm:mx-0 ${
            photo.rejected ? "ring-2 ring-[#f87171] dark:ring-[var(--destructive)]" : ""
          }`}
        >
          <Image
            src={src}
            alt={photo.alt}
            fill
            className="object-contain"
            sizes="200px"
            unoptimized={unoptimized}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          {photo.rejected ? (
            <>
              <p className={`text-sm font-medium ${communityStoryRejectedTextClass}`}>
                Foto não aprovada na curadoria
              </p>
              {photo.rejectionReason ? (
                <p className="text-sm text-[var(--foreground)]">
                  <span className="font-medium">Motivo:</span>{" "}
                  {photo.rejectionReason}
                </p>
              ) : null}
            </>
          ) : (
            <p className="text-sm text-[var(--muted)]">Foto mantida no relato</p>
          )}
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center self-start rounded-xl border border-[var(--border)] px-4 text-sm font-medium"
            onClick={onRemove}
          >
            Remover foto
          </button>
        </div>
      </div>
    </li>
  );
}