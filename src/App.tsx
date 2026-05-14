import React, { useState, useMemo } from 'react';
import {
  trueFalseQuestions,
  mcqQuestions,
  matchingQuestions,
  essayQuestions,
} from './data';
import {
  CheckCircle2,
  XCircle,
  Trophy,
  RefreshCcw,
  BookOpen,
  PlayCircle
} from 'lucide-react';

type SectionEnum = 'tf' | 'mcq' | 'matching' | 'essay';

function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [tfAnswers, setTfAnswers] = useState<Record<number, boolean>>({});
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, number>>({});
  const [matchingAnswers, setMatchingAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [activeTab, setActiveTab] = useState<SectionEnum>('tf');

  // Pre-generate random options for matching questions to show in dropdowns
  const matchingDropdownOptions = useMemo(() => {
    const allAnswers = matchingQuestions.map((q) => q.answer);
    return matchingQuestions.reduce((acc, q) => {
      // Pick 3 random wrong answers + 1 correct answer
      let distractors = allAnswers.filter((a) => a !== q.answer);
      // shuffle distractors
      distractors.sort(() => 0.5 - Math.random());
      const options = [q.answer, ...distractors.slice(0, 3)];
      options.sort(() => 0.5 - Math.random());
      acc[q.id] = options;
      return acc;
    }, {} as Record<number, string[]>);
  }, []);

  const totalObjective = trueFalseQuestions.length + mcqQuestions.length + matchingQuestions.length;
  const answeredCount = Object.keys(tfAnswers).length + Object.keys(mcqAnswers).length + Object.keys(matchingAnswers).length;
  const progressPercent = Math.round((answeredCount / totalObjective) * 100);

  const calculateScore = () => {
    let correct = 0;
    let incorrect = 0;

    Object.entries(tfAnswers).forEach(([idStr, val]) => {
      const q = trueFalseQuestions.find((q) => q.id === parseInt(idStr));
      if (q) {
        if (q.answer === val) correct++;
        else incorrect++;
      }
    });

    Object.entries(mcqAnswers).forEach(([idStr, val]) => {
      const q = mcqQuestions.find((q) => q.id === parseInt(idStr));
      if (q) {
        if (q.answer === val) correct++;
        else incorrect++;
      }
    });

    Object.entries(matchingAnswers).forEach(([idStr, val]) => {
      const q = matchingQuestions.find((q) => q.id === parseInt(idStr));
      if (q) {
        if (q.answer === val) correct++;
        else incorrect++;
      }
    });

    return { correct, incorrect, answered: correct + incorrect };
  };

  const getEvaluationString = (percent: number) => {
    if (percent >= 90) return 'ممتاز جدًا';
    if (percent >= 80) return 'ممتاز';
    if (percent >= 70) return 'جيد جدًا';
    if (percent >= 60) return 'جيد';
    if (percent >= 50) return 'مقبول';
    return 'يحتاج إلى مراجعة المحاضرة';
  };

  const scoreData = calculateScore();
  const scorePercent = scoreData.answered > 0 ? Math.round((scoreData.correct / totalObjective) * 100) : 0;

  const handleFinish = () => {
    setShowResults(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setTfAnswers({});
    setMcqAnswers({});
    setMatchingAnswers({});
    setShowResults(false);
    setHasStarted(false);
    setActiveTab('tf');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!hasStarted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-800">
        <div className="bg-white max-w-2xl w-full rounded-3xl shadow-xl p-8 md:p-12 text-center border overflow-hidden border-slate-100 flex flex-col items-center">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-6 text-blue-600">
            <BookOpen className="w-12 h-12" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 leading-tight">اختبار مناهج وأساليب البحث العلمي</h1>
          <p className="text-lg text-slate-500 mb-8 font-medium">قام بأعداده المهندس محمد أبوغفة</p>
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 mb-10 w-full max-w-md">
            <p className="text-blue-800 leading-relaxed text-sm md:text-base">
              هذا الاختبار مصمم لتقييم مدى استيعابك للمحاضرة من خلال مجموعة متنوعة من الأسئلة: صح أو خطأ، اختيار من متعدد، توصيل، وأسئلة مقالية للمراجعة الذاتية.
            </p>
          </div>
          <button 
            onClick={() => setHasStarted(true)}
            className="group relative inline-flex items-center justify-center gap-3 w-full sm:w-auto px-10 py-4 bg-blue-600 text-white rounded-2xl font-bold text-xl hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl overflow-hidden"
          >
            <span className="relative z-10 flex items-center gap-2">
              ابدأ الاختبار
              <PlayCircle className="w-6 h-6" />
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (showResults) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center py-10 px-4 font-sans text-slate-800">
        <div className="bg-white w-full max-w-xl mx-auto rounded-3xl p-8 shadow-xl text-center flex flex-col gap-6 border border-slate-100">
          <Trophy className="w-20 h-20 text-yellow-500 mx-auto mb-2" />
          <h2 className="text-3xl font-bold text-slate-900">النتيجة النهائية</h2>
          
          <div className="space-y-4">
            <div className="text-6xl font-black text-blue-600">
              {scorePercent}%
            </div>
            <div className="text-2xl font-bold text-slate-700">
              {getEvaluationString(scorePercent)}
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-8">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="block text-xs font-semibold text-slate-500 mb-1">إجمالي الأسئلة</span>
                <span className="text-xl font-bold text-slate-800">{totalObjective}</span>
              </div>
              <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                <span className="block text-xs font-semibold text-blue-500 mb-1">الأسئلة المجابة</span>
                <span className="text-xl font-bold text-blue-700">{scoreData.answered}</span>
              </div>
              <div className="bg-green-50 p-4 rounded-2xl border border-green-100">
                <span className="block text-xs font-semibold text-green-600 mb-1">إجابات صحيحة</span>
                <span className="text-xl font-bold text-green-700">{scoreData.correct}</span>
              </div>
              <div className="bg-red-50 p-4 rounded-2xl border border-red-100">
                <span className="block text-xs font-semibold text-red-500 mb-1">إجابات خاطئة</span>
                <span className="text-xl font-bold text-red-700">{scoreData.incorrect}</span>
              </div>
            </div>
          </div>
          
          <div className="mt-8">
            <button 
              onClick={handleReset}
              className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all shadow-md flex items-center justify-center gap-2"
            >
              <RefreshCcw className="w-5 h-5" />
              إعادة الاختبار
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* Header */}
      <header className="bg-white text-slate-900 border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4 sm:flex sm:items-center sm:justify-between">
          <div className="text-center sm:text-right mb-4 sm:mb-0 flex flex-col">
            <h1 className="text-xl sm:text-2xl font-bold leading-tight text-blue-900">اختبار مناهج وأساليب البحث العلمي</h1>
            <p className="text-xs text-slate-500 font-medium mt-1">قام بأعداده المهندس محمد أبوغفة</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button 
              onClick={handleFinish}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-sm transition-all"
            >
              إنهاء الاختبار والتقييم
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-3">
          <div className="max-w-5xl mx-auto">
            <div className="flex justify-between text-xs text-slate-600 font-semibold mb-2">
              <span>نسبة الإنجاز الكلي</span>
              <span>تمت الإجابة على {answeredCount} من {totalObjective} سؤالاً</span>
            </div>
            <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white px-4">
          <div className="max-w-5xl mx-auto flex overflow-x-auto hide-scrollbar">
            {[
              { id: 'tf', label: 'صح وخطأ' },
              { id: 'mcq', label: 'اختيار من متعدد' },
              { id: 'matching', label: 'توصيل' },
              { id: 'essay', label: 'مقالي' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as SectionEnum)}
                className={`whitespace-nowrap px-4 py-4 text-sm font-bold border-b-2 transition-colors flex-1 text-center ${
                  activeTab === tab.id 
                    ? 'border-blue-600 text-blue-700 bg-blue-50/50' 
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6 sm:py-8">
        <div className="bg-blue-50 border-r-4 border-blue-500 p-4 rounded-lg mb-8 shadow-sm">
          <p className="text-sm text-blue-800 font-medium tracking-wide">
            يرجى قراءة الأسئلة بعناية قبل الإجابة. يمكنك التنقل بين أقسام الأسئلة من القائمة العلوية.
          </p>
        </div>

        <div className="space-y-6">
          {activeTab === 'tf' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="space-y-5">
                {trueFalseQuestions.map((q, idx) => {
                  const userAnswer = tfAnswers[q.id];
                  const isAnswered = userAnswer !== undefined;
                  const isCorrect = userAnswer === q.answer;

                  return (
                    <div key={q.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 transition-all duration-300 hover:shadow-md">
                      <div className="flex items-start mb-4">
                        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold tracking-wider">سؤال {idx + 1}</span>
                      </div>
                      <p className="text-lg font-medium mb-6 leading-relaxed text-slate-800">{q.text}</p>
                      <div className="flex gap-4">
                        <button
                          disabled={isAnswered}
                          onClick={() => setTfAnswers(prev => ({ ...prev, [q.id]: true }))}
                          className={`flex-1 py-3 px-4 rounded-xl font-bold border-2 transition-all ${
                            isAnswered 
                              ? (userAnswer === true ? (isCorrect ? 'bg-green-50 border-green-500 text-green-700' : 'bg-red-50 border-red-400 text-red-700') : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60')
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-blue-300 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100'
                          }`}
                        >
                          صح
                        </button>
                        <button
                          disabled={isAnswered}
                          onClick={() => setTfAnswers(prev => ({ ...prev, [q.id]: false }))}
                          className={`flex-1 py-3 px-4 rounded-xl font-bold border-2 transition-all ${
                            isAnswered 
                              ? (userAnswer === false ? (isCorrect ? 'bg-green-50 border-green-500 text-green-700' : 'bg-red-50 border-red-400 text-red-700') : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60')
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-blue-300 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100'
                          }`}
                        >
                          خطأ
                        </button>
                      </div>
                      
                      {/* Feedback */}
                      {isAnswered && (
                        <div className={`mt-5 p-4 rounded-xl text-sm font-bold flex flex-col gap-1 border ${isCorrect ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                          <div className="flex items-center gap-2">
                            {isCorrect ? <CheckCircle2 className="w-5 h-5 text-green-600" /> : <XCircle className="w-5 h-5 text-red-600" />}
                            {isCorrect ? 'إجابة صحيحة' : 'إجابة خاطئة'}
                          </div>
                          {!isCorrect && (
                            <div className="opacity-90 mt-1 sm:mr-7">التصحيح: {q.answer ? 'صح' : 'خطأ'}</div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'mcq' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="space-y-5">
                {mcqQuestions.map((q, idx) => {
                  const userAnswer = mcqAnswers[q.id];
                  const isAnswered = userAnswer !== undefined;
                  const isCorrect = userAnswer === q.answer;

                  return (
                    <div key={q.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 transition-all duration-300 hover:shadow-md">
                      <div className="flex items-start mb-4">
                        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold tracking-wider">سؤال {idx + 1}</span>
                      </div>
                      <p className="text-lg font-medium mb-6 leading-relaxed text-slate-800">{q.text}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                        {q.options.map((opt, optIdx) => {
                          let btnClass = 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-blue-300 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100 font-medium';
                          
                          if (isAnswered) {
                            btnClass = 'bg-slate-50 border-slate-200 text-slate-500 opacity-60 cursor-not-allowed';
                            if (optIdx === userAnswer && !isCorrect) {
                              btnClass = 'bg-red-50 border-red-400 text-red-800 cursor-not-allowed font-bold';
                            }
                            if (optIdx === q.answer) {
                              btnClass = 'bg-green-50 border-green-500 text-green-800 cursor-not-allowed font-bold';
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              disabled={isAnswered}
                              onClick={() => setMcqAnswers(prev => ({ ...prev, [q.id]: optIdx }))}
                              className={`text-right py-3.5 px-5 rounded-xl border-2 transition-all w-full min-h-[3.5rem] leading-snug ${btnClass}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {/* Feedback */}
                      {isAnswered && (
                        <div className={`mt-5 p-4 rounded-xl text-sm font-bold flex flex-col gap-1 border ${isCorrect ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                          <div className="flex items-center gap-2">
                            {isCorrect ? <CheckCircle2 className="w-5 h-5 text-green-600" /> : <XCircle className="w-5 h-5 text-red-600" />}
                            {isCorrect ? 'إجابة صحيحة' : 'إجابة خاطئة'}
                          </div>
                          {!isCorrect && (
                            <div className="opacity-90 mt-1 sm:mr-7 leading-relaxed">التصحيح: {q.options[q.answer]}</div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'matching' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="space-y-5">
                {matchingQuestions.map((q, idx) => {
                  const userAnswer = matchingAnswers[q.id];
                  const isAnswered = userAnswer !== undefined;
                  const isCorrect = userAnswer === q.answer;
                  const options = matchingDropdownOptions[q.id] || [];

                  return (
                    <div key={q.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 transition-all duration-300 hover:shadow-md">
                      <div className="flex items-start mb-4">
                        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold tracking-wider">سؤال {idx + 1}</span>
                      </div>
                      <p className="text-lg font-medium mb-6 leading-relaxed text-slate-800">{q.phrase}</p>
                      
                      <div className="relative">
                        <select
                          disabled={isAnswered}
                          value={userAnswer || ''}
                          onChange={(e) => {
                            if(e.target.value) {
                              setMatchingAnswers(prev => ({ ...prev, [q.id]: e.target.value }))
                            }
                          }}
                          className={`w-full p-4 rounded-xl border-2 appearance-none text-sm transition-colors ${
                            !isAnswered ? 'border-slate-300 bg-slate-50 text-slate-800 hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 cursor-pointer font-medium' : 
                            (isCorrect ? 'border-green-500 bg-green-50 text-green-800 font-bold' : 'border-red-400 bg-red-50 text-red-800 font-bold')
                          }`}
                        >
                          <option value="" disabled>اختر الإجابة المناسبة...</option>
                          {options.map((opt, i) => (
                            <option key={i} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </div>

                      {/* Feedback */}
                      {isAnswered && (
                        <div className={`mt-5 p-4 rounded-xl text-sm font-bold flex flex-col gap-1 border ${isCorrect ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                          <div className="flex items-center gap-2">
                            {isCorrect ? <CheckCircle2 className="w-5 h-5 text-green-600" /> : <XCircle className="w-5 h-5 text-red-600" />}
                            {isCorrect ? 'إجابة صحيحة' : 'إجابة خاطئة'}
                          </div>
                          {!isCorrect && (
                            <div className="opacity-90 mt-1 sm:mr-7 leading-relaxed">التصحيح: {q.answer}</div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'essay' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="space-y-6">
                {essayQuestions.map((q, idx) => (
                  <EssayQuestionCard key={q.id} q={q} idx={idx} />
                ))}
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-8 py-6 text-center text-sm text-slate-500 font-medium">
        © 2026 - قام بأعداده المهندس محمد أبوغفة
      </footer>
    </div>
  );
}

const EssayQuestionCard: React.FC<{ q: any, idx: number }> = ({ q, idx }) => {
  const [showAnswer, setShowAnswer] = useState(false);
  const [text, setText] = useState('');

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col gap-4 hover:shadow-md transition-shadow">
      <div className="flex items-start">
        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold tracking-wider">سؤال {idx + 1}</span>
      </div>
      <p className="text-lg text-slate-800 font-medium leading-relaxed">
        {q.text}
      </p>
      <textarea 
        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-4 min-h-[120px] focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-colors resize-y text-slate-800 text-sm font-medium" 
        placeholder="اكتب إجابتك هنا..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="flex justify-end mt-2">
        <button 
          onClick={() => setShowAnswer(!showAnswer)}
          className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all text-sm"
        >
          {showAnswer ? 'إخفاء نموذج الإجابة' : 'عرض نموذج الإجابة'}
        </button>
      </div>

      {showAnswer && (
        <div className="mt-4 bg-blue-50 border border-blue-200 p-5 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
          <p className="font-bold text-blue-800 mb-2 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            نموذج الإجابة الاسترشادي:
          </p>
          <p className="text-blue-900 leading-relaxed text-sm md:text-base font-medium">{q.sampleAnswer}</p>
        </div>
      )}
    </div>
  );
}

export default App;
