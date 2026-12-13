import GameLayout from "../../layouts/GameLayout";
import MainActions from "../../components/battleArena/MainActions";
import PageTransition from "../../components/battleArena/PageTransition";

export default function Dashboard() {
  return (
    <PageTransition>
      <GameLayout>
        <MainActions />
      </GameLayout>
    </PageTransition>
  );
}
