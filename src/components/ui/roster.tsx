import Link from "next/link";

export type RosterItem = {
  href: string;
  name: string;
  note: string;
};

type RosterProps = {
  items: RosterItem[];
};

export function Roster({ items }: RosterProps) {
  return (
    <div className="roster">
      {items.map((item) => (
        <article key={item.href}>
          <h3>
            <Link href={item.href}>{item.name}</Link>
          </h3>
          <p className="muted">{item.note}</p>
        </article>
      ))}
    </div>
  );
}
