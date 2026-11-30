import PcHeader from "@/components/PcHeader";
import { WeatherDefs } from "@/components/WeatherIcon";
import ListHeader from "./ListHeader";
import NoticesProvider from "./NoticesProvider";

export default function NoticesLayout({ children }: LayoutProps<"/notices">) {
  return (
    <main className="mx-auto max-w-content pb-32 lg:flex lg:h-dvh lg:max-w-none lg:flex-col lg:pb-0">
      <WeatherDefs />
      <PcHeader />
      <div className="lg:mx-auto lg:grid lg:min-h-0 lg:w-full lg:max-w-[min(75rem,calc(100%-4rem))] lg:flex-1 lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)] lg:grid-rows-[auto_auto_minmax(0,1fr)] lg:[grid-template-areas:'head_detail'_'chips_detail'_'list_detail']">
        <NoticesProvider>
          <ListHeader />
          {children}
        </NoticesProvider>
      </div>
    </main>
  );
}
