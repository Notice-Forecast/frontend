import DismissedList from "./DismissedList";

export const metadata = { title: "관심 없음" };

export default function DismissedNoticesPage() {
  return (
    <section className="px-5 pt-1">
      <DismissedList />
    </section>
  );
}
