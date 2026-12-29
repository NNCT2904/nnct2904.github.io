import React from "react";
import { translate } from "@docusaurus/Translate";
import Layout from "@theme/Layout";
import HoSo from "../components/HoSo";

export default function Resume() {
  const heading = translate({ id: "resume.heading", message: "Academic" });
  const stamp = translate({ id: "resume.stamp", message: "Résumé" });
  return (
    <Layout
      title={`${heading} ${stamp}`}
      description={translate({
        id: "resume.description",
        message: "Explore Thanh (Alex) Nguyen’s education, work history, publications and research projects, or download the academic CV in English or Vietnamese.",
      })}
    >
      <HoSo heading={heading} stamp={stamp} />
    </Layout>
  );
}
