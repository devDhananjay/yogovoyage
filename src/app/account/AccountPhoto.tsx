"use client";

import Image from "next/image";
import { Mountain } from "lucide-react";
import { useState } from "react";
import { isEditorialImage } from "@/lib/site-editorial";
import { cn } from "@/lib/utils";
import styles from "./account.module.css";

export default function AccountPhoto({ source, className, sizes, priority }: {
  source: string | null;
  className?: string;
  sizes: string;
  priority?: boolean;
}) {
  const [brokenSource, setBrokenSource] = useState<string>();
  const showPhoto = source && source !== brokenSource && isEditorialImage(source);

  return (
    <div className={cn(styles.photo, className)} aria-hidden="true">
      {showPhoto ? (
        <Image src={source} alt="" fill sizes={sizes} preload={priority} onError={() => setBrokenSource(source)} />
      ) : (
        <Mountain size={28} />
      )}
    </div>
  );
}
