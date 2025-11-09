import type {
  Student,
  ExamReport,
  StudentProfile,
  ContextDocument,
  ChatSession,
  SubjectPerformance,
} from './types';

export const students: Student[] = [
  {
    id: 1,
    name: 'Aarav Sharma',
    class: 'Grade 10A',
    overallScore: 92,
    performanceSummary:
      'Aarav consistently excels in Mathematics and Physics, demonstrating strong analytical skills. He shows great potential but could improve his consistency in Literature, where his scores fluctuate. Participation in class discussions has been steadily increasing.',
  },
  {
    id: 2,
    name: 'Ananya Singh',
    class: 'Grade 10A',
    overallScore: 85,
    performanceSummary:
      'Ananya is a creative thinker, particularly in History and Art. Her project work is exceptional. She struggles with the abstract concepts in advanced algebra but has shown improvement with extra practice. Her collaborative skills are a great asset in group projects.',
  },
  {
    id: 3,
    name: 'Vivaan Gupta',
    class: 'Grade 10B',
    overallScore: 78,
    performanceSummary:
      'Vivaan has a strong grasp of Biology and Chemistry concepts. He is an active participant in lab sessions. He finds it challenging to articulate his arguments in essay-based subjects but is working diligently to improve his writing structure and clarity.',
  },
  {
    id: 4,
    name: 'Kiara Patel',
    class: 'Grade 10B',
    overallScore: 95,
    performanceSummary:
      'Kiara is an outstanding all-around student with top marks in nearly all subjects. Her work is always submitted on time and is of high quality. She is a natural leader in group activities and frequently helps her peers. Maintaining this level of excellence is her key challenge.',
  },
  {
    id: 5,
    name: 'Rohan Mehta',
    class: 'Grade 10A',
    overallScore: 68,
    performanceSummary:
      'Rohan shows enthusiasm for learning but struggles with exam performance, particularly in science subjects. His coursework is generally good, suggesting test anxiety may be a factor. Recommending strategies for time management during exams could be beneficial.',
  },
];

export const examReports: ExamReport[] = [
  {
    id: 1,
    examName: 'Mid-term Exam',
    subject: 'Algebra II',
    date: '2023-10-15',
    score: 88,
    classAverage: 82,
  },
  {
    id: 2,
    examName: 'Unit 5 Test',
    subject: 'World History',
    date: '2023-11-01',
    score: 95,
    classAverage: 88,
  },
  {
    id: 3,
    examName: 'Final Exam',
    subject: 'Physics',
    date: '2023-12-10',
    score: 90,
    classAverage: 85,
  },
  {
    id: 4,
    examName: 'Mid-term Exam',
    subject: 'Literature',
    date: '2023-10-16',
    score: 82,
    classAverage: 80,
  },
];

const allSubjects = ['Math', 'Science', 'History', 'Literature', 'Physics', 'Algebra II'];
const createSubjectPerformance = (student: Student): SubjectPerformance[] => {
    return allSubjects.map(subject => ({
        subject,
        score: Math.max(50, Math.min(100, student.overallScore + (Math.random() * 20 - 10)))
    }));
};

export const studentProfiles: StudentProfile[] = students.map((student) => {
    const subjectPerformance = createSubjectPerformance(student);
    const examHistory = subjectPerformance.flatMap(sp => {
        return [
            { id: Math.random(), examName: `${sp.subject} Mid-Term`, subject: sp.subject, date: '2023-10-15', score: Math.max(50, Math.min(100, sp.score + (Math.random() * 10 - 5))), classAverage: 82 + (Math.random() * 5 - 2.5) },
            { id: Math.random(), examName: `${sp.subject} Final Exam`, subject: sp.subject, date: '2023-12-10', score: Math.max(50, Math.min(100, sp.score + (Math.random() * 10 - 5))), classAverage: 85 + (Math.random() * 5 - 2.5) },
        ]
    });

    return {
        student: student,
        examHistory: examHistory,
        subjectPerformance: subjectPerformance,
    }
});


export const contextDocuments: ContextDocument[] = [
  { id: 1, title: 'The Causes of World War I.pdf', type: 'PDF', uploadedAt: '2023-09-05', url: 'https://www.theworldwar.org/sites/default/files/2021-01/WWI-Causes-At-a-Glance.pdf' },
  { id: 2, title: 'Introduction to Newtonian Physics.pdf', type: 'PDF', uploadedAt: '2023-09-12', url: 'https://ia801905.us.archive.org/21/items/introduction-to-newtonian-mechanics-5-ed-2015-joshi/Introduction%20to%20Newtonian%20Mechanics-5Ed-2015-Joshi.pdf' },
  { id: 3, title: 'Shakespeare Sonnets Analysis.pdf', type: 'PDF', uploadedAt: '2023-10-02', url: 'https://openshakespeare.org/pdf/sonnets.pdf' },
  { id: 4, title: 'Cellular Respiration Guide.pdf', type: 'PDF', uploadedAt: '2023-10-20', url: 'https://www.aisd.net/adams-high-school/wp-content/files/sites/112/2018/11/Chapter-9-Cellular-Respiration-and-Fermentation.pdf' },
];

export const chatSessions: ChatSession[] = [
  {
    id: 1,
    name: 'Lesson plan for Romeo & Juliet',
    messages: [
      { id: 1, role: 'user', content: 'Give me a 3-day lesson plan for Act 1 of Romeo and Juliet.' },
      { id: 2, role: 'assistant', content: 'Of course! Day 1: Introduction to characters and themes. Day 2: Close reading of the party scene. Day 3: Discussion on the theme of fate vs. free will.' },
    ],
  },
  {
    id: 2,
    name: 'Physics problem explanation',
    messages: [
       { id: 1, role: 'user', content: 'Can you explain the concept of inertia in simple terms?' },
       { id: 2, role: 'assistant', content: "Certainly. Inertia is an object's resistance to any change in its state of motion. If it's at rest, it wants to stay at rest. If it's moving, it wants to keep moving in the same direction and at the same speed. You need to apply a force to change that." },
    ],
  },
];
