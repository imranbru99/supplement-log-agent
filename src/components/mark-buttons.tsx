import { todayKey } from "@/lib/format";
import { clearMark, saveMark } from "@/server/bottle-actions";

export function MarkButtons({
  bottleId,
  day,
  back,
  current,
}: {
  bottleId: string;
  day: string;
  back: string;
  current?: string;
}) {
  return (
    <div className="mark-row">
      <form action={saveMark}>
        <input type="hidden" name="bottleId" value={bottleId} />
        <input type="hidden" name="day" value={day} />
        <input type="hidden" name="status" value="taken" />
        <input type="hidden" name="back" value={back} />
        <button className={current === "taken" ? "btn" : "btn btn-ghost"} type="submit">
          Taken
        </button>
      </form>
      <form action={saveMark}>
        <input type="hidden" name="bottleId" value={bottleId} />
        <input type="hidden" name="day" value={day} />
        <input type="hidden" name="status" value="skipped" />
        <input type="hidden" name="back" value={back} />
        <button className={current === "skipped" ? "btn btn-skip" : "btn btn-ghost"} type="submit">
          Skipped
        </button>
      </form>
      {current ? (
        <form action={clearMark}>
          <input type="hidden" name="bottleId" value={bottleId} />
          <input type="hidden" name="day" value={day} />
          <input type="hidden" name="back" value={back} />
          <button className="btn btn-ghost" type="submit">
            Clear
          </button>
        </form>
      ) : null}
    </div>
  );
}

export function MarkNoteForm({
  bottles,
  back,
  day,
}: {
  bottles: { id: string; name: string }[];
  back: string;
  day: string;
}) {
  if (!bottles.length) return <p>Add a bottle name before marking a day.</p>;
  return (
    <form className="fields" action={saveMark}>
      <input type="hidden" name="back" value={back} />
      <label>
        Bottle
        <select name="bottleId" defaultValue={bottles[0]?.id}>
          {bottles.map((bottle) => (
            <option key={bottle.id} value={bottle.id}>
              {bottle.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Day
        <input type="date" name="day" defaultValue={day} max={todayKey()} required />
      </label>
      <label>
        Mark
        <select name="status" defaultValue="taken">
          <option value="taken">Taken</option>
          <option value="skipped">Skipped</option>
        </select>
      </label>
      <label>
        Note
        <input name="note" maxLength={300} placeholder="Optional. Where it was, not an amount." />
      </label>
      <button className="btn" type="submit">
        Save mark
      </button>
    </form>
  );
}
