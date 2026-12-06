import { faqs } from "@/data/content";
export function FAQ() {
  return (
    <div className="faq-list">
      {faqs.map((f) => (
        <details key={f.q}>
          <summary>
            {f.q}
            <span aria-hidden="true">+</span>
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
