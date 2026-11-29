import { Suspense } from "react";
import { Spinner } from "@/components/states";
import { PageHeader } from "@/components/ui";
import ReadingView from "./ReadingView";

export const metadata = { title: "AI가 읽은 과정" };

export const generateStaticParams = () => [{ id: "1" }];

export default function ReadingPage({ params }: PageProps<"/notices/[id]/reading">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-content">
          <PageHeader title="AI가 읽은 과정" />
          <Spinner label="공지를 불러오고 있어요" />
        </div>
      }
    >
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/notices/[id]/reading">, "params">) {
  const { id } = await params;
  return <ReadingView key={id} id={Number(id)} />;
}
