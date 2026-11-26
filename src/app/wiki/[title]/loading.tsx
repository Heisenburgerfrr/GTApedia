import { GtaLoadingScreen } from "@/components/GtaLoadingScreen";

export default function WikiArticleLoading() {
  return (
    <GtaLoadingScreen
      headline="Opening Article..."
      subline="Pulling live data from Wikipedia"
    />
  );
}
