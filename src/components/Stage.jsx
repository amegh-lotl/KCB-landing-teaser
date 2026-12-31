import kuka from "../assets/kuka.png";
import arterio from "../assets/arterio.png";
import wide from "../assets/wide.jpg";
import WhatsAppButton from "./WhatsAppButton.jsx";

// The opening shot: dark room, two doors that swing open in 3D, then the red launch message.
export default function Stage() {
  return (
    <section className="stage" aria-label="The launch">
      <div className="pin">
        <div className="logos">
          <img src={kuka} alt="KUKA HOME" />
          <img src={arterio} alt="Arterio" />
        </div>
        <div className="room">
          <img src={wide} alt="A man stands in a dark room, facing a tall line of red light" />
        </div>

        <div className="hero">
          <h1>
            <span className="ln"><span>Be the first</span></span>
            <span className="ln"><span><em>to know.</em></span></span>
          </h1>
          <p className="claim">Something new from KUKA HOME. For the first time in India, by Arterio.</p>
          <WhatsAppButton />
          <p className="cue"><i></i>Scroll to open the door</p>
        </div>

        <div className="set" aria-hidden="true">
          <canvas className="gl"></canvas>
          <canvas className="dust"></canvas>
        </div>
        <div className="guess">
          <h2>Can you guess <em>what it is?</em></h2>
          <p>Hint: it is not a sofa.</p>
        </div>

        <div className="glare"></div>
        <div className="redroom"></div>
        <div className="reveal">
          <h2>
            <span className="ln"><span>For the first</span></span>
            <span className="ln"><span><em>time in India,</em></span></span>
          </h2>
          <p className="by">by <img src={arterio} alt="Arterio" /></p>
          <p className="txt">You have seen a little. Get the rest on launch day.</p>
          <WhatsAppButton />
        </div>
      </div>
    </section>
  );
}
