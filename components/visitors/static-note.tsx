import Image from "next/image";
import { sanitizeSignature } from "@/lib/guestbook-signature";

export default function StaticNote({
  name,
  content,
  signature,
}: {
  name: string;
  content: string;
  signature: string | null;
}) {
  const safeSignature = sanitizeSignature(signature);

  return (
    <div className="h-full w-full rounded-lg border border-black/10 bg-gray-1 px-2.5 pt-2.5 pb-3 text-gray-12 shadow-sm transition-shadow duration-300 ease-out hover:shadow-md">
      {safeSignature ? (
        <div className="relative flex items-center justify-center overflow-hidden rounded-[4px] border border-gray-6 bg-gray-3">
          <div
            className="z-10 object-contain"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: rebuilt from path data by sanitizeSignature
            dangerouslySetInnerHTML={{ __html: safeSignature }}
          />
          <Image
            src="/images/33.jpeg"
            className="absolute object-cover"
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            draggable={false}
            quality={25}
            alt=""
          />
        </div>
      ) : null}
      <div className="mt-1.5 w-full text-sm break-words">
        <span className="mr-1 text-[14px] font-semibold text-gray-11">
          {name}
        </span>
        <div className="text-[16px] leading-tight font-medium">{content}</div>
      </div>
    </div>
  );
}
