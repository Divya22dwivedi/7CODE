import { useParams } from 'react-router';
import DSAHomepage from "./DSAHomepage";
import MCQHomepage from "./MCQHomepage";

export default function SolvePage() {
  const { categoryId } = useParams();

  // 1️⃣ Render specialized DSA Engine Homepage
  if (categoryId === 'dsa') {
    return <DSAHomepage />;
  }

  // 2️⃣ Render the generic MCQ Topic Homepage for all other engineering sectors
  return <MCQHomepage categoryId={categoryId} />;
}