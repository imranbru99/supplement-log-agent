import { ADVICE } from "@/lib/advice";

export function Disclaimer() {
  return (
    <aside className="disclaimer">
      <p>
        <strong>Not a product or amount guide.</strong> Bottle List stores supplement names you already take and a taken or skipped
        mark for a day. It does not suggest an amount, a product, or a schedule. {ADVICE}
      </p>
    </aside>
  );
}
