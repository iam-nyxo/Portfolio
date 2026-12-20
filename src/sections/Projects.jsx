import SectionHeading from "../components/SectionHeading";

export default function Projects() {
  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <div className="container">
        <SectionHeading
          id="projects-title"
          index="03"
          label="Projects"
          title="Featured Projects"
          description="A collection of my development projects, experiments and ideas. Built with passion, crafted for impact."
        />
      </div>
    </section>
  );
}