import SectionHeading from "../components/SectionHeading";

export default function Education() {
  return (
    <section id="education" className="section" aria-labelledby="education-title">
      <div className="container">
        <SectionHeading
          id="education-title"
          index="04"
          label="Education"
          title="My Academic Journey."
        />
      </div>
    </section>
  );
}