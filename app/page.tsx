import HomePage from "@/components/HomePage";
import { getAllPosts } from "@/lib/posts";
import "katex/dist/katex.min.css";
import "./writing/writing.css";

export default function Page() {
  return <HomePage latest={getAllPosts()[0] ?? null} />;
}
