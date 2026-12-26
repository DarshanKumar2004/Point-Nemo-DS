import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { POLICIES } from "@/data/policies";
import PageNotFound from "@/pages/PageNotFound";

export default function PolicyPage() {
  const { policy } = useParams();
  const data = POLICIES[policy] || (policy === "returns" ? POLICIES.guarantee : null);
  useEffect(() => { if (data) document.title = `${data.title} | Point Nemo`; }, [data]);
  if (!data) return <PageNotFound />;
  return (
    <>
      <section className="band blush page-head"><div className="wrap narrow"><h1>{data.title}</h1><p className="lede">{data.intro}</p></div></section>
      <section className="band"><div className="wrap narrow prose">
        {data.sections.map((s) => (
          <div key={s.heading} id={s.id}><h2>{s.heading}</h2>{s.body.map((p) => <p key={p}>{p}</p>)}</div>
        ))}
        <p>Need a hand? <Link to="/contact">Send us a message</Link>.</p>
      </div></section>
    </>
  );
}
