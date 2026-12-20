import SectionHeading from "../components/SectionHeading";

export default function Contact() {
  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="container">
        <SectionHeading
          id="contact-title"
          index="07"
          label="Contact"
          title="Let's Build Something Extraordinary."
        />
        <div className="glass-card">
          <p>Have an idea or opportunity? Let's build something meaningful.</p>
        </div>
      </div>
    </section>
  );
}