import type { ReactNode } from "react";
import Breadcrumbs, { type Crumb } from "@/components/Breadcrumbs";
import AdminTabs from "@/components/admin/AdminTabs";
import { drupalAdminUrl } from "@/lib/admin";

/** Top of every Admin Dashboard page: breadcrumbs, the section tabs, then the page. */
export default function AdminFrame({ trail, children }: { trail: Crumb[]; children: ReactNode }) {
  return (
    <>
      <div className="breadcrumps -mt-4">
        <Breadcrumbs trail={trail} />
      </div>
      <div className="mt-8">
        <AdminTabs drupalUrl={drupalAdminUrl()} />
      </div>
      <div className="mt-8 md:mt-10 flex min-w-0 flex-col">{children}</div>
    </>
  );
}
