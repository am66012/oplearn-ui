/**
 * Site-wide facts used by the UI, the SEO tags and the build-time prerender.
 * Keep this file free of React/JSX so the prerender script can import it in Node.
 */
export const SITE = {
  name: "OPlearn",
  url: "https://onpointlearn.com",
  image: "/og-image.png",
  tagline: "Learn AI/ML and data analytics by doing",
  description:
    "Free interactive AI/ML and data analyst courses. Learn Python, SQL, statistics and machine learning with code that runs in your browser and graded exercises.",
  twitter: null, // e.g. "@oplearn" once the account exists
};

export const FAQ = [
  { q: "Do I need to install anything?", a: "No. Code runs in your browser using a WebAssembly build of Python. Libraries like NumPy, pandas and scikit-learn download automatically the first time a lesson uses them, then they're cached." },
  { q: "Is OPlearn free?", a: "Yes. The first module of every path is open without an account, and a free account unlocks the rest of the path and saves your progress across devices." },
  { q: "Can I try it before signing up?", a: "Yes. The first module of every live path is open to everyone. Create an account to unlock the rest of the path and save your progress." },
  { q: "What happens to my progress if I don't sign in?", a: "Guest progress lives only in the current browser tab and is lost when you close it. Sign in and it's saved to your account — anything you did as a guest is carried over." },
  { q: "Which learning paths are available?", a: "The AI/ML Engineer and Data Analyst paths are live and growing. MERN Stack Developer and DevOps Engineer paths are being prepared." },
  { q: "Who is this for?", a: "Developers and career-switchers preparing for technical roles — for example, an experienced web developer moving into ML engineering — who want structure, practice and interview readiness in one place." },
];
