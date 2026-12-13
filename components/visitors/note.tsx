"use client";

import { cn } from "@/lib/utils";
import styles from "./visitors.module.css";
import Image from "next/image";
import Drag from "./drag";
import React, { useMemo } from "react";
import { motion } from "motion/react";
import { sanitizeSignature } from "@/lib/guestbook-signature";

const Note = React.memo(
  ({
    name,
    content,
    signature,
    initialX,
    initialY,
    seed,
  }: {
    name: string;
    content: string;
    signature: string;
    initialX?: number;
    initialY?: number;
    seed?: string;
  }) => {
    const safeSignature = useMemo(
      () => sanitizeSignature(signature),
      [signature]
    );

    return (
      <Drag
        className={cn("z-10 max-w-[200px]")}
        initialX={initialX}
        initialY={initialY}
        seed={seed}
      >
        <motion.div
          initial={{ opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className={cn(
            "bg-gray-1 text-gray-12 w-fit max-w-[165px] scale-75! px-1.5 pt-1.5 pb-2 transition-shadow duration-300 ease-out hover:shadow-md note-item",
            styles.note
          )}
        >
          {safeSignature ? (
            <div
              className={cn(
                "border border-gray-6 bg-gray-3 rounded-[4px] flex items-center justify-center overflow-hidden relative"
              )}
            >
              <div
                className="object-contain z-10"
                // biome-ignore lint/security/noDangerouslySetInnerHtml: rebuilt from path data by sanitizeSignature
                dangerouslySetInnerHTML={{ __html: safeSignature }}
              />
              <Image
                src="/images/33.jpeg"
                className="absolute object-cover"
                fill
                priority
                sizes="165px"
                draggable={false}
                quality={25}
                alt=""
              />
            </div>
          ) : null}
          <div className="w-full text-sm break-words mt-1.5">
            <span className="text-gray-11 text-[14px] mr-1 font-semibold">
              {name}
            </span>
            <div className="text-[16px] font-medium leading-tight">
              {content}
            </div>
          </div>
        </motion.div>
      </Drag>
    );
  }
);

export default Note;
