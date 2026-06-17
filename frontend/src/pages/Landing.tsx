import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, TrendingUp, Target, Sparkles, Shield, Flame, Star, Mail, BarChart2, LineChart, Check } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import HeroVideoBackground from '../components/HeroVideoBackground';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { user, loading } = useAuth();

  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="brand">
          <BrandLogo size={26} /> FinWise
        </div>
        <div className="landing-nav-links">
          {loading ? null : user ? (
            <Link to="/dashboard" className="landing-profile-link">
              <span className="landing-profile-avatar">{user.name.charAt(0).toUpperCase()}</span>
              <span className="landing-profile-name">{user.name.split(' ')[0]}</span>
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">Login</Link>
              <Link to="/register" className="btn btn-primary">Sign up</Link>
            </>
          )}
        </div>
      </nav>

      <section className="hero-banner">
        <HeroVideoBackground />
        <div className="hero-banner-content">
          <section className="hero">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1>Take control of your money,<br /><span className="text-green">one step at a time</span></h1>
          <p>Track income & expenses, set budgets, crush your goals, and get friendly AI guidance — all in one beautiful app.</p>
          <Link to="/register" className="btn btn-primary btn-lg">
            Start for free <ArrowRight size={20} />
          </Link>
        </motion.div>
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          <div className="hero-card">
            <div className="hero-stat"><span>Income</span><strong>11,500 MAD</strong></div>
            <div className="hero-stat"><span>Expenses</span><strong>5,560 MAD</strong></div>
            <div className="hero-stat green"><span>Balance</span><strong>5,940 MAD</strong></div>
            <div className="hero-streak">
              <Flame size={16} /> 5-day streak · <Star size={16} /> 120 XP
            </div>
          </div>
        </motion.div>
          </section>
        </div>
      </section>

      <section className="features">
        {[
          { icon: TrendingUp, title: 'Track Everything', desc: 'Log income and expenses with categories. See where your money goes instantly.' },
          { icon: Target, title: 'Crush Your Goals', desc: 'Set savings targets and watch your progress with motivating visual indicators.' },
          { icon: Sparkles, title: 'AI Assistant', desc: 'Get personalized savings tips and beginner-friendly investment ideas.' },
          { icon: Shield, title: 'Stay on Budget', desc: 'Set monthly limits per category and get alerts before you overspend.' },
          { icon: BarChart2, title: 'Smart Insights', desc: 'Visualize spending patterns with clear charts and actionable breakdowns.' },
          { icon: LineChart, title: 'Grow Your Money', desc: 'Explore beginner-friendly investment ideas and track your portfolio progress.' },
        ].map((f, i) => (
          <motion.div
            key={f.title}
            className="feature-card"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            viewport={{ once: true }}
          >
            <div className="feature-icon">
              <f.icon size={28} strokeWidth={2} />
            </div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </motion.div>
        ))}
      </section>

      <section id="about" className="about-section">
        <h2 className="about-section-title">About us</h2>
        <div className="about-inner">
          <motion.div
            className="about-image-wrap"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <img
              src="/images/about-us.jpg"
              alt="FinWise team helping users manage personal finances"
              className="about-image"
            />
            <div className="about-image-badge">
              <strong>Built for learners</strong>
              <span>Clear, friendly financial guidance</span>
            </div>
          </motion.div>

          <motion.div
            className="about-content"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2>Your trusted partner in personal finance</h2>
            <p>
              FinWise is an educational personal finance platform designed to help you understand,
              organize, and improve your money habits — without the complexity of traditional banking tools.
            </p>
            <p>
              We combine intuitive tracking, smart budgeting, goal planning, and an AI assistant to give
              beginners and everyday savers a clear path toward financial confidence. Our mission is simple:
              make managing money feel approachable, motivating, and within reach for everyone.
            </p>
            <ul className="about-highlights">
              {[
                'All-in-one dashboard for income, expenses, and budgets',
                'Goal tracking with visual progress and helpful reminders',
                'AI-powered tips tailored to your financial journey',
                'Gamification that keeps you consistent with streaks and XP',
              ].map((item) => (
                <li key={item}>
                  <Check size={18} strokeWidth={2.5} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link to="/register" className="btn btn-primary">
              Start your journey <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>

      <footer className="landing-footer">
        <p>FinWise — Educational personal finance tool. Not professional financial advice.</p>
        <a href="mailto:finwise2026@gmail.com" className="landing-footer-contact">
          <Mail size={18} />
          Send us a message
        </a>
      </footer>
    </div>
  );
}
