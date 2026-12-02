import Link from "next/link";
import { Arrow, Sheet } from "@/components/Drawing";
import { SiteHeader } from "@/components/SiteHeader";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="grid-12 min-h-[80svh] content-center gap-y-8 py-24">
        <div className="col-span-12 md:col-span-4">
          <Sheet code="404" title="Not on this sheet" />
        </div>
        <div className="col-span-12 md:col-span-8">
          <h1 className="text-h2">This drawing isn’t in the set.</h1>
          <Link href="/" className="btn mt-10">
            Back to the studio <Arrow />
          </Link>
        </div>
      </main>
    </>
  );
}
