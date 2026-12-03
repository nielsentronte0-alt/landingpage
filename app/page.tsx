import { preload } from "react-dom";
import { HomeShell } from "@/components/HomeShell";
import { VILLA_POSTER } from "@/lib/villa.generated";

export default function HomePage() {
  // The flat cut-out: one file that makes the first paint complete.
  preload(VILLA_POSTER, { as: "image", fetchPriority: "high", type: "image/webp" });

  return <HomeShell />;
}
