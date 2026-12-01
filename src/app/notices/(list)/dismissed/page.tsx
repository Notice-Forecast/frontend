import DismissedList from "./DismissedList";

export const metadata = { title: "정리한 공지" };

export default function DismissedNoticesPage() {
  return (
    <section className="px-5 pt-1 lg:min-h-0 lg:overflow-y-auto lg:pt-3 lg:pb-10 lg:[grid-area:2/1/4/3]">
      <div className="lg:mx-auto lg:max-w-180">
        <DismissedList />
      </div>
    </section>
  );
}
