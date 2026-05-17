import { getMockExam } from "../ExamLobby/examLobby.types";
import type { TakeExamSession } from "./takeExam.types";

const MATH_4821_QUESTIONS = [
  {
    id: "q1",
    stem: "According to the Heisenberg Uncertainty Principle, which pair of physical quantities cannot both be measured precisely at the same time?",
    optionA: "Energy and mass",
    optionB: "Position and momentum",
    optionC: "Velocity and acceleration",
    optionD: "Charge and spin",
  },
  {
    id: "q2",
    stem: "What is the de Broglie wavelength of a particle with momentum p?",
    optionA: "λ = p / h",
    optionB: "λ = h × p",
    optionC: "λ = h / p",
    optionD: "λ = p² / h",
  },
  {
    id: "q3",
    stem: "In quantum mechanics, which of the following best describes the wave function ψ?",
    optionA: "The exact position of a particle",
    optionB: "A probability amplitude whose square gives probability density",
    optionC: "The kinetic energy of a particle",
    optionD: "The classical trajectory of a particle",
  },
  {
    id: "q4",
    stem: "The Schrödinger equation is primarily used to determine:",
    optionA: "The relativistic mass of a particle",
    optionB: "The temperature of a quantum system",
    optionC: "The wave function and energy levels of a quantum system",
    optionD: "The gravitational potential of a particle",
  },
  {
    id: "q5",
    stem: "Which quantum number describes the shape of an atomic orbital?",
    optionA: "Principal quantum number (n)",
    optionB: "Azimuthal quantum number (l)",
    optionC: "Magnetic quantum number (mₗ)",
    optionD: "Spin quantum number (mₛ)",
  },
  {
    id: "q6",
    stem: "Quantum tunneling allows a particle to:",
    optionA: "Travel faster than light",
    optionB: "Pass through an energy barrier even with insufficient classical energy",
    optionC: "Occupy two positions simultaneously",
    optionD: "Violate conservation of energy",
  },
  {
    id: "q7",
    stem: "The Pauli Exclusion Principle states that no two electrons in an atom can have:",
    optionA: "The same spin",
    optionB: "The same energy",
    optionC: "The same set of four quantum numbers",
    optionD: "The same orbital shape",
  },
  {
    id: "q8",
    stem: "Which of the following is quantized in an atom according to quantum mechanics?",
    optionA: "Temperature",
    optionB: "Pressure",
    optionC: "Energy levels",
    optionD: "Volume",
  },
  {
    id: "q9",
    stem: "Photons are the quanta of which type of radiation?",
    optionA: "Sound waves",
    optionB: "Gravitational waves",
    optionC: "Electromagnetic radiation",
    optionD: "Matter waves",
  },
  {
    id: "q10",
    stem: "The photoelectric effect demonstrated that light behaves as:",
    optionA: "A continuous wave",
    optionB: "A longitudinal wave",
    optionC: "A stream of particles (photons)",
    optionD: "A magnetic field",
  },
  {
    id: "q11",
    stem: "In the double-slit experiment, the interference pattern disappears when:",
    optionA: "The slits are made wider",
    optionB: "Which slit the particle passes through is observed",
    optionC: "The light source is made brighter",
    optionD: "The screen is moved closer",
  },
  {
    id: "q12",
    stem: "What does the collapse of the wave function mean?",
    optionA: "The particle is destroyed",
    optionB: "The particle gains kinetic energy",
    optionC: "A measurement has been made and the quantum state is reduced to one outcome",
    optionD: "The uncertainty principle is violated",
  },
  {
    id: "q13",
    stem: "Spin is a quantum property that has no classical analogue. An electron's spin quantum number mₛ can be:",
    optionA: "Any integer value",
    optionB: "+1/2 or −1/2",
    optionC: "0 or 1",
    optionD: "+1 or −1",
  },
  {
    id: "q14",
    stem: "Which principle explains why matter has volume and atoms do not collapse?",
    optionA: "The uncertainty principle",
    optionB: "The Pauli exclusion principle",
    optionC: "The correspondence principle",
    optionD: "The superposition principle",
  },
  {
    id: "q15",
    stem: "The energy of a photon is given by E = hf. What does h represent?",
    optionA: "Boltzmann's constant",
    optionB: "Planck's constant",
    optionC: "Avogadro's number",
    optionD: "The gravitational constant",
  },
  {
    id: "q16",
    stem: "Quantum entanglement means that two particles:",
    optionA: "Share the same position at all times",
    optionB: "Travel at the same speed",
    optionC: "Have correlated quantum states regardless of distance",
    optionD: "Cannot be measured independently",
  },
  {
    id: "q17",
    stem: "The Copenhagen interpretation of quantum mechanics holds that:",
    optionA: "Particles have definite positions at all times",
    optionB: "Physical properties are definite only upon measurement",
    optionC: "There are many parallel universes",
    optionD: "Quantum mechanics is incomplete",
  },
  {
    id: "q18",
    stem: "In a hydrogen atom, the ground state corresponds to which principal quantum number?",
    optionA: "n = 0",
    optionB: "n = 2",
    optionC: "n = 1",
    optionD: "n = −1",
  },
  {
    id: "q19",
    stem: "Which experiment first directly confirmed the quantization of energy levels in atoms?",
    optionA: "Michelson–Morley experiment",
    optionB: "Franck–Hertz experiment",
    optionC: "Young's double-slit experiment",
    optionD: "Millikan's oil-drop experiment",
  },
  {
    id: "q20",
    stem: "Radioactive decay is a quantum mechanical process because:",
    optionA: "It releases electromagnetic radiation",
    optionB: "The exact moment of decay is fundamentally probabilistic",
    optionC: "It always follows a linear decay curve",
    optionD: "It depends on temperature",
  },
];

function makePlaceholderQuestions(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: `q${i + 1}`,
    stem: `Question ${i + 1}: Sample question stem for this exam.`,
    optionA: "First option",
    optionB: "Second option",
    optionC: "Third option",
    optionD: "Fourth option",
  }));
}

export function getMockTakeExamSession(code: string): TakeExamSession {
  const exam = getMockExam(code);
  const normalized = code.toUpperCase();

  const questions =
    normalized === "MATH-4821"
      ? MATH_4821_QUESTIONS
      : makePlaceholderQuestions(exam.questionCount);

  return {
    code: exam.code,
    title: exam.title,
    timeLimitSeconds: exam.timeLimitMinutes * 60,
    questions,
  };
}
