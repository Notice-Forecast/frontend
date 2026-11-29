import DismissedList from "./DismissedList";

export const metadata = { title: "정리한 공지" };

export default function DismissedNoticesPage() {
  return (
    <section className="px-5 pt-1">
      <DismissedList />
    </section>
  );
}
