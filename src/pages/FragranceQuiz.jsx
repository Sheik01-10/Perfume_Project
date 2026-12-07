import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { quizQuestions } from '../data/quizQuestions';
import { useProducts } from '../context/ProductContext';
import { ProductCard } from '../components/ProductCard';
import { useUserProfile } from '../context/UserProfileContext';
import {
  ArrowLeft,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  LayoutDashboard
} from 'lucide-react';
import { Link } from 'react-router-dom';

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
  }
};

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.035 }
  }
};

export const FragranceQuiz = () => {
  const { products } = useProducts();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [quizCompleted, setQuizCompleted] = useState(false);
  const { saveQuizProfile } = useUserProfile();

  const totalQuestions = quizQuestions.length;
  const currentQ = quizQuestions[currentStep];

  const handleSelectOption = (questionId, value) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));

    if (currentStep < totalQuestions - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      setQuizCompleted(true);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setCurrentStep(0);
    setQuizCompleted(false);
  };

  const results = useMemo(() => {
    const familyChoice = answers[1] || 'Fresh';
    const textureChoice = answers[2] || 'Fresh';
    const intensityChoice = answers[3] || 'Moderate';
    const timeChoice = answers[4] || 'Versatile';
    const occasionChoice = answers[5] || 'Daily';
    const budgetTier = answers[6] || 'midrange';
    const personality = answers[7] || 'Sophisticated';

    let matched = products.filter(p => {
      const familyMatch =
        p.fragranceFamily.toLowerCase().includes(familyChoice.toLowerCase()) ||
        p.fragranceFamily.toLowerCase().includes(textureChoice.toLowerCase());

      let budgetMatch = true;

      if (budgetTier === 'affordable' || budgetTier === 'budget') budgetMatch = p.price <= 1000;
      else if (budgetTier === 'midrange' || budgetTier === 'designer')
        budgetMatch = p.price >= 1000 && p.price <= 4000;
      else if (budgetTier === 'premium')
        budgetMatch = p.price >= 4000 && p.price <= 12000;
      else if (budgetTier === 'luxury' || budgetTier === 'niche')
        budgetMatch = p.price >= 12000;

      return familyMatch && budgetMatch;
    });

    if (matched.length < 3) {
      matched = products.filter(p => {
        if (budgetTier === 'affordable' || budgetTier === 'budget') return p.price <= 1000;
        if (budgetTier === 'midrange' || budgetTier === 'designer') return p.price >= 1000 && p.price <= 4000;
        if (budgetTier === 'premium') return p.price >= 4000 && p.price <= 12000;
        return p.price >= 12000;
      }).slice(0, 4);
    }

    if (matched.length < 3) {
      matched = products.slice(0, 4);
    }

    const uniqueBrands = [...new Set(matched.map(p => p.brand))].slice(0, 3);

    return {
      profileName: `${personality} ${familyChoice} Connoisseur`,
      dominantFamily: familyChoice,
      personality,
      intensity: intensityChoice,
      time: timeChoice,
      recommendedBrands: uniqueBrands,
      matchedProducts: matched.slice(0, 4),
      explanation: `Based on your love for ${familyChoice.toLowerCase()} compositions with ${intensityChoice.toLowerCase()} projection for ${occasionChoice.toLowerCase()} wear, we curated exceptional fragrances featuring signature harmonies of ${familyChoice} accords tailored for your budget.`
    };
  }, [products, answers]);

  const progressScale = (currentStep + 1) / totalQuestions;

  useEffect(() => {
    if (quizCompleted) {
      saveQuizProfile({
        profileName: results.profileName,
        dominantFamily: results.dominantFamily,
        intensity: results.intensity === 'Light' ? 'Light' : results.intensity === 'Intense' ? 'Intense' : 'Balanced',
        personality: results.personality,
      });
    }
  }, [quizCompleted, results, saveQuizProfile]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16">
      <AnimatePresence mode="wait">
        {!quizCompleted ? (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-8"
          >
            {/* HEADER & PROGRESS */}
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs uppercase font-bold tracking-wider text-charcoal/60">
                <span className="text-gold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Diagnostic Fragrance Quiz
                </span>

                <span>
                  Question {currentStep + 1} of {totalQuestions}
                </span>
              </div>

              {/* GPU-composited PROGRESS BAR */}
              <div className="w-full h-2 bg-beige/50 rounded-full overflow-hidden">
                <motion.div
                  className="w-full h-full bg-gold rounded-full origin-left will-change-transform"
                  initial={false}
                  animate={{ scaleX: progressScale }}
                  transition={{
                    duration: 0.38,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                />
              </div>

              {/* NAVIGATION */}
              <div className="flex justify-between items-center pt-1">
                <button
                  onClick={handleBack}
                  disabled={currentStep === 0}
                  className={`text-xs font-semibold uppercase tracking-wider flex items-center gap-1 transition-colors ${
                    currentStep === 0
                      ? 'opacity-30 cursor-not-allowed'
                      : 'text-charcoal hover:text-gold'
                  }`}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous Step</span>
                </button>

                <button
                  onClick={handleRestart}
                  className="text-xs text-charcoal/50 hover:text-rose-600 transition-colors"
                >
                  Restart Quiz
                </button>
              </div>
            </div>

            {/* QUESTION CARD */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQ.id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{
                  duration: 0.25,
                  ease: [0.22, 1, 0.36, 1]
                }}
                className="bg-white rounded-3xl p-6 sm:p-10 border border-luxury-border shadow-sm space-y-6 will-change-transform"
              >
                <div>
                  <span className="text-xs uppercase font-bold tracking-widest text-gold block mb-1">
                    Question 0{currentQ.id}
                  </span>

                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                    {currentQ.question}
                  </h2>

                  <p className="text-xs sm:text-sm text-charcoal/60 mt-1">
                    {currentQ.subtitle}
                  </p>
                </div>

                {/* OPTIONS */}
                <motion.div
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  className="space-y-3 pt-2"
                >
                  {currentQ.options.map((option, idx) => {
                    const isSelected = answers[currentQ.id] === option.value;

                    return (
                      <motion.button
                        key={idx}
                        variants={fadeUp}
                        whileHover={{ scale: 1.01, x: 3 }}
                        whileTap={{ scale: 0.985 }}
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        onClick={() => handleSelectOption(currentQ.id, option.value)}
                        className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-colors duration-200 flex items-center justify-between group transform-gpu ${
                          isSelected
                            ? 'bg-charcoal text-ivory border-gold shadow-md'
                            : 'bg-ivory hover:bg-beige/30 text-charcoal border-luxury-border hover:border-gold'
                        }`}
                      >
                        <div>
                          <h4 className="font-serif text-base font-bold tracking-wide">
                            {option.label}
                          </h4>

                          <p
                            className={`text-xs mt-0.5 ${
                              isSelected
                                ? 'text-ivory/70'
                                : 'text-charcoal/60'
                            }`}
                          >
                            {option.desc}
                          </p>
                        </div>

                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ml-4 border transition-transform duration-200 ${
                            isSelected
                              ? 'bg-gold border-gold text-charcoal scale-110'
                              : 'border-luxury-border bg-white text-transparent group-hover:border-gold scale-100'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                      </motion.button>
                    );
                  })}
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        ) : (
          /* QUIZ RESULTS */
          <motion.div
            key="results"
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="space-y-10"
          >
            {/* RESULT HERO */}
            <motion.div
              variants={fadeUp}
              className="bg-charcoal text-ivory rounded-3xl p-8 sm:p-12 border border-gold/40 shadow-2xl relative overflow-hidden"
            >
              {/* Decorative glow */}
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-gold/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 space-y-4 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold/20 text-gold-light border border-gold/40 rounded-full text-xs font-semibold uppercase tracking-widest">
                  <Sparkles className="w-3.5 h-3.5 text-gold" />
                  <span>Your Bespoke Scent Persona</span>
                </span>

                <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
                  {results.profileName}
                </h2>

                <p className="text-xs sm:text-sm text-ivory/80 leading-relaxed font-light">
                  {results.explanation}
                </p>

                {/* HIGHLIGHTS */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {[
                    `Primary Accords: ${results.dominantFamily}`,
                    `Intensity: ${results.intensity}`,
                    `Persona: ${results.personality}`
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-charcoal-light border border-gold/30 rounded-xl text-xs font-medium text-gold-light"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* RECOMMENDED BRANDS */}
                <div className="pt-2 text-xs text-ivory/70">
                  <strong className="text-gold">
                    Recommended Perfume Houses for You:
                  </strong>{' '}
                  {results.recommendedBrands.join(', ')}
                </div>
              </div>

              {/* FOOTER BUTTONS */}
              <div className="relative z-10 mt-8 pt-6 border-t border-charcoal-light flex flex-wrap gap-4 items-center justify-between">
                <button
                  onClick={handleRestart}
                  className="text-xs text-ivory/70 hover:text-gold flex items-center gap-1.5 font-semibold transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake Scent Quiz</span>
                </button>

                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-charcoal-light hover:bg-ivory/15 text-gold-light border border-gold/40 text-xs uppercase tracking-wider font-semibold rounded-full transition-colors"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>View My Dashboard</span>
                  </Link>
                  <Link
                    to={`/shop?family=${encodeURIComponent(results.dominantFamily)}`}
                    className="inline-block px-6 py-2.5 bg-gold hover:bg-gold-light text-charcoal text-xs uppercase tracking-wider font-semibold rounded-full transition-colors"
                  >
                    Shop All {results.dominantFamily} Fragrances
                  </Link>
                </div>
              </div>
            </motion.div>

            {/* RECOMMENDED PRODUCTS */}
            <motion.div variants={fadeUp}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-gold block mb-1">
                    Curated Matches
                  </span>

                  <h3 className="font-serif text-2xl font-bold text-charcoal">
                    Your Recommended Perfumes ({results.matchedProducts.length})
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                {results.matchedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
