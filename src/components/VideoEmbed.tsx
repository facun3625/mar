import { toEmbedUrl } from "@/lib/video";

export default function VideoEmbed({ url }: { url: string }) {
  const src = toEmbedUrl(url);
  if (!src) return null;
  return (
    <div className="aspect-video w-full bg-black">
      <iframe
        src={src}
        title="Video"
        loading="lazy"
        className="h-full w-full"
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
      />
    </div>
  );
}
