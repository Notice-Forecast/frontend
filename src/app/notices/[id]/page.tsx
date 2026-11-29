import { Suspense } from "react";
import { Spinner } from "@/components/states";
import { PageHeader } from "@/components/ui";
import { noticeDetails } from "@/lib/mock";
import NoticeView from "./NoticeView";

export const metadata = { title: "공지" };

export const generateStaticParams = () => noticeDetails.map(({ id }) => ({ id: String(id) }));

export default function NoticePage({ params }: PageProps<"/notices/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-content">
          <PageHeader title="공지" back="/notices" />
          <Spinner label="공지를 불러오고 있어요" />
        </div>
      }
    >
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/notices/[id]">, "params">) {
  const { id } = await params;
  return <NoticeView key={id} id={Number(id)} />;
}
