import { hydrate } from "../hydrate.js";
import { CaseStudyPage } from "../case-study.jsx";
import { CASES } from "../cases/index.js";

hydrate((slug) => <CaseStudyPage slug={slug} data={CASES[slug]} />);
