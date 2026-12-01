import HiddenList from "./HiddenList";

export const metadata = { title: "숨긴 공지" };

export default function HiddenNoticesPage() {
  return (
    <section className="px-5 pt-1 lg:contents">
      <HiddenList />
    </section>
  );
}
