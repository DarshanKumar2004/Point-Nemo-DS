import { useEffect } from "react";
import { Link } from "react-router-dom";

export default function PageNotFound() {
  useEffect(() => { document.title = "Page not found | Point Nemo"; }, []);
  return (
    <section className="band blush page-head tall"><div className="wrap narrow">
      <h1>This page isn't here.</h1>
      <p className="lede">The link may be old or mistyped. The trimmer is on the front page.</p>
      <Link to="/" className="btn">See the trimmer</Link>
    </div></section>
  );
}
