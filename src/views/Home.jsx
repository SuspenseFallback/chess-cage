import "../css/views/Home.css";

import { useEffect } from "react";

import Animation from "../components/Animation";
import { getSession } from "../supabase/supabase";
import { useNavigate } from "react-router-dom";

const FEATURES = [
  {
    icon: "pi pi-ban",
    title: "Completely free",
    body: "All of our products are 100% free and anyone can use them.",
  },
  {
    icon: "pi pi-bookmark",
    title: "Tutorials on how to play chess",
    body: "We offer hundreds of lessons ranging from the basics of chess to advanced tactics.",
  },
  {
    icon: "pi pi-users",
    title: "Play with friends",
    body: "Play with all your friends and share your games with others!",
  },
];

const Home = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Home";
  }, []);

  useEffect(() => {
    getSession((data, err) => {
      if (err) console.error(err);

      if (data.session) {
        navigate("dashboard");
      }
    });
  }, [navigate]);

  return (
    <main className="home">
      <section className="hero">
        <div className="hero-text">
          <h1 className="hero-title">
            Learn and play chess <span className="emp">for free.</span>
          </h1>
          <p className="hero-subtitle">Sign up to play your first game.</p>
          <div className="hero-actions">
            <button
              className="btn btn-primary"
              onClick={() => navigate("signup")}
            >
              Sign up
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => navigate("login")}
            >
              Log in
            </button>
          </div>
        </div>
        <div className="hero-board">
          <Animation />
        </div>
      </section>

      <section className="features">
        <div className="features-grid">
          {FEATURES.map((feature) => (
            <div className="feature-card" key={feature.title}>
              <span className="feature-icon">
                <i className={feature.icon}></i>
              </span>
              <div className="feature-title">{feature.title}</div>
              <span className="feature-body">{feature.body}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="closing">
        <h2 className="closing-title">
          All-in-1 solution <span className="emp">to play chess</span>
        </h2>
      </section>
    </main>
  );
};

export default Home;
