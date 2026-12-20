import SectionHeading from "../components/SectionHeading";

export default function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container">
        <SectionHeading id="about-title" index="01" label="About" title="Beyond the Ordinary." />
        <div className="glass-card">
          <p>
            I am a Software Engineering undergraduate passionate about building useful
            digital products and exploring the technology behind them.
          </p>
        </div>
      </div>
    </section>
  );
}