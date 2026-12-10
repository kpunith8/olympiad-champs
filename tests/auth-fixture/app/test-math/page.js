import { LessonMarkdown } from "../../../../src/components/lesson-markdown";
import "katex/dist/katex.min.css";
import "../../../../src/app/learn/learning.css";

export default function MathFixture() {
  return <main className="learn-main"><article className="learn-lesson"><LessonMarkdown content={'Inline $x^2$\n\n$$\n\\frac{1}{2} + \\frac{2}{3} + 1234 + 5678 + 9012 + 3456 + 7890 + 1234 + 5678 + 9012 + 3456\n$$\n\n<script>window.__unsafeMathHtml = true</script>'} /></article></main>;
}
