import TabBar from "@/components/TabBar";
import { WeatherDefs } from "@/components/WeatherIcon";
import ListHeader from "./ListHeader";
import NoticesProvider from "./NoticesProvider";

export default function NoticesLayout({ children }: LayoutProps<"/notices">) {
  return (
    <main className="mx-auto max-w-content pb-32">
      <WeatherDefs />
      <NoticesProvider>
        <ListHeader />
        {children}
      </NoticesProvider>
      <TabBar current="notices" />
    </main>
  );
}
