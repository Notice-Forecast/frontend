import RequireProfile from "@/components/RequireProfile";
import HomeScreen from "@/components/home/HomeScreen";
import { briefings } from "@/lib/mock";

export default function Home() {
  return (
    <RequireProfile>
      <HomeScreen briefing={briefings.storm} />
    </RequireProfile>
  );
}
