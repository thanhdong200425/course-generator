import { getMockExam } from "../ExamLobby/examLobby.types";
import { getMockTakeExamSession } from "../TakeExam/takeExam.mock";
import type { AnswerKey } from "../TakeExam/takeExam.types";
import type { ExamResultData, QuestionResult, QuestionResultStatus } from "./examResult.types";

type OutcomeConfig =
  | { status: "correct"; selected: AnswerKey; correct: AnswerKey; explanation: string }
  | { status: "incorrect"; selected: AnswerKey; correct: AnswerKey; explanation: string }
  | { status: "unanswered"; correct: AnswerKey; explanation: string };

const MATH_4821_OUTCOMES: OutcomeConfig[] = [
  {
    status: "correct",
    selected: "B",
    correct: "B",
    explanation:
      "The Heisenberg Uncertainty Principle states that position and momentum cannot both be known with arbitrary precision simultaneously. The more precisely one is measured, the less precisely the other can be known.",
  },
  {
    status: "correct",
    selected: "C",
    correct: "C",
    explanation:
      "de Broglie proposed λ = h/p, linking the wavelength of matter waves to a particle's momentum. This relation was later confirmed experimentally.",
  },
  {
    status: "incorrect",
    selected: "A",
    correct: "B",
    explanation:
      "The wave function ψ is a probability amplitude; |ψ|² gives the probability density of finding a particle in a given region. It does not specify an exact classical trajectory.",
  },
  {
    status: "correct",
    selected: "C",
    correct: "C",
    explanation:
      "The time-dependent and time-independent Schrödinger equations describe how quantum states evolve and yield allowed energy levels and wave functions for a system.",
  },
  {
    status: "incorrect",
    selected: "A",
    correct: "B",
    explanation:
      "The azimuthal quantum number l (0, 1, 2, …) determines the shape of an orbital (s, p, d, f). The principal quantum number n describes size and energy.",
  },
  {
    status: "correct",
    selected: "B",
    correct: "B",
    explanation:
      "Quantum tunneling allows particles to pass through classically forbidden potential barriers, as seen in radioactive alpha decay and scanning tunneling microscopes.",
  },
  {
    status: "correct",
    selected: "C",
    correct: "C",
    explanation:
      "No two electrons in an atom can share the same set of four quantum numbers (n, l, mₗ, mₛ). This prevents all electrons from occupying the lowest energy state.",
  },
  {
    status: "correct",
    selected: "C",
    correct: "C",
    explanation:
      "In atoms, electrons occupy discrete energy levels. Transitions between levels explain atomic spectra and the stability of matter.",
  },
  {
    status: "incorrect",
    selected: "A",
    correct: "C",
    explanation:
      "Photons are the quantum particles of electromagnetic radiation. Einstein used this concept to explain the photoelectric effect.",
  },
  {
    status: "correct",
    selected: "C",
    correct: "C",
    explanation:
      "The photoelectric effect showed that light energy is delivered in discrete packets (photons), supporting the particle nature of light.",
  },
  {
    status: "correct",
    selected: "B",
    correct: "B",
    explanation:
      "Observing which slit a particle passes through destroys the interference pattern, illustrating the measurement problem and wave–particle duality.",
  },
  {
    status: "correct",
    selected: "C",
    correct: "C",
    explanation:
      "Wave function collapse refers to the abrupt reduction of possibilities to a single measured outcome when a quantum measurement is performed.",
  },
  {
    status: "correct",
    selected: "B",
    correct: "B",
    explanation:
      "Electrons are spin-½ particles with only two allowed spin projections: +½ and −½ along any chosen axis.",
  },
  {
    status: "correct",
    selected: "B",
    correct: "B",
    explanation:
      "Pauli exclusion prevents electrons from piling into the same quantum state, providing the repulsion that gives atoms their size and stability.",
  },
  {
    status: "correct",
    selected: "B",
    correct: "B",
    explanation:
      "Planck's constant h relates photon energy to frequency (E = hf) and appears throughout quantum mechanics as the fundamental unit of action.",
  },
  {
    status: "correct",
    selected: "C",
    correct: "C",
    explanation:
      "Entangled particles share a single quantum state; measuring one instantly correlates with the state of the other, regardless of separation.",
  },
  {
    status: "correct",
    selected: "B",
    correct: "B",
    explanation:
      "The Copenhagen interpretation holds that quantum systems exist in superpositions until measured, at which point definite properties emerge.",
  },
  {
    status: "correct",
    selected: "C",
    correct: "C",
    explanation:
      "The ground state of hydrogen has n = 1, the lowest allowed principal quantum number and minimum energy.",
  },
  {
    status: "correct",
    selected: "B",
    correct: "B",
    explanation:
      "The Franck–Hertz experiment (1914) showed that atoms absorb energy only in discrete amounts, confirming quantized energy levels.",
  },
  {
    status: "unanswered",
    correct: "B",
    explanation:
      "Radioactive decay is inherently probabilistic at the level of individual nuclei; we can predict half-lives statistically but not the exact moment of a single decay.",
  },
];

function buildQuestionResults(
  outcomes: OutcomeConfig[],
  sessionQuestions: ReturnType<typeof getMockTakeExamSession>["questions"]
): QuestionResult[] {
  return sessionQuestions.map((q, i) => {
    const outcome = outcomes[i];
    const base = {
      id: q.id,
      number: i + 1,
      stem: q.stem,
      correctAnswer: outcome.correct,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      explanation: outcome.explanation,
    };

    if (outcome.status === "unanswered") {
      return { ...base, status: "unanswered" as QuestionResultStatus };
    }

    return {
      ...base,
      status: outcome.status,
      selectedAnswer: outcome.selected,
    };
  });
}

export function getMockExamResult(code: string): ExamResultData {
  const exam = getMockExam(code);
  const session = getMockTakeExamSession(code);
  const outcomes =
    code.toUpperCase() === "MATH-4821"
      ? MATH_4821_OUTCOMES
      : MATH_4821_OUTCOMES.slice(0, session.questions.length);

  const questions = buildQuestionResults(outcomes, session.questions);
  const correctCount = questions.filter((q) => q.status === "correct").length;
  const incorrectCount = questions.filter((q) => q.status === "incorrect").length;
  const unansweredCount = questions.filter((q) => q.status === "unanswered").length;
  const totalQuestions = questions.length;

  return {
    code: exam.code,
    title: exam.title,
    subject: exam.subject,
    grade: exam.grade,
    correctCount,
    incorrectCount,
    unansweredCount,
    totalQuestions,
    scorePercent: Math.round((correctCount / totalQuestions) * 100),
    timeTaken: "34m 17s",
    questions,
  };
}
