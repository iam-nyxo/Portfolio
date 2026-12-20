export default function SectionHeading({ id, index, label, title, description }) {
  return (
    <header className="section-heading">
      <p className="section-heading__eyebrow">
        {index} / {label}
      </p>
      <h2 id={id} className="section-heading__title">
        {title}
      </h2>
      {description && <p className="section-heading__description">{description}</p>}
    </header>
  );
}