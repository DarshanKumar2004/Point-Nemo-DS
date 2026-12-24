import { useEffect } from "react";
import { Link } from "react-router-dom";
import { PRODUCT_PATH } from "@/data/trimmer";

export default function About() {
  useEffect(() => { document.title = "About Point Nemo"; }, []);
  return (
    <>
      <section className="band blush page-head"><div className="wrap narrow">
        <h1>A very small shop, on purpose</h1>
        <p className="lede">Point Nemo sells one thing at a time, so the page can tell you everything about it, including what it won't do.</p>
      </div></section>
      <section className="band"><div className="wrap narrow prose">
        <h2>The name</h2>
        <p>Point Nemo is the spot in the ocean that's farthest from any land. It seemed right for a shop that keeps away from the crowd.</p>
        <h2>How an order works</h2>
        <p>You pay at our secure checkout. Your order goes to our supplier, who packs it and ships it to you with tracking. If it isn't right, tell us within 30 days of delivery and we'll refund you.</p>
        <p><Link to={PRODUCT_PATH}>See the trimmer</Link> or <Link to="/contact">send us a message</Link>.</p>
      </div></section>
    </>
  );
}
