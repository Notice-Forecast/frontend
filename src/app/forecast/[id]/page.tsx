import { Suspense } from "react";
import { ForecastDetailSkeleton } from "@/components/states";
import { PageHeader } from "@/components/ui";
import ForecastView from "./ForecastView";

export const metadata = { title: "예보" };

export const generateStaticParams = () => [{ id: "1" }];

export default function ForecastPage({ params }: PageProps<"/forecast/[id]">) {
  return (
    <Suspense fallback={<Fallback />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/forecast/[id]">, "params">) {
  const { id } = await params;
  return <ForecastView key={id} id={Number(id)} />;
}

function Fallback() {
  return (
    <div className="mx-auto max-w-content">
      <PageHeader title="예보" back="/forecast" />
      <ForecastDetailSkeleton />
    </div>
  );
}
