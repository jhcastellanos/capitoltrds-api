import Header from "@/components/Header";
import TradesFeed from "@/components/TradesFeed";

export default function Home() {
  return (
    <div className="px-4">
      <Header
        title="Capitol Trades"
        subtitle="Operaciones bursátiles del Congreso de EE.UU."
      />
      <TradesFeed />
    </div>
  );
}
