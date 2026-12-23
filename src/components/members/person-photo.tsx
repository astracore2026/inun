import Image from "next/image";

import { personInitials } from "@/data/people";

type PersonPhotoProps = {
  name: string;
  photo: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export function PersonPhoto({
  name,
  photo,
  className,
  sizes,
  priority = false,
}: PersonPhotoProps) {
  if (!photo) {
    return (
      <span className={`person-photo-empty ${className ?? ""}`.trim()} aria-hidden="true">
        {personInitials(name)}
      </span>
    );
  }

  return (
    <Image
      className={className}
      src={photo}
      alt={name}
      fill
      sizes={sizes ?? "(max-width: 980px) 50vw, 240px"}
      priority={priority}
    />
  );
}
