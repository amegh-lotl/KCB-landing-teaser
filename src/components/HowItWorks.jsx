const STEPS = [
  ["Tap the button", "WhatsApp opens with a message ready for you."],
  ["Press send", "That is all. There is no form to fill."],
  ["Know it first", "We message you on WhatsApp when it launches."],
];

export default function HowItWorks() {
  return (
    <section className="how">
      <h2>Get the launch news <em>on your WhatsApp.</em></h2>
      <ol className="steps">
        {STEPS.map(([title, text], i) => (
          <li key={title}>
            <i>{i + 1}</i>
            <b>{title}</b>
            <span>{text}</span>
            <div className="flap"></div>
          </li>
        ))}
      </ol>
    </section>
  );
}
