import Image from "next/image";
import type { LucideIcon } from "lucide-react";

export default function AdminSectionHeader({
  title, icon: Icon, description, photo, children,
}: {
  title: string;
  icon: LucideIcon;
  description?: string;
  photo?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="admin-section-header" data-photo={Boolean(photo)}>
      {photo && (
        <span className="admin-section-photo" aria-hidden="true">
          <Image src={photo} alt="" fill loading="eager" sizes="(max-width: 767px) 60vw, 650px" className="object-cover" />
        </span>
      )}
      <div className="admin-section-heading">
        <span className="admin-section-icon"><Icon size={22} aria-hidden="true" /></span>
        <div className="min-w-0">
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
      </div>
      {children && <div className="admin-section-actions">{children}</div>}
    </header>
  );
}
