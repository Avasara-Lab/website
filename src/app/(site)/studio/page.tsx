import { StudioHome } from "@/components/studio/home-page";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Avasara Lab Studio",
  description:
    "Avasara Lab Studio is the product lab hub: projects, the four-stage lab loop, Lab Notes, and launch updates.",
  path: "/studio",
});

export default function StudioPage() {
  return <StudioHome />;
}
