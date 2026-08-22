import bcrypt from "bcryptjs";
import type {
  Assignment,
  Attempt,
  AttendanceRecord,
  AttendanceStatus,
  ChatThread,
  ClassSession,
  Course,
  DB,
  Enrollment,
  Material,
  Question,
  Quiz,
  Submission,
  User,
} from "./types";

function at(days: number, hour = 10, minute = 0) {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

const PASSWORD = "nsacademy";

export async function buildSeed(): Promise<DB> {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const createdAt = at(-40);

  const admin: User = {
    id: "usr_admin",
    email: "admin@nsacademy.edu",
    passwordHash,
    name: "Vikram Shah",
    role: "admin",
    avatarHue: 330,
    phone: "+91 98110 44001",
    bio: "Academy director. Previously ran the physics desk at a Delhi coaching centre.",
    active: true,
    createdAt,
  };

  const teachers: User[] = [
    {
      id: "usr_ananya",
      email: "ananya@nsacademy.edu",
      passwordHash,
      name: "Ananya Iyer",
      role: "teacher",
      avatarHue: 18,
      phone: "+91 98450 11220",
      bio: "Mechanics and waves. Twelve years teaching JEE and board physics.",
      active: true,
      createdAt,
    },
    {
      id: "usr_rohan",
      email: "rohan@nsacademy.edu",
      passwordHash,
      name: "Rohan Deshpande",
      role: "teacher",
      avatarHue: 155,
      phone: "+91 98200 33441",
      bio: "Organic and physical chemistry. Writes the weekly problem sets.",
      active: true,
      createdAt,
    },
    {
      id: "usr_meera",
      email: "meera@nsacademy.edu",
      passwordHash,
      name: "Meera Nair",
      role: "teacher",
      avatarHue: 220,
      phone: "+91 98840 77882",
      bio: "Calculus and coordinate geometry. Former IITM teaching assistant.",
      active: true,
      createdAt,
    },
    {
      id: "usr_leela",
      email: "leela@nsacademy.edu",
      passwordHash,
      name: "Leela Krishnan",
      role: "teacher",
      avatarHue: 140,
      phone: "+91 94470 22119",
      bio: "Human physiology and genetics for NEET and Class 12.",
      active: true,
      createdAt,
    },
  ];

  const first = [
    "Priya",
    "Kabir",
    "Aditi",
    "Ishaan",
    "Sana",
    "Arjun",
    "Diya",
    "Neil",
    "Zara",
    "Dev",
    "Anika",
    "Reyansh",
    "Myra",
    "Kabir",
    "Tara",
    "Vihaan",
    "Aanya",
    "Rishi",
    "Kiara",
    "Ayaan",
    "Nisha",
    "Harsh",
    "Pooja",
    "Siddharth",
  ];
  const last = [
    "Sharma",
    "Rao",
    "Mehta",
    "Kapoor",
    "Qureshi",
    "Desai",
    "Banerjee",
    "Fernandes",
    "Khan",
    "Patel",
    "Reddy",
    "Malhotra",
    "Iyer",
    "Gill",
    "Menon",
    "Joshi",
    "Chatterjee",
    "Nair",
    "Bhat",
    "Singh",
    "Kulkarni",
    "Agarwal",
    "Das",
    "Pillai",
  ];

  const students: User[] = first.map((f, i) => ({
    id: i === 0 ? "usr_priya" : i === 1 ? "usr_kabir" : `usr_st_${i}`,
    email:
      i === 0
        ? "priya@nsacademy.edu"
        : i === 1
          ? "kabir@nsacademy.edu"
          : `${f.toLowerCase()}.${last[i].toLowerCase()}@nsacademy.edu`,
    passwordHash,
    name: `${f} ${last[i]}`,
    role: "student" as const,
    avatarHue: (i * 37 + 12) % 360,
    phone: `+91 98${(100 + i).toString().padStart(3, "0")} ${20000 + i * 17}`,
    bio: i === 0 ? "Class 12. Aiming for engineering. Weak on rotational motion, strong on electrostatics." : "",
    active: i !== 22,
    createdAt: at(-30 + (i % 10)),
  }));

  const users = [admin, ...teachers, ...students];

  const subjects = [
    {
      id: "sub_phy",
      name: "Physics",
      code: "PHY",
      description: "Mechanics, waves, electrostatics, and modern physics for Class 12 and entrance work.",
    },
    {
      id: "sub_che",
      name: "Chemistry",
      code: "CHM",
      description: "Physical, organic, and inorganic chemistry with weekly numerical practice.",
    },
    {
      id: "sub_mat",
      name: "Mathematics",
      code: "MTH",
      description: "Calculus, algebra, and coordinate geometry with proof-level drills.",
    },
    {
      id: "sub_bio",
      name: "Biology",
      code: "BIO",
      description: "Human physiology, genetics, and ecology for board and NEET tracks.",
    },
  ];

  const terms = [
    {
      id: "term_2026",
      name: "Academic year 2026-27",
      startDate: at(-60).slice(0, 10),
      endDate: at(280).slice(0, 10),
      current: true,
    },
  ];

  const batches = [
    {
      id: "bat_a",
      name: "Batch A · Morning",
      termId: "term_2026",
      startDate: at(-50).slice(0, 10),
      endDate: at(250).slice(0, 10),
    },
    {
      id: "bat_b",
      name: "Batch B · Afternoon",
      termId: "term_2026",
      startDate: at(-50).slice(0, 10),
      endDate: at(250).slice(0, 10),
    },
  ];

  const courses: Course[] = [
    {
      id: "crs_phy",
      slug: "class-12-physics",
      title: "Class 12 Physics",
      description:
        "A year-long mechanics-to-modern-physics course. Problem sets every week, two assessments a term, and notes that match the board plus entrance depth.",
      publicBlurb: "Mechanics through modern physics, taught for board marks and entrance speed.",
      subjectId: "sub_phy",
      teacherId: "usr_ananya",
      batchId: "bat_a",
      cover: "/images/course-physics.png",
      published: true,
      scheduleLabel: "Mon, Wed, Fri · 08:30",
    },
    {
      id: "crs_che",
      slug: "class-12-chemistry",
      title: "Class 12 Chemistry",
      description:
        "Physical chemistry numericals, organic reaction maps, and inorganic tables. Lab notes live beside the theory packets.",
      publicBlurb: "Numerical physical chemistry and a clean organic map, not a pile of reactions.",
      subjectId: "sub_che",
      teacherId: "usr_rohan",
      batchId: "bat_a",
      cover: "/images/course-chemistry.png",
      published: true,
      scheduleLabel: "Tue, Thu · 08:30; Sat · 10:00",
    },
    {
      id: "crs_mat",
      slug: "class-12-mathematics",
      title: "Class 12 Mathematics",
      description:
        "Limits through differential equations, with coordinate geometry on Fridays. Proofs are required, not optional.",
      publicBlurb: "Calculus and geometry with the proofs written out, not skipped.",
      subjectId: "sub_mat",
      teacherId: "usr_meera",
      batchId: "bat_a",
      cover: "/images/course-math.png",
      published: true,
      scheduleLabel: "Mon, Thu · 11:00; Sat · 08:30",
    },
    {
      id: "crs_bio",
      slug: "class-12-biology",
      title: "Class 12 Biology",
      description:
        "Physiology and genetics with diagram practice. Built for students on the medical track who still need board scores.",
      publicBlurb: "Physiology and genetics, diagram-first, for board and NEET together.",
      subjectId: "sub_bio",
      teacherId: "usr_leela",
      batchId: "bat_b",
      cover: "/images/course-biology.png",
      published: true,
      scheduleLabel: "Tue, Fri · 14:00",
    },
  ];

  const enrollments: Enrollment[] = [];
  students.forEach((s, i) => {
    if (!s.active) return;
    const ids = i % 3 === 0 ? ["crs_phy", "crs_che", "crs_mat"] : i % 3 === 1 ? ["crs_phy", "crs_che", "crs_bio"] : ["crs_che", "crs_mat", "crs_bio"];
    ids.forEach((courseId) => {
      enrollments.push({
        id: `enr_${s.id}_${courseId}`,
        studentId: s.id,
        courseId,
        enrolledAt: at(-28),
      });
    });
  });

  const sessions: ClassSession[] = [];
  const sessionPlan: { courseId: string; title: string; room: string; hour: number }[] = [
    { courseId: "crs_phy", title: "Rotational motion: torque and angular momentum", room: "Hall 2", hour: 8 },
    { courseId: "crs_che", title: "Chemical kinetics: integrated rate laws", room: "Lab 1", hour: 8 },
    { courseId: "crs_mat", title: "Definite integrals and area under curves", room: "Hall 3", hour: 11 },
    { courseId: "crs_bio", title: "Human reproduction: hormonal control", room: "Hall 4", hour: 14 },
    { courseId: "crs_phy", title: "Electrostatics: Gauss's law", room: "Hall 2", hour: 8 },
    { courseId: "crs_che", title: "Aldehydes and ketones", room: "Lab 1", hour: 8 },
    { courseId: "crs_mat", title: "Differential equations: order and degree", room: "Hall 3", hour: 11 },
    { courseId: "crs_phy", title: "Current electricity: Kirchhoff", room: "Hall 2", hour: 8 },
  ];
  const dayOffsets = [-12, -9, -7, -5, -2, 0, 1, 2, 3, 5, 6, 8];
  dayOffsets.forEach((day, i) => {
    const plan = sessionPlan[i % sessionPlan.length];
    sessions.push({
      id: `ses_${i}`,
      courseId: plan.courseId,
      title: plan.title,
      startsAt: at(day, plan.hour, 30),
      endsAt: at(day, plan.hour + 1, 30),
      room: plan.room,
      notes: day < 0 ? "Attendance locked." : "Bring the previous problem set.",
    });
  });

  const materials: Material[] = [
    {
      id: "mat_phy_1",
      courseId: "crs_phy",
      title: "Notes: Rotational motion",
      type: "notes",
      fileName: "rotational-motion-notes.md",
      mime: "text/markdown",
      tags: ["mechanics", "rotation", "week-6"],
      version: 2,
      uploadedBy: "usr_ananya",
      createdAt: at(-10),
      body: `# Rotational motion

Torque is \\(\\tau = r F \\sin\\theta\\). For a rigid body about a fixed axis, \\(\\tau_{net} = I\\alpha\\).

Moment of inertia of a thin rod about its centre, perpendicular to length: \\(I = \\frac{1}{12}ML^2\\). About an end, use the parallel axis theorem: \\(I = I_{cm} + Md^2\\).

Angular momentum \\(L = I\\omega\\). If net external torque is zero, L is conserved. This is the move for collision-plus-rotation problems.

Worked example: a disc of mass 2 kg and radius 0.2 m rolls without slipping at 4 m/s. Translational KE is 16 J. Rotational KE about centre is 8 J. Total 24 J.

Common error: treating rolling as only translation. If it rolls without slipping, v = rω, and you must count both kinetic terms.`,
    },
    {
      id: "mat_phy_2",
      courseId: "crs_phy",
      title: "Problem set: Gauss's law",
      type: "pdf",
      fileName: "gauss-law-set.md",
      mime: "text/markdown",
      tags: ["electrostatics", "gauss"],
      version: 1,
      uploadedBy: "usr_ananya",
      createdAt: at(-4),
      body: `# Gauss's law set

1. A uniformly charged sphere of radius R carries charge Q. Find E for r < R and r > R.
2. An infinite plane sheet has surface charge density σ. Show E = σ / (2ε0), independent of distance.
3. A spherical cavity is carved inside a uniformly charged sphere. Argue why the field inside the cavity is uniform.

Use a Gaussian surface that shares the symmetry of the charge. If you cannot name the symmetry, Gauss will not help.`,
    },
    {
      id: "mat_che_1",
      courseId: "crs_che",
      title: "Notes: Integrated rate laws",
      type: "notes",
      fileName: "kinetics-notes.md",
      mime: "text/markdown",
      tags: ["kinetics", "physical"],
      version: 1,
      uploadedBy: "usr_rohan",
      createdAt: at(-8),
      body: `# Integrated rate laws

Zero order: [A] = [A]0 − kt. t½ = [A]0 / 2k.
First order: ln[A] = ln[A]0 − kt. t½ = 0.693 / k. Independent of concentration.
Second order (2A → products): 1/[A] = 1/[A]0 + kt.

To identify order: plot [A], ln[A], and 1/[A] against t. The linear plot is the order.

Units of k: zero order mol L⁻¹ s⁻¹; first order s⁻¹; second order L mol⁻¹ s⁻¹.`,
    },
    {
      id: "mat_mat_1",
      courseId: "crs_mat",
      title: "Notes: Area under curves",
      type: "notes",
      fileName: "integrals-area.md",
      mime: "text/markdown",
      tags: ["calculus", "integrals"],
      version: 1,
      uploadedBy: "usr_meera",
      createdAt: at(-6),
      body: `# Area under curves

Area between y = f(x) and the x-axis from a to b is ∫_a^b |f(x)| dx. Split at roots if the curve crosses the axis.

Area between y = f(x) and y = g(x) is ∫ |f − g| dx on the interval between intersection points.

Example: area bounded by y = x² and y = x. Intersections at 0 and 1. Area = ∫_0^1 (x − x²) dx = 1/6.

Do not forget to check which curve is above.`,
    },
    {
      id: "mat_bio_1",
      courseId: "crs_bio",
      title: "Notes: Menstrual cycle hormones",
      type: "notes",
      fileName: "menstrual-cycle.md",
      mime: "text/markdown",
      tags: ["physiology", "hormones"],
      version: 1,
      uploadedBy: "usr_leela",
      createdAt: at(-5),
      body: `# Hormonal control of the menstrual cycle

FSH from the anterior pituitary grows ovarian follicles. The growing follicle secretes oestrogen, which rebuilds the endometrium.

A mid-cycle LH surge triggers ovulation. The remnant becomes the corpus luteum and secretes progesterone, which maintains the endometrium.

If no fertilisation, the corpus luteum degenerates, progesterone falls, and the endometrium is shed.

LH surge is the event to mark on any diagram question.`,
    },
    {
      id: "mat_phy_vid",
      courseId: "crs_phy",
      title: "Lecture cut: rolling without slipping",
      type: "video",
      fileName: "rolling-link.txt",
      mime: "text/plain",
      tags: ["mechanics", "video"],
      version: 1,
      uploadedBy: "usr_ananya",
      createdAt: at(-3),
      url: "https://www.youtube.com/watch?v=GjuV-KLFGgo",
      body: "External lecture used in class. Watch from 0:00 to 12:00 before Wednesday.",
    },
  ];

  const assignments: Assignment[] = [
    {
      id: "asg_phy_1",
      courseId: "crs_phy",
      title: "Rotational dynamics set",
      description:
        "Eight problems on torque, angular momentum conservation, and rolling. Show the axis you chose. File upload: PDF or images of handwritten work. Max 20 marks.",
      dueAt: at(2, 23, 59),
      maxMarks: 20,
      attachments: [{ name: "problem-list.md", body: "Q1–Q8 as discussed in Hall 2. Q6 is the disc-plus-rod collision." }],
      published: true,
      createdBy: "usr_ananya",
      createdAt: at(-6),
    },
    {
      id: "asg_che_1",
      courseId: "crs_che",
      title: "Kinetics numericals",
      description: "Six numericals on half-life and order determination from tables. Submit a single PDF.",
      dueAt: at(5, 23, 59),
      maxMarks: 15,
      attachments: [],
      published: true,
      createdBy: "usr_rohan",
      createdAt: at(-4),
    },
    {
      id: "asg_mat_1",
      courseId: "crs_mat",
      title: "Area between curves",
      description: "Sketch and evaluate four regions. Include a labelled sketch for each.",
      dueAt: at(-1, 23, 59),
      maxMarks: 10,
      attachments: [],
      published: true,
      createdBy: "usr_meera",
      createdAt: at(-10),
    },
    {
      id: "asg_phy_2",
      courseId: "crs_phy",
      title: "Gauss's law written",
      description: "Derive E for the sphere and the sheet. One page each. Typed or scan.",
      dueAt: at(10, 23, 59),
      maxMarks: 10,
      attachments: [],
      published: true,
      createdBy: "usr_ananya",
      createdAt: at(-1),
    },
  ];

  const submissions: Submission[] = [
    {
      id: "sub_priya_mat",
      assignmentId: "asg_mat_1",
      studentId: "usr_priya",
      files: [],
      textNote: "Sketches attached as description: used split at intersections. Area for y=x^2 and y=x came to 1/6.",
      submittedAt: at(-2, 18, 12),
      status: "graded",
      grade: 8,
      feedback:
        "Sketches are clean. You dropped the absolute value on Q3 where the curves cross twice. Recheck the second interval. Method is right.",
      gradedBy: "usr_meera",
      gradedAt: at(-1, 9, 40),
      late: false,
    },
    {
      id: "sub_kabir_mat",
      assignmentId: "asg_mat_1",
      studentId: "usr_kabir",
      files: [],
      textNote: "Submitted after the cut. Intersections listed.",
      submittedAt: at(0, 8, 5),
      status: "late",
      grade: null,
      feedback: "",
      gradedBy: null,
      gradedAt: null,
      late: true,
    },
  ];

  const questions: Question[] = [
    q("q1", "crs_phy", "sub_phy", "mechanics", "easy", "A torque of 4 N·m acts on a wheel of I = 2 kg·m². The angular acceleration is", ["1 rad/s²", "2 rad/s²", "8 rad/s²", "0.5 rad/s²"], [1], "τ = Iα so α = 4/2 = 2 rad/s²."),
    q("q2", "crs_phy", "sub_phy", "mechanics", "medium", "A disc rolls without slipping. The ratio of rotational KE about the centre to translational KE is", ["1:1", "1:2", "2:1", "1:4"], [1], "For a disc I = (1/2)MR² and v = rω, so KErot = (1/4)Mv² and KEtrans = (1/2)Mv². Ratio 1:2."),
    q("q3", "crs_phy", "sub_phy", "mechanics", "hard", "A child sits at the edge of a merry-go-round. She walks toward the centre. If friction is the only torque about the axis, angular momentum of the system", ["increases", "decreases", "stays the same", "becomes zero"], [2], "Friction is internal to child-plus-wheel. External torque about the axis is zero, so L is conserved. ω increases as I drops."),
    q("q4", "crs_phy", "sub_phy", "electrostatics", "easy", "The SI unit of electric flux is", ["N/C", "N·m²/C", "C/N", "V/m"], [1], "Flux is E·A, so N·m²/C, also V·m."),
    q("q5", "crs_phy", "sub_phy", "electrostatics", "medium", "Field inside a uniformly charged solid sphere, at r < R, is proportional to", ["1/r²", "1/r", "r", "r²"], [2], "Enclosed charge scales as r³, area as r², so E ~ r."),
    q("q6", "crs_phy", "sub_phy", "electrostatics", "hard", "An infinite sheet has σ. A Gaussian pillbox through the sheet gives E =", ["σ/ε0", "σ/(2ε0)", "σ/(4ε0)", "2σ/ε0"], [1], "Two faces contribute. EA + EA = σA/ε0, so E = σ/(2ε0)."),
    q("q7", "crs_che", "sub_che", "kinetics", "easy", "Half-life of a first-order reaction", ["depends on [A]0", "is 0.693/k", "is [A]0/2k", "is 1/k[A]0"], [1], "t½ = ln2 / k ≈ 0.693/k."),
    q("q8", "crs_che", "sub_che", "kinetics", "medium", "A plot of 1/[A] vs t is linear. The reaction is", ["zero order", "first order", "second order", "fractional order"], [2], "Integrated second-order law is 1/[A] = 1/[A]0 + kt."),
    q("q9", "crs_che", "sub_che", "organic", "medium", "The carbonyl carbon of an aldehyde is", ["sp³ and nucleophilic", "sp² and electrophilic", "sp and nucleophilic", "sp² and nucleophilic"], [1], "Planar sp²; carbon is electron-poor, so electrophile."),
    q("q10", "crs_mat", "sub_mat", "calculus", "easy", "∫ x dx equals", ["x² + C", "x²/2 + C", "1/x + C", "ln|x| + C"], [1], "Power rule: x²/2 + C."),
    q("q11", "crs_mat", "sub_mat", "calculus", "medium", "Area between y = x and y = x² from 0 to 1 is", ["1/2", "1/3", "1/6", "1"], [2], "∫(x − x²)dx from 0 to 1 = 1/2 − 1/3 = 1/6."),
    q("q12", "crs_mat", "sub_mat", "calculus", "hard", "The degree of the differential equation (d²y/dx²)³ + dy/dx = 0 is", ["1", "2", "3", "not defined"], [2], "Degree is the power of the highest-order derivative once the equation is polynomial in derivatives: 3."),
    q("q13", "crs_bio", "sub_bio", "physiology", "easy", "The LH surge is responsible for", ["menstruation", "ovulation", "implantation", "lactation"], [1], "Mid-cycle LH surge triggers ovulation."),
    q("q14", "crs_bio", "sub_bio", "physiology", "medium", "Progesterone in the luteal phase is secreted mainly by the", ["follicle", "corpus luteum", "endometrium", "posterior pituitary"], [1], "Corpus luteum secretes progesterone after ovulation."),
    q("q15", "crs_phy", "sub_phy", "mechanics", "easy", "Angular momentum of a particle is r × p. True or false?", ["True", "False"], [0], "By definition L = r × p."),
    q("q16", "crs_phy", "sub_phy", "mechanics", "medium", "Select all true statements about rolling without slipping.", ["v = rω", "friction can be static", "kinetic friction must act", "total KE is translational only"], [0, 1], "No slip means v = rω and the contact point is instantaneously at rest, so friction is static. Kinetic friction would mean slipping. KE has both terms."),
  ];

  function q(
    id: string,
    quizId: string,
    subjectId: string,
    topic: string,
    difficulty: "easy" | "medium" | "hard",
    prompt: string,
    options: string[],
    correct: number[],
    explanation: string,
  ): Question {
    return {
      id,
      quizId: null,
      inBank: true,
      type: correct.length > 1 ? "multi" : options.length === 2 ? "truefalse" : "single",
      prompt,
      options,
      correct,
      explanation,
      topic,
      difficulty,
      points: difficulty === "hard" ? 3 : difficulty === "medium" ? 2 : 1,
      subjectId,
    };
  }

  const quizzes: Quiz[] = [
    {
      id: "quiz_prac",
      courseId: "crs_phy",
      title: "Mechanics practice",
      description: "Untimed. Answers and explanations show as soon as you submit each question. Unscored.",
      mode: "practice",
      timeLimitMin: null,
      published: true,
      resultsReleased: true,
      questionIds: ["q1", "q2", "q3", "q15"],
      createdBy: "usr_ananya",
      createdAt: at(-12),
      pendingReview: false,
    },
    {
      id: "quiz_timed",
      courseId: "crs_phy",
      title: "Electrostatics timed test",
      description: "12 minutes. Auto-submits. Scored immediately.",
      mode: "timed",
      timeLimitMin: 12,
      published: true,
      resultsReleased: true,
      questionIds: ["q4", "q5", "q6"],
      createdBy: "usr_ananya",
      createdAt: at(-8),
      pendingReview: false,
    },
    {
      id: "quiz_graded",
      courseId: "crs_che",
      title: "Kinetics assessment",
      description: "Single attempt. Results stay hidden until the teacher releases them.",
      mode: "graded",
      timeLimitMin: 20,
      published: true,
      resultsReleased: false,
      questionIds: ["q7", "q8", "q9"],
      createdBy: "usr_rohan",
      createdAt: at(-5),
      pendingReview: false,
    },
    {
      id: "quiz_adapt",
      courseId: "crs_mat",
      title: "Calculus adaptive drill",
      description: "Difficulty steps up after a correct answer and down after a miss. Six questions.",
      mode: "adaptive",
      timeLimitMin: null,
      published: true,
      resultsReleased: true,
      questionIds: ["q10", "q11", "q12"],
      createdBy: "usr_meera",
      createdAt: at(-3),
      pendingReview: false,
    },
  ];

  const attempts: Attempt[] = [
    {
      id: "att_priya_prac",
      quizId: "quiz_prac",
      studentId: "usr_priya",
      answers: [
        { questionId: "q1", selected: [1] },
        { questionId: "q2", selected: [0] },
        { questionId: "q3", selected: [2] },
        { questionId: "q15", selected: [0] },
      ],
      startedAt: at(-4, 16, 0),
      submittedAt: at(-4, 16, 18),
      score: 5,
      maxScore: 7,
      status: "submitted",
    },
    {
      id: "att_priya_timed",
      quizId: "quiz_timed",
      studentId: "usr_priya",
      answers: [
        { questionId: "q4", selected: [1] },
        { questionId: "q5", selected: [2] },
        { questionId: "q6", selected: [0] },
      ],
      startedAt: at(-2, 19, 0),
      submittedAt: at(-2, 19, 9),
      score: 4,
      maxScore: 6,
      status: "submitted",
    },
  ];

  const attendance: AttendanceRecord[] = [];
  sessions
    .filter((s) => new Date(s.startsAt) < new Date())
    .forEach((ses) => {
      const enrolled = enrollments.filter((e) => e.courseId === ses.courseId);
      enrolled.forEach((e, i) => {
        const roll = (e.studentId.length + ses.id.length + i) % 11;
        const status: AttendanceStatus = roll === 0 ? "absent" : roll === 1 ? "late" : roll === 2 ? "excused" : "present";
        attendance.push({
          id: `attnd_${ses.id}_${e.studentId}`,
          sessionId: ses.id,
          studentId: e.studentId,
          status,
          markedBy: courses.find((c) => c.id === ses.courseId)!.teacherId,
          markedAt: ses.endsAt,
        });
      });
    });

  const threads: ChatThread[] = [
    {
      id: "thr_priya",
      userId: "usr_priya",
      title: "Why is rolling KE not just 1/2 mv²?",
      updatedAt: at(-1, 21, 0),
      messages: [
        {
          id: "m1",
          role: "user",
          content: "Why do we add rotational KE when a disc rolls? Is that double counting?",
          at: at(-1, 20, 50),
        },
        {
          id: "m2",
          role: "assistant",
          content:
            "It is not double counting. Translation is the motion of the centre of mass; rotation is motion about that centre. For rolling without slipping both exist, and v = rω ties them. Ananya's rotational motion notes walk through a 2 kg disc: 16 J translational, 8 J rotational, 24 J total. If you only keep 1/2 mv² you undercount by a third for a disc.",
          at: at(-1, 20, 51),
        },
      ],
    },
  ];

  const notifications = [
    {
      id: "nt_1",
      userId: "usr_priya",
      title: "Grade posted: Area between curves",
      body: "Meera Nair awarded 8 / 10. Feedback is on the assignment.",
      href: "/student/assignments/asg_mat_1",
      type: "grade" as const,
      read: false,
      createdAt: at(-1, 9, 41),
    },
    {
      id: "nt_2",
      userId: "usr_priya",
      title: "Due in two days: Rotational dynamics set",
      body: "Physics assignment closes Friday night. Max 20 marks.",
      href: "/student/assignments/asg_phy_1",
      type: "assignment" as const,
      read: false,
      createdAt: at(0, 8, 0),
    },
    {
      id: "nt_3",
      userId: "usr_priya",
      title: "Class tomorrow: Electrostatics",
      body: "Hall 2, 08:30. Gauss's law. Bring the problem set.",
      href: "/student/courses/crs_phy",
      type: "class" as const,
      read: true,
      createdAt: at(-1, 18, 0),
    },
    {
      id: "nt_4",
      userId: "usr_priya",
      title: "Announcement: Saturday extra hour",
      body: "Physics extra problem hour this Saturday 10:00, Hall 2.",
      href: "/student/notifications",
      type: "announcement" as const,
      read: false,
      createdAt: at(0, 7, 30),
    },
    {
      id: "nt_t1",
      userId: "usr_ananya",
      title: "Submissions waiting",
      body: "Rotational dynamics set is still open. Maths late work is in the queue for Meera.",
      href: "/teacher/grading",
      type: "assignment" as const,
      read: false,
      createdAt: at(0, 7, 0),
    },
    {
      id: "nt_a1",
      userId: "usr_admin",
      title: "Inactive student",
      body: "Pooja Das is marked inactive. Review in Students if this was intended.",
      href: "/admin/students",
      type: "system" as const,
      read: false,
      createdAt: at(-3, 11, 0),
    },
  ];

  const announcements = [
    {
      id: "ann_1",
      title: "Saturday extra hour: Physics",
      body: "Ananya will run an extra problem hour this Saturday at 10:00 in Hall 2, focused on rolling and the parallel axis theorem. Optional, but useful if torque still feels slippery.",
      audience: "course" as const,
      targetId: "crs_phy",
      authorId: "usr_ananya",
      createdAt: at(0, 7, 15),
    },
    {
      id: "ann_2",
      title: "Term calendar locked",
      body: "Assessment weeks are 12 and 24. No class on the second Saturday of next month. Check the schedule for room changes.",
      audience: "all" as const,
      targetId: null,
      authorId: "usr_admin",
      createdAt: at(-6, 10, 0),
    },
  ];

  return {
    users,
    subjects,
    terms,
    batches,
    courses,
    enrollments,
    sessions,
    materials,
    assignments,
    submissions,
    questions,
    quizzes,
    attempts,
    attendance,
    announcements,
    notifications,
    threads,
    practice: [],
    contacts: [
      {
        id: "ct_1",
        name: "Suresh Sharma",
        email: "suresh.sharma@example.com",
        topic: "Admissions",
        message: "Can Priya add Biology as a fourth subject mid-term?",
        createdAt: at(-2, 14, 0),
        handled: false,
      },
    ],
    resetTokens: [],
    audit: [
      {
        id: "aud_1",
        at: at(-1, 9, 40),
        actorId: "usr_meera",
        action: "grade.submission",
        detail: "Graded asg_mat_1 for Priya Sharma: 8/10",
      },
    ],
    site: {
      heroEyebrow: "NS Academy",
      heroTitle: "A desk for the work, not a portal for the noise.",
      heroBody: "Courses, notes, assignments, quizzes, and progress in one place. Built for students, teachers, and the people who run the academy.",
      aboutTitle: "Small faculty. Serious hours.",
      aboutBody:
        "NS Academy is a coaching academy for Class 12 science. Four subjects: physics, chemistry, mathematics, biology. We keep batches small enough that a teacher can still mark the work they set. The platform is the same building, on a screen: what is due, what was said in class, what to study next.",
      contactEmail: "desk@nsacademy.edu",
      contactPhone: "+91 11 4055 2200",
      contactAddress: "14, Siri Fort Road, New Delhi 110049",
      academyName: "NS Academy",
    },
    settings: {
      gradingScale: [
        { letter: "A", min: 90 },
        { letter: "B", min: 80 },
        { letter: "C", min: 70 },
        { letter: "D", min: 60 },
        { letter: "F", min: 0 },
      ],
      aiSystemPrompt:
        "You are the NS Academy study assistant. Answer from the student's enrolled courses and notes. Be precise. Show the working. If the notes do not cover it, say so and point to the closest topic. Never invent marks or due dates.",
      aiAllowedTopics: ["Physics", "Chemistry", "Mathematics", "Biology", "study planning", "feedback review"],
      aiDailyLimit: 40,
      emailTemplates: [
        {
          id: "em_welcome",
          name: "Welcome",
          subject: "Your NS Academy desk is ready",
          body: "Hello {{name}}, your account is active. Sign in at the academy site with the password you chose.",
        },
        {
          id: "em_reset",
          name: "Password reset",
          subject: "Reset your NS Academy password",
          body: "Use this link within an hour: {{link}}",
        },
        {
          id: "em_grade",
          name: "Grade posted",
          subject: "A grade was posted",
          body: "{{assignment}} is graded. Open Assignments to read the feedback.",
        },
      ],
      brandTagline: "The work, in order.",
    },
    aiUsage: [],
  };
}

export const DEMO_PASSWORD = PASSWORD;
