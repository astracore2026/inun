type TimelineItem = {
  title: string;
  text: string;
};

type TimelineProps = {
  items: TimelineItem[];
};

export function Timeline({ items }: TimelineProps) {
  return (
    <div className="timeline">
      {items.map((item) => (
        <article key={item.title}>
          <b>{item.title}</b>
          <p>{item.text}</p>
        </article>
      ))}
    </div>
  );
}
