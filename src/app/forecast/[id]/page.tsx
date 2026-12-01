import { Suspense } from "react";
import { Spinner } from "@/components/states";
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
      <Spinner label="예보를 불러오고 있어요" />
    </div>
  );
}
