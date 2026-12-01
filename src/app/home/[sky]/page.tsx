import { Suspense } from "react";
import { notFound } from "next/navigation";
import HomeScreen from "@/components/home/HomeScreen";
import { briefings } from "@/lib/mock";

export const generateStaticParams = () => Object.keys(briefings).map((sky) => ({ sky }));

export default function HomePreview({ params }: PageProps<"/home/[sky]">) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/home/[sky]">, "params">) {
  const { sky } = await params;
  if (!Object.hasOwn(briefings, sky)) notFound();
  return <HomeScreen briefing={briefings[sky as keyof typeof briefings]} />;
}
