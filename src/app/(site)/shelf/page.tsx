import { AdviceLine, PageIntro } from "@/components/bits";

export const metadata = { title: "Shelf" };

export default function ShelfPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Shelf"
        title="A bottle is a name you already have."
        lede="The shelf is the list. Each row is one container you chose to write down."
      />
      <p>
        The name is the words on the container. The place is where you keep it, such as a cupboard or a travel pouch. The
        note is for you, so two similar containers stay distinct. None of those fields is an amount.
      </p>
      <p>Turn a bottle inactive when it leaves the day board. Past marks stay in history until you delete the row.</p>
      <AdviceLine />
    </article>
  );
}
