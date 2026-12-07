import { supabase } from './auth.js';

// Throw on Supabase errors so existing try/catch blocks keep working.
async function sb(promise) {
  const { data, error } = await promise;
  if (error) throw error;
  return data;
}

// Live table subscription: loads rows (RLS-filtered on the server), then
// reloads whenever the table changes. Returns an unsubscribe function,
// like Firestore's onSnapshot.
function liveTable(table, onRows, filter) {
  let alive = true;
  const load = async () => {
    let q = supabase.from(table).select('*');
    if (filter) q = filter(q);
    const { data, error } = await q;
    if (!alive) return;
    if (error) { console.warn(`${table} load:`, error.message); return; }
    onRows(data || []);
  };
  load();
  const channel = supabase
    .channel('live-' + table + '-' + Math.random().toString(36).slice(2))
    .on('postgres_changes', { event: '*', schema: 'public', table }, load)
    .subscribe();
  return () => { alive = false; supabase.removeChannel(channel); };
}

// ── COURSE DATA ────────────────────────────────────────────────
const COURSE_DATA = {
  'Algebra 1': [
    { value: 'Ch.1', label: 'Ch.1 — Solving Linear Equations',
      sections: ['1.1 Simplifying Expressions', '1.2 Solving Equations in One Variable', '1.3 Words into Symbols', '1.4 Word Problems with Equations'] },
    { value: 'Ch.2', label: 'Ch.2 — Solving Linear Inequalities',
      sections: ['2.1 Solving Inequalities', '2.2 Solving Combined Inequalities', '2.3 Word Problems with Inequalities', '2.4 Absolute Value Equations', '2.5 Absolute Value Inequalities'] },
    { value: 'Ch.3', label: 'Ch.3 — Functions and Linear',
      sections: ['3.1 Functions and Relations', '3.2 Transformation', '3.3 The Slope of a Line', '3.4 Graphs of Linear Functions'] },
    { value: 'Ch.4', label: 'Ch.4 — Writing Linear Functions',
      sections: ['4.1 Finding an Equation of the Line', '4.2 Two Linear Graphs', '4.3 Regression and Interpretation'] },
    { value: 'Ch.5', label: 'Ch.5 — System of Linear Equations',
      sections: ['5.1 Systems of Linear Equations', '5.2 Solutions of System', '5.3 Word Problems about System', '5.4 Systems of Inequalities'] },
    { value: 'Ch.6', label: 'Ch.6 — Exponential Function',
      sections: ['6.1 Law of Exponents', '6.2 Roots and Rational Exponents', '6.3 Exponential Functions', '6.4 Compound Interest', '6.5 Exponential Equations', '6.6 Sequences', '6.7 Arithmetic and Geometric Sequences'] },
    { value: 'Ch.7', label: 'Ch.7 — Factoring and Expanding Polynomials',
      sections: ['7.1 Polynomials', '7.2 Multiplying Polynomials', '7.3 Factoring using GCF', '7.4 Factoring Quadratic', '7.5 Factoring Polynomials', '7.6 Solving Polynomial Equations', '7.7 Word Problems about Polynomial Equation'] },
    { value: 'Ch.8', label: 'Ch.8 — Quadratic Function',
      sections: ['8.1 Graphing Quadratic Functions', '8.2 Vertex of Quadratic Graphs', '8.3 Comparing Functions'] },
    { value: 'Ch.9', label: 'Ch.9 — Solving Quadratic Equations',
      sections: ['9.1 Properties of Roots', '9.2 Imaginary Numbers', '9.3 Finding Zeros of Quadratic', '9.4 Finding Zeros by Completing the Square', '9.5 Quadratic Formula', '9.6 Discriminant', '9.7 Solving Nonlinear Systems'] },
    { value: 'Ch.10', label: 'Ch.10 — Radical Functions',
      sections: ['10.1 Graph of Radical Function', '10.2 Radical Equations', '10.3 Inverse of a Function'] },
    { value: 'Ch.11', label: 'Ch.11 — Basic Statistics',
      sections: ['11.1 Measuring Center of Data', '11.2 Measuring Spread of Data', '11.3 Probability', '11.4 Conditional Probability'] },
  ],
  'Algebra 2': [
    { value: 'Ch.1',  label: 'Ch.1 — Functions and Linear',
      sections: ['1.1 Functions','1.1 Domain','1.2 Transformation','1.3 Slope','1.4 Linear','1.5 Equation','1.6 Two Lines','1.8 Abs. Value','1.9 Abs. Ineq.'],
      mcq: [
        { q:'Q1', section:'1.1 Functions',      pts:2 }, { q:'Q2', section:'1.1 Domain',       pts:2 },
        { q:'Q3', section:'1.2 Transformation', pts:2 }, { q:'Q4', section:'1.3 Slope',         pts:2 },
        { q:'Q5', section:'1.4 Linear',         pts:2 }, { q:'Q6', section:'1.5 Equation',      pts:2 },
        { q:'Q7', section:'1.6 Two Lines',      pts:2 }, { q:'Q8', section:'1.8 Abs. Value',    pts:2 },
        { q:'Q9', section:'1.9 Abs. Ineq.',     pts:2 },
      ],
      frq: [
        { q:'Q10', section:'1.1+1.2',       maxPts:6, parts:['(a)2','(b)2','(c)2'] },
        { q:'Q11', section:'1.3+1.5',       maxPts:6, parts:['(a)2','(b)2','(c)2'] },
        { q:'Q12', section:'1.4+1.6',       maxPts:6, parts:['(a)3','(b)3']        },
        { q:'Q13', section:'1.7 Piecewise', maxPts:7, parts:['(a)3','(b)4']        },
        { q:'Q14', section:'1.8+1.9',       maxPts:7, parts:['(a)3','(b)2','(c)2'] },
      ]
    },
    { value: 'Ch.2',  label: 'Ch.2 — Systems and Matrices',
      sections: ['2.1 Systems','2.1 Types','2.2 Word Problems','2.3 Inequalities','2.4 Linear Prog.','2.5 Matrices','2.6 Inverse'],
      mcq: [
        { q:'Q1', section:'2.1 Systems of Eq.',      pts:2 }, { q:'Q2', section:'2.1 Types of Sol.',    pts:2 },
        { q:'Q3', section:'2.2 Word Problems',        pts:2 }, { q:'Q4', section:'2.3 Inequalities',    pts:2 },
        { q:'Q5', section:'2.4 Linear Prog.',         pts:2 }, { q:'Q6', section:'2.5 Algebra of Mat.', pts:2 },
        { q:'Q7', section:'2.5 Matrix Mult.',         pts:2 }, { q:'Q8', section:'2.6 Inverse Matrix',  pts:2 },
        { q:'Q9', section:'2.6 Matrix Eq.',           pts:2 },
      ],
      frq: [
        { q:'Q10', section:'2.1+2.2 Systems & WP',      maxPts:6,  parts:['(a)3','(b)3']        },
        { q:'Q11', section:'2.3+2.4 Ineq. & LP',        maxPts:7,  parts:['(a)3','(b)2','(c)2'] },
        { q:'Q12', section:'2.5 Algebra of Matrices',   maxPts:6,  parts:['(a)2','(b)2','(c)2'] },
        { q:'Q13', section:'2.6 Inverse & Matrix Eq.',  maxPts:6,  parts:['(a)2','(b)4']        },
        { q:'Q14', section:'2.1 # of Solutions',        maxPts:7,  parts:['(a)2','(b)2','(c)3'] },
      ]
    },
    { value: 'Ch.3',  label: 'Ch.3 — Factoring and Expanding Polynomials',
      sections: ['3.1 Exponents','3.2 Polynomials','3.3 Special Prod.','3.4 GCF','3.5 Quadratic','3.6 Poly. Factor','3.7 Poly. Eq.','3.8 Word Prob.','3.9 Inequalities'],
      mcq: [
        { q:'Q1', section:'3.1 Law of Exponents',    pts:2 }, { q:'Q2', section:'3.2+3.3 Poly. & Mult.', pts:2 },
        { q:'Q3', section:'3.3 Special Products',    pts:2 }, { q:'Q4', section:'3.4 Factoring GCF',     pts:2 },
        { q:'Q5', section:'3.5 Factoring Quad.',     pts:2 }, { q:'Q6', section:'3.5 Factoring (a≠1)',   pts:2 },
        { q:'Q7', section:'3.6 Factoring Poly.',     pts:2 }, { q:'Q8', section:'3.7 Poly. Equations',   pts:2 },
        { q:'Q9', section:'3.9 Poly. Inequalities',  pts:2 },
      ],
      frq: [
        { q:'Q10', section:'3.1+3.2 Exp. & Poly.',       maxPts:6,  parts:['(a)3','(b)3']        },
        { q:'Q11', section:'3.4+3.5 Factoring',           maxPts:6,  parts:['(a)2','(b)2','(c)2'] },
        { q:'Q12', section:'3.6+3.7 Poly. & Equations',  maxPts:7,  parts:['(a)2','(b)3','(c)2'] },
        { q:'Q13', section:'3.8+3.9 WP & Inequalities',  maxPts:6,  parts:['(a)3','(b)3']        },
        { q:'Q14', section:'3.3+3.5 Special & Factor',   maxPts:7,  parts:['(a)2','(b)3','(c)2'] },
      ]
    },
    { value: 'Ch.4',  label: 'Ch.4 — Quadratic Function',
      sections: ['4.1 Imaginary','4.2 Complex','4.3 Graphing','4.4 Vertex','4.5 Optimization','4.6 Zeros Factor','4.7 Completing Sq.','4.8 Quad. Formula','4.10 Inequalities','4.11 Discriminant','4.12 Sum & Product'],
      mcq: [
        { q:'Q1', section:'4.1+4.2 Imaginary & Complex', pts:2 }, { q:'Q2', section:'4.2 Complex Numbers',      pts:2 },
        { q:'Q3', section:'4.3+4.4 Graphing & Vertex',   pts:2 }, { q:'Q4', section:'4.5 Optimization',         pts:2 },
        { q:'Q5', section:'4.6+4.7 Zeros (Factor/CTS)',  pts:2 }, { q:'Q6', section:'4.8 Quadratic Formula',    pts:2 },
        { q:'Q7', section:'4.10 Quad. Inequalities',     pts:2 }, { q:'Q8', section:'4.11 Discriminant',        pts:2 },
        { q:'Q9', section:'4.12 Sum & Product of Roots', pts:2 },
      ],
      frq: [
        { q:'Q10', section:'4.1+4.2 Complex Numbers',     maxPts:6,  parts:['(a)2','(b)2','(c)2'] },
        { q:'Q11', section:'4.3+4.4 Graphing & Vertex',   maxPts:7,  parts:['(a)3','(b)2','(c)2'] },
        { q:'Q12', section:'4.5+4.8 Optim. & Quad. Fml', maxPts:6,  parts:['(a)3','(b)3']        },
        { q:'Q13', section:'4.10+4.11 Ineq. & Discrim.', maxPts:6,  parts:['(a)3','(b)3']        },
        { q:'Q14', section:'4.12 Sum & Product of Roots', maxPts:7,  parts:['(a)2','(b)2','(c)3'] },
      ]
    },
    { value: 'Ch.5',  label: 'Ch.5 — Polynomials',
      sections: ['5.1 Graphing','5.1 Zeros','5.2 Division','5.2 Synthetic','5.3 Remainder','5.3 Factor Thm.','5.4 Root Thms.','5.4 All Roots','5.5 Complex Roots'],
      mcq: [
        { q:'Q1', section:'5.1 Graphing Poly.',       pts:2 }, { q:'Q2', section:'5.1 Zeros & Mult.',      pts:2 },
        { q:'Q3', section:'5.2 Dividing Poly.',       pts:2 }, { q:'Q4', section:'5.2 Synthetic Division', pts:2 },
        { q:'Q5', section:'5.3 Remainder Thm.',       pts:2 }, { q:'Q6', section:'5.3 Factor Theorem',     pts:2 },
        { q:'Q7', section:'5.4 Theorems/Roots',       pts:2 }, { q:'Q8', section:'5.4 Finding All Roots',  pts:2 },
        { q:'Q9', section:'5.5 Complex Roots',        pts:2 },
      ],
      frq: [
        { q:'Q10', section:'5.1 Graphing Polynomials',       maxPts:10, parts:['(a)3','(b)4','(c)3'] },
        { q:'Q11', section:'5.2+5.3 Division & Thms.',       maxPts:8,  parts:['(a)3','(b)3','(c)2'] },
        { q:'Q12', section:'5.4 Theorems about Roots',       maxPts:7,  parts:['(a)2','(b)3','(c)2'] },
        { q:'Q13', section:'5.5 Complex Roots',              maxPts:7,  parts:['(a)3','(b)4']        },
      ]
    },
    { value: 'Ch.6',  label: 'Ch.6 — Rational Expressions',
      sections: ['6.1 Simplify','6.2 Mult./Div.','6.3 Add/Sub','6.4 Complex Frac.','6.5 Rational Eq.','6.6 Graphs'],
      mcq: [
        { q:'Q1', section:'6.1 Simplifying',           pts:2 }, { q:'Q2', section:'6.2 Mult. & Div.',         pts:2 },
        { q:'Q3', section:'6.3 Sums & Diff.',          pts:2 }, { q:'Q4', section:'6.3 Sums & Diff. (LCD)',   pts:2 },
        { q:'Q5', section:'6.4 Complex Fractions',     pts:2 }, { q:'Q6', section:'6.4 Complex Frac. (Neg.)', pts:2 },
        { q:'Q7', section:'6.5 Rational Equations',    pts:2 }, { q:'Q8', section:'6.5 Word Problems',        pts:2 },
        { q:'Q9', section:'6.6 Graph of Rational Fn.', pts:2 },
      ],
      frq: [
        { q:'Q10', section:'6.1+6.2 Simplify/Mult./Div.',  maxPts:10, parts:['(a)3','(b)3','(c)4'] },
        { q:'Q11', section:'6.3 Sums & Differences',       maxPts:9,  parts:['(a)3','(b)3','(c)3'] },
        { q:'Q12', section:'6.4+6.5 Complex Frac. & Eq.',  maxPts:10, parts:['(a)3','(b)4','(c)3'] },
        { q:'Q13', section:'6.6 Graph of Rational Fn.',    maxPts:9,  parts:['(a)4','(b)5']        },
        { q:'Q14', section:'6.3+6.5 Rational Eq. & WP',   maxPts:12, parts:['(a)4','(b)4','(c)4'] },
      ]
    },
    { value: 'Ch.7',  label: 'Ch.7 — Radicals',                            sections: ['7.1','7.2','7.3','7.4','7.5','7.6'] },
    { value: 'Ch.8',  label: 'Ch.8 — Exponential and Logarithm',           sections: ['8.1','8.2','8.3','8.4','8.5','8.6','8.7','8.8'] },
    { value: 'Ch.9',  label: 'Ch.9 — Sequence and Series',                 sections: ['9.1','9.2','9.3','9.4'] },
    { value: 'Ch.10', label: 'Ch.10 — Coordinate Geometry',                sections: ['10.1','10.2','10.3'] },
    { value: 'Ch.11', label: 'Ch.11 — Basic Statistics',                   sections: ['11.1','11.2','11.3','11.4'] },
  ],
  'Precalculus': [
    { value: 'Ch.1',  label: 'Ch.1 — Functions',                           sections: ['1.1','1.2','1.3','1.4','1.5','1.6','1.7'] },
    { value: 'Ch.2',  label: 'Ch.2 — Polynomial and Rational Functions',   sections: ['2.1','2.2','2.3','2.4','2.5','2.6','2.7'] },
    { value: 'Ch.3',  label: 'Ch.3 — Exponential and Logarithmic',        sections: ['3.1','3.2','3.3','3.4','3.5','3.6'] },
    { value: 'Ch.4',  label: 'Ch.4 — Trigonometry Definition and Graphs', sections: ['4.1','4.2','4.3'] },
    { value: 'Ch.5',  label: 'Ch.5 — Trigonometry Identities',            sections: ['5.1','5.2','5.3','5.4','5.5','5.6'] },
    { value: 'Ch.6',  label: 'Ch.6 — Trig Equations and Geometry',        sections: ['6.1','6.2','6.3','6.4','6.5'] },
    { value: 'Ch.7',  label: 'Ch.7 — Polar and Complex Number',           sections: ['7.1','7.2','7.3','7.4'] },
    { value: 'Ch.8',  label: 'Ch.8 — Vector',                             sections: ['8.1','8.2','8.3','8.4','8.5','8.6'] },
    { value: 'Ch.9',  label: 'Ch.9 — Conic Section',                      sections: ['9.1','9.2','9.3','9.4','9.5'] },
    { value: 'Ch.10', label: 'Ch.10 — Matrix and System of Equation',     sections: ['10.1','10.2','10.3','10.4'] },
    { value: 'Ch.11', label: 'Ch.11 — Sequence and Series',               sections: ['11.1','11.2','11.3','11.4','11.5','11.6'] },
  ],
  'AP Precalculus': [
    { value: 'Ch.1',  label: 'Ch.1 — Functions',                          sections: ['1.1','1.2','1.3','1.4','1.5','1.6','1.7','1.8'] },
    { value: 'Ch.2',  label: 'Ch.2 — Polynomial and Rational Functions',  sections: ['2.1','2.2','2.3','2.4','2.5','2.6','2.7'] },
    { value: 'Ch.3',  label: 'Ch.3 — Exponential and Logarithmic',        sections: ['3.1','3.2','3.3','3.4','3.5','3.6','3.7','3.8','3.9'] },
    { value: 'Ch.4',  label: 'Ch.4 — Trigonometry Definition and Graphs', sections: ['4.1','4.2','4.3','4.4','4.5','4.6','4.7'] },
    { value: 'Ch.5',  label: 'Ch.5 — Trigonometry Identities',            sections: ['5.1','5.2','5.3','5.4','5.5'] },
    { value: 'Ch.6',  label: 'Ch.6 — Trig Equations and Inequalities',    sections: ['6.1','6.2','6.3'] },
    { value: 'Ch.7',  label: 'Ch.7 — Polar Curve',                        sections: ['7.1','7.2','7.3'] },
    { value: 'Ch.8',  label: 'Ch.8 — Parametric Equation ※ Not on AP',   sections: ['8.1','8.2','8.3'] },
    { value: 'Ch.9',  label: 'Ch.9 — Conic Section ※ Not on AP',         sections: ['9.1','9.2','9.3','9.4','9.5'] },
    { value: 'Ch.10', label: 'Ch.10 — Vector ※ Not on AP',               sections: ['10.1','10.2','10.3','10.4'] },
    { value: 'Ch.11', label: 'Ch.11 — Matrices ※ Not on AP',             sections: ['11.1','11.2','11.3','11.4'] },
  ],
  'AP Calculus AB': [
    { value: 'Ch.1',  label: 'Ch.1 — Limit',                         sections: ['Limit Intro','Limit Laws','One-Sided Limits','Limits at Infinity'] },
    { value: 'Ch.2',  label: 'Ch.2 — Continuity and Discontinuity',  sections: ['Continuity Definition','Types of Discontinuity','IVT','Removable Discontinuity'] },
    { value: 'Ch.3',  label: 'Ch.3 — Differentiation',               sections: ['Derivative Definition','Derivative Rules','Higher Derivatives','Tangent Lines'] },
    { value: 'Ch.4',  label: 'Ch.4 — Technique of Differentiation',  sections: ['Product Rule','Quotient Rule','Chain Rule','Implicit Differentiation'] },
    { value: 'Ch.5',  label: 'Ch.5 — Differentiability and Tangent', sections: ['Differentiability','Linear Approximation','L\'Hôpital\'s Rule'] },
    { value: 'Ch.6',  label: 'Ch.6 — Extrema and First Derivative',  sections: ['Critical Points','First Derivative Test','Absolute Extrema'] },
    { value: 'Ch.7',  label: 'Ch.7 — Concavity and Second Derivative',sections: ['Concavity','Second Derivative Test','Inflection Points'] },
    { value: 'Ch.8',  label: 'Ch.8 — Motions and Derivatives',       sections: ['Position','Velocity','Acceleration','Particle Motion'] },
    { value: 'Ch.9',  label: 'Ch.9 — Optimization and Related Rates',sections: ['Optimization Setup','Solving Optimization','Related Rates'] },
    { value: 'Ch.10', label: 'Ch.10 — Applications of Differentiation',sections: ['Mean Value Theorem','Rolle\'s Theorem','Applied Problems'] },
    { value: 'Ch.11', label: 'Ch.11 — Antiderivatives',              sections: ['Antiderivative Rules','U-Substitution','Initial Value Problems'] },
    { value: 'Ch.12', label: 'Ch.12 — Definite Integral',            sections: ['Riemann Sums','Definite Integral','Properties of Integrals'] },
    { value: 'Ch.13', label: 'Ch.13 — Fundamental Theorem of Calculus',sections: ['FTC Part 1','FTC Part 2','Net Change Theorem'] },
    { value: 'Ch.14', label: 'Ch.14 — Approximating Area',           sections: ['Left/Right Riemann','Midpoint Rule','Trapezoidal Rule'] },
    { value: 'Ch.15', label: 'Ch.15 — Area and Volume',              sections: ['Area Between Curves','Disk Method','Washer Method','Shell Method'] },
    { value: 'Ch.16', label: 'Ch.16 — More Applications and Motion', sections: ['Displacement','Total Distance','Accumulation Functions'] },
    { value: 'Ch.17', label: 'Ch.17 — Differential Equation',        sections: ['Separable DEs','Slope Fields','Growth and Decay'] },
  ],
  'AP Calculus BC': [
    { value: 'Ch.1',  label: 'Ch.1 — Limit',                         sections: ['Limit Intro','Limit Laws','One-Sided Limits','Limits at Infinity'] },
    { value: 'Ch.2',  label: 'Ch.2 — Continuity and Discontinuity',  sections: ['Continuity Definition','Types of Discontinuity','IVT','Removable Discontinuity'] },
    { value: 'Ch.3',  label: 'Ch.3 — Differentiation',               sections: ['Derivative Definition','Derivative Rules','Higher Derivatives','Tangent Lines'] },
    { value: 'Ch.4',  label: 'Ch.4 — Technique of Differentiation',  sections: ['Product Rule','Quotient Rule','Chain Rule','Implicit Differentiation'] },
    { value: 'Ch.5',  label: 'Ch.5 — Differentiability and Tangent', sections: ['Differentiability','Linear Approximation','L\'Hôpital\'s Rule'] },
    { value: 'Ch.6',  label: 'Ch.6 — Extrema and First Derivative',  sections: ['Critical Points','First Derivative Test','Absolute Extrema'] },
    { value: 'Ch.7',  label: 'Ch.7 — Concavity and Second Derivative',sections: ['Concavity','Second Derivative Test','Inflection Points'] },
    { value: 'Ch.8',  label: 'Ch.8 — Motions and Derivatives',       sections: ['Position','Velocity','Acceleration','Particle Motion'] },
    { value: 'Ch.9',  label: 'Ch.9 — Optimization and Related Rates',sections: ['Optimization Setup','Solving Optimization','Related Rates'] },
    { value: 'Ch.10', label: 'Ch.10 — Applications of Differentiation',sections: ['Mean Value Theorem','Rolle\'s Theorem','Applied Problems'] },
    { value: 'Ch.11', label: 'Ch.11 — Antiderivatives',              sections: ['Antiderivative Rules','U-Substitution','Initial Value Problems'] },
    { value: 'Ch.12', label: 'Ch.12 — Definite Integral',            sections: ['Riemann Sums','Definite Integral','Properties of Integrals'] },
    { value: 'Ch.13', label: 'Ch.13 — Fundamental Theorem of Calculus',sections: ['FTC Part 1','FTC Part 2','Net Change Theorem'] },
    { value: 'Ch.14', label: 'Ch.14 — Approximating Area',           sections: ['Left/Right Riemann','Midpoint Rule','Trapezoidal Rule'] },
    { value: 'Ch.15', label: 'Ch.15 — Area and Volume',              sections: ['Area Between Curves','Disk Method','Washer Method','Shell Method'] },
    { value: 'Ch.16', label: 'Ch.16 — More Applications and Motion', sections: ['Displacement','Total Distance','Accumulation Functions'] },
    { value: 'Ch.17', label: 'Ch.17 — Differential Equation',        sections: ['Separable DEs','Slope Fields','Growth and Decay'] },
    { value: 'Ch.18', label: 'Ch.18 — Euler Method, Logistic Curve (BC)', sections: ['Euler\'s Method','Logistic Growth','Carrying Capacity'] },
    { value: 'Ch.19', label: 'Ch.19 — Integration for BC',           sections: ['Integration by Parts','Partial Fractions','Improper Integrals'] },
    { value: 'Ch.20', label: 'Ch.20 — Infinite Series',              sections: ['Convergence Tests','p-Series','Geometric Series','Alternating Series'] },
    { value: 'Ch.21', label: 'Ch.21 — Power Series',                 sections: ['Power Series Definition','Radius of Convergence','Interval of Convergence'] },
    { value: 'Ch.22', label: 'Ch.22 — Taylor Series',                sections: ['Taylor Polynomials','Maclaurin Series','Common Taylor Series'] },
    { value: 'Ch.23', label: 'Ch.23 — Parametric Equation',          sections: ['Parametric Derivatives','Arc Length','Parametric Area'] },
    { value: 'Ch.24', label: 'Ch.24 — Polar Equation',               sections: ['Polar Derivatives','Polar Area','Polar Arc Length'] },
  ],
};

const SUBJECTS = Object.keys(COURSE_DATA);
const GRADES   = ['G8','G9','G10','G11','G12','College'];

// ── CONFIG HELPERS ─────────────────────────────────────────────
function generateDefaultConfig(sections) {
  const secs = sections.length > 0 ? sections : ['Part A','Part B','Part C'];
  const mcq  = secs.map((s, i) => ({ q: `Q${i+1}`, section: s, pts: 2 }));
  const n    = secs.length;
  const frqCount  = n <= 3 ? 3 : n <= 6 ? 4 : 5;
  const frqTotal  = Math.round(n * 2 * 1.5); // MCQ*1.5 → FRQ ≈ 60% of total

  const frq = [];
  let rem = frqTotal;
  for (let i = 0; i < frqCount; i++) {
    const isLast = i === frqCount - 1;
    const pts    = isLast ? Math.max(3, rem) : Math.max(3, Math.round(rem / (frqCount - i)));
    rem -= pts;
    const partCount = pts <= 4 ? 2 : 3;
    const pBase = Math.floor(pts / partCount);
    const pRem  = pts - pBase * partCount;
    const parts = Array.from({ length: partCount }, (_, j) =>
      `(${String.fromCharCode(97 + j)})${pBase + (j === partCount - 1 ? pRem : 0)}`
    );
    frq.push({ q: `Q${n + 1 + i}`, section: secs[i % secs.length], maxPts: pts, parts });
  }
  return { mcq, frq };
}

function getChapterData(subject, chapterValue) {
  const chapters = COURSE_DATA[subject] || [];
  return chapters.find(c => c.value === chapterValue) || null;
}

// ── STATE ──────────────────────────────────────────────────────
let currentUser        = null;
let currentUserProfile = null;
let students  = [];
let scores    = [];
let materials = [];
let unsubStudents  = null;
let unsubScores    = null;
let unsubMaterials = null;
let matAdminFilter = 'all'; // 자료 관리 탭 과목 필터
let apScores        = [];
let unsubApScores   = null;
let currentRole        = 'teacher';
let currentStudentView = null;
let activeSubject = '';
let activeChapter = '';

// ── SCORING LOGIC (do not modify) ─────────────────────────────
function getTier(pct) {
  if (pct >= 76) return 'green';
  if (pct >= 56) return 'amber';
  return 'red';
}
function getTierLabel(pct) {
  if (pct >= 76) return '✓  76% 이상 — 다음 챕터 바로 진행';
  if (pct >= 56) return '↻  56–75% — 다음 챕터 진행 + 취약 단원 병행 보충';
  return '✗  55% 이하 — 기존 챕터 복습 1회 후 다음 챕터 시작';
}
function getNextStep(pct) {
  if (pct >= 76) return '다음 챕터로 바로 진행합니다. 틀린 문항은 오답풀이로 확인하세요.';
  if (pct >= 56) return '다음 챕터 진도를 나가면서, 취약 단원을 병행하여 보충합니다.';
  return '기존 챕터를 1회 복습한 후 다음 챕터를 시작합니다.';
}
function getSelfStudyTask(pct) {
  if (pct >= 76) return null;
  if (pct >= 56) return '자기주도 과제: 틀린 단원의 교재에서 각 Example 별 첫 문제를 직접 다시 풀고, 각 문제별 주요 개념을 영어로 한 문장씩 노트에 정리해오세요.\n예) "Example 1-1. The slope shows the rate of change of a line."';
  return '자기주도 과제: 취약 단원의 교재 핵심 개념 박스(shaded box)를 중심으로 스스로 복습한 이후, 다음 수업 시간에 본인만의 언어로 설명해보세요.';
}

// ── AUTH ERROR MESSAGES ────────────────────────────────────────
function getAuthErrorMessage(code) {
  const map = {
    'invalid_credentials':        '이메일 또는 비밀번호가 올바르지 않습니다.',
    'email_not_confirmed':        '이메일 인증이 필요합니다. 받은편지함의 인증 링크를 눌러주세요.',
    'user_already_exists':        '이미 사용 중인 이메일입니다.',
    'email_exists':               '이미 사용 중인 이메일입니다.',
    'weak_password':              '비밀번호는 6자 이상이어야 합니다.',
    'validation_failed':          '올바른 이메일 형식이 아닙니다.',
    'email_address_invalid':      '올바른 이메일 형식이 아닙니다.',
    'over_request_rate_limit':    '시도 횟수가 초과됐습니다. 잠시 후 다시 시도해주세요.',
    'over_email_send_rate_limit': '메일 발송 한도를 넘었습니다. 잠시 후 다시 시도해주세요.',
  };
  return map[code] || '오류가 발생했습니다. 다시 시도해주세요.';
}

// ── AUTH UI ────────────────────────────────────────────────────
document.getElementById('auth-tab-login').addEventListener('click', () => {
  document.getElementById('auth-tab-login').classList.add('active');
  document.getElementById('auth-tab-signup').classList.remove('active');
  document.getElementById('auth-login-form').style.display  = '';
  document.getElementById('auth-signup-form').style.display = 'none';
  document.getElementById('login-error').textContent = '';
});
document.getElementById('auth-tab-signup').addEventListener('click', () => {
  document.getElementById('auth-tab-signup').classList.add('active');
  document.getElementById('auth-tab-login').classList.remove('active');
  document.getElementById('auth-signup-form').style.display = '';
  document.getElementById('auth-login-form').style.display  = 'none';
  document.getElementById('signup-error').textContent = '';
});

// Role selection in signup form
document.getElementById('signup-role').addEventListener('change', () => {
  const role = document.getElementById('signup-role').value;
  document.getElementById('signup-student-fields').style.display = role === 'student' ? '' : 'none';
  document.getElementById('signup-parent-fields').style.display  = role === 'parent'  ? '' : 'none';
});

document.getElementById('btn-forgot-pw').addEventListener('click', async () => {
  const email   = document.getElementById('login-email').value.trim();
  const msgEl   = document.getElementById('reset-msg');
  const errorEl = document.getElementById('login-error');
  if (!email) {
    errorEl.textContent = '이메일을 먼저 입력해주세요.';
    return;
  }
  errorEl.textContent = '';
  msgEl.textContent   = '발송 중...';
  try {
    await sb(supabase.auth.resetPasswordForEmail(email, {
      redirectTo: location.origin + location.pathname
    }));
    msgEl.textContent = `✓ ${email} 로 재설정 메일을 발송했습니다. 받은편지함을 확인해주세요.`;
    msgEl.classList.add('reset-success');
  } catch (err) {
    msgEl.textContent = '';
    errorEl.textContent = getAuthErrorMessage(err.code);
  }
});

document.getElementById('btn-login').addEventListener('click', async () => {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errorEl  = document.getElementById('login-error');
  const btn      = document.getElementById('btn-login');
  if (!email || !password) { errorEl.textContent = '이메일과 비밀번호를 입력해주세요.'; return; }
  btn.textContent = '로그인 중...'; btn.disabled = true; errorEl.textContent = '';
  try {
    await sb(supabase.auth.signInWithPassword({ email, password }));
  } catch (err) {
    errorEl.textContent = getAuthErrorMessage(err.code);
    btn.textContent = '로그인'; btn.disabled = false;
  }
});
document.getElementById('login-password').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('btn-login').click();
});

document.getElementById('btn-signup').addEventListener('click', async () => {
  const name     = document.getElementById('signup-name').value.trim();
  const email    = document.getElementById('signup-email').value.trim().toLowerCase();
  const password = document.getElementById('signup-password').value;
  const role     = document.getElementById('signup-role').value;
  const errorEl  = document.getElementById('signup-error');
  const btn      = document.getElementById('btn-signup');

  if (!name || !email || !password) { errorEl.textContent = '이름, 이메일, 비밀번호를 입력해주세요.'; return; }

  let linkedChildEmail = '';
  if (role === 'parent') {
    linkedChildEmail = document.getElementById('signup-child-email').value.trim().toLowerCase();
    if (!linkedChildEmail) { errorEl.textContent = '자녀 이메일을 입력해주세요.'; return; }
  }

  const grade  = role === 'student' ? (document.getElementById('signup-grade').value  || '') : '';
  const school = role === 'student' ? (document.getElementById('signup-school').value.trim() || '') : '';

  btn.textContent = '가입 중...'; btn.disabled = true; errorEl.textContent = ''; errorEl.style.color = '';
  try {
    // Profile row (and the student record for students) is created by the
    // on_auth_user_created trigger from this metadata; see supabase/schema.sql.
    const data = await sb(supabase.auth.signUp({
      email, password,
      options: {
        data: { name, role, grade, school, linkedChildEmail },
        emailRedirectTo: location.origin + location.pathname
      }
    }));
    if (!data.session) {
      // Email confirmation is on: no session until the link is clicked.
      errorEl.style.color = 'var(--green)';
      errorEl.textContent = `✓ ${email} 로 인증 메일을 보냈습니다. 링크를 누른 뒤 로그인해주세요.`;
      btn.textContent = '회원가입'; btn.disabled = false;
    }
  } catch (err) {
    errorEl.textContent = getAuthErrorMessage(err.code);
    btn.textContent = '회원가입'; btn.disabled = false;
  }
});

document.getElementById('btn-logout').addEventListener('click', async () => {
  if (unsubStudents)   { unsubStudents();   unsubStudents   = null; }
  if (unsubScores)     { unsubScores();     unsubScores     = null; }
  if (unsubMaterials)  { unsubMaterials();  unsubMaterials  = null; }
  if (unsubApScores)   { unsubApScores();   unsubApScores   = null; }
  await supabase.auth.signOut();
});

// ── AUTH STATE ─────────────────────────────────────────────────
// Supabase advises not to await other Supabase calls inside this callback,
// so the work is deferred with setTimeout. Token refreshes for the same
// user do not re-initialize the app.
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY') {
    setTimeout(async () => {
      const pw = prompt('새 비밀번호를 입력해주세요 (6자 이상).');
      if (!pw) return;
      const { error } = await supabase.auth.updateUser({ password: pw });
      alert(error ? '비밀번호 변경 오류: ' + error.message : '비밀번호가 변경됐습니다.');
    }, 0);
  }
  const user = session?.user || null;
  if (user && currentUser?.uid === user.id) return;
  setTimeout(() => handleAuthUser(user), 0);
});

async function handleAuthUser(user) {
  if (user) {
    currentUser = { uid: user.id, email: (user.email || '').toLowerCase() };

    const { data: profile } = await supabase
      .from('users').select('*').eq('id', user.id).maybeSingle();
    currentUserProfile = profile
      ? { uid: user.id, ...profile }
      : { uid: user.id, name: user.email, role: 'student' };

    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('app-gate').style.display    = 'flex';
    document.getElementById('btn-login').textContent = '로그인';
    document.getElementById('btn-login').disabled    = false;
    initApp();
  } else {
    currentUser = null; currentUserProfile = null;
    students = []; scores = [];
    if (chartChapter) { chartChapter.destroy(); chartChapter = null; }
    if (chartDist)    { chartDist.destroy();    chartDist    = null; }
    if (chartTrend)   { chartTrend.destroy();   chartTrend   = null; }
    document.getElementById('auth-screen').style.display = 'flex';
    document.getElementById('app-gate').style.display    = 'none';
  }
}

// ── APP INIT ───────────────────────────────────────────────────
function initApp() {
  const name = currentUserProfile?.name || currentUser?.email || '—';
  const role = currentUserProfile?.role || 'student';

  document.getElementById('user-avatar').textContent = name.slice(0, 2).toUpperCase();
  document.getElementById('user-name').textContent   = name;
  document.getElementById('user-role').textContent   =
    role === 'teacher' ? '선생님' : role === 'parent' ? '학부모' : '학생';

  currentRole = role;

  if (role === 'teacher') {
    document.getElementById('role-teacher').classList.add('active');
    document.getElementById('role-student').classList.remove('active');
    document.getElementById('student-select-wrap').style.display = 'none';
    document.getElementById('view-mode-section').style.display = '';
    document.querySelectorAll('.teacher-only').forEach(el => el.style.display = '');
  } else {
    // student or parent: hide teacher controls and entire view-mode section
    document.getElementById('view-mode-section').style.display   = 'none';
    document.getElementById('student-select-wrap').style.display = 'none';
    document.querySelectorAll('.teacher-only').forEach(el => el.style.display = 'none');
  }

  // materials-admin nav: teacher only
  const navMatAdmin = document.querySelector('[data-view="materials-admin"]');
  if (navMatAdmin) navMatAdmin.style.display = role === 'teacher' ? '' : 'none';
  // AP nav: teacher always; student/parent only if enrolled in AP (updated after students load)
  const navAp = document.getElementById('nav-ap');
  if (navAp) navAp.style.display = role === 'teacher' ? '' : 'none';

  setupListeners();
  setTodayDates();
  populateSubjectDropdowns();
  showView('dashboard');
}

// ── LIVE DATA LISTENERS ────────────────────────────────────────
function setupListeners() {
  if (unsubStudents)   unsubStudents();
  if (unsubScores)     unsubScores();
  if (unsubMaterials)  unsubMaterials();
  if (unsubApScores)   unsubApScores();

  // Row Level Security already limits each table to what this user may see.
  unsubStudents = liveTable('students', rows => {
    students = rows;

    // Resolve currentStudentView for student / parent roles
    if (currentRole === 'student') {
      const linked = students.find(s => s.linkedEmail === currentUser.email.toLowerCase());
      currentStudentView = linked ? linked.id : null;
    } else if (currentRole === 'parent') {
      const childEmail = currentUserProfile?.linkedChildEmail || '';
      const linked = students.find(s => s.linkedEmail === childEmail);
      currentStudentView = linked ? linked.id : null;
    }

    populateStudentSelects();
    if (currentRole === 'teacher') populateStudentViewSelect();
    populateStatsFilter();
    renderStudents();
    renderDashboard();
    updateApNavVisibility();
  });

  unsubScores = liveTable('scores', rows => {
    scores = rows;
    renderDashboard();
    renderStats();
  });

  // Materials — teacher gets all; student/parent only files shared with them (RLS)
  const isTeacher = currentUserProfile?.role === 'teacher';
  unsubMaterials = liveTable('materials', rows => {
    materials = rows;
    renderMaterials();
    if (isTeacher) renderMaterialsAdmin();
  });

  unsubApScores = liveTable('apScores', rows => {
    apScores = rows;
    // Re-render AP view if it's currently active
    const apView = document.getElementById('view-ap');
    if (apView?.classList.contains('active')) renderApView();
    // Re-render teacher results panel if it exists
    if (currentRole === 'teacher') renderApTeacherResults();
  });
}

// ── NAVIGATION ─────────────────────────────────────────────────
const views = ['dashboard', 'add-score', 'students', 'stats', 'materials', 'materials-admin', 'ap'];
function showView(name) {
  views.forEach(v => {
    document.getElementById('view-' + v)?.classList.toggle('active', v === name);
  });
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.view === name);
  });
  if (name === 'dashboard')        renderDashboard();
  if (name === 'students')         renderStudents();
  if (name === 'stats')            renderStats();
  if (name === 'materials')        renderMaterials();
  if (name === 'materials-admin') { renderMaterialsAdmin(); initMaterialsUploadForm(); }
  if (name === 'ap')               renderApView();
}
document.querySelectorAll('[data-view]').forEach(el => {
  el.addEventListener('click', e => { e.preventDefault(); showView(el.dataset.view); });
});

// ── ROLE TOGGLE ────────────────────────────────────────────────
document.getElementById('role-teacher').addEventListener('click', () => {
  if (currentUserProfile?.role !== 'teacher') return;
  currentRole = 'teacher'; currentStudentView = null;
  document.getElementById('role-teacher').classList.add('active');
  document.getElementById('role-student').classList.remove('active');
  document.getElementById('student-select-wrap').style.display = 'none';
  document.querySelectorAll('.teacher-only').forEach(el => el.style.display = '');
  renderDashboard(); renderStats();
});
document.getElementById('role-student').addEventListener('click', () => {
  if (currentUserProfile?.role !== 'teacher') return; // non-teachers can't toggle
  currentRole = 'student';
  document.getElementById('role-student').classList.add('active');
  document.getElementById('role-teacher').classList.remove('active');
  document.getElementById('student-select-wrap').style.display = 'block';
  document.querySelectorAll('.teacher-only').forEach(el => el.style.display = 'none');
  populateStudentViewSelect();
  renderDashboard();
});

function populateStudentViewSelect() {
  const sel = document.getElementById('student-view-select');
  sel.innerHTML = students.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
  if (currentStudentView) {
    sel.value = currentStudentView;
  } else if (students.length > 0 && currentRole !== 'student' && currentRole !== 'parent') {
    currentStudentView = students[0].id;
    sel.value = currentStudentView;
  }
  sel.onchange = () => { currentStudentView = sel.value; renderDashboard(); renderStats(); };
}

// ── UNLINKED STUDENT/PARENT GUARD ─────────────────────────────
function showUnlinkedMessage(container) {
  const role = currentUserProfile?.role;
  const msg  = role === 'parent'
    ? '자녀 계정이 연결되지 않았습니다.<br>선생님에게 자녀 이메일 등록을 요청해주세요.'
    : '아직 선생님이 계정을 연결하지 않았습니다.<br>선생님에게 문의해주세요.';
  container.innerHTML = `<div class="unlinked-msg">${msg}</div>`;
}

// ── STUDENT / PARENT HOME ──────────────────────────────────────
// One subject at a time: latest result, chapter progress, what to do
// next, score trend and recent tests. Colour = status (see getTier).
let homeSubject = null;

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}
function pctOf(s) { return Math.round(s.got / s.max * 100); }
function chapterName(subject, value) {
  const ch = getChapterData(subject, value);
  return ch ? ch.label.replace(/^.*?—\s*/, '') : '';
}
function statusText(pct) {
  if (pct >= 76) return '통과';
  if (pct >= 56) return '보충 필요';
  return '복습 필요';
}
function sortByDate(list) {
  const ms = ts => (typeof ts === 'string' ? Date.parse(ts) : 0) || 0;
  return [...list].sort((a, b) =>
    (a.date || '').localeCompare(b.date || '') || ms(a.createdAt) - ms(b.createdAt));
}

function renderStudentHome() {
  const wrap = document.getElementById('student-home');
  if (!wrap) return;
  const st = students.find(s => s.id === currentStudentView);
  if (!st) { showUnlinkedMessage(wrap); return; }

  const mine = scores.filter(s => s.studentId === st.id);
  // Subjects: ones with scores (most recent first), then enrolled ones without scores
  const bySubject = sortByDate(mine).reverse().map(s => s.subject);
  const subjects = [...new Set([...bySubject, ...(st.subjects || [])])]
    .filter(s => COURSE_DATA[s] && COURSE_DATA[s].length);
  if (!subjects.includes(homeSubject)) homeSubject = subjects[0] || null;

  const tabs = subjects.length > 1 ? `
    <div class="sh-tabs" role="tablist">
      ${subjects.map(s => `<button class="sh-tab${s === homeSubject ? ' active' : ''}" data-home-subject="${esc(s)}" role="tab">${esc(s)}</button>`).join('')}
    </div>` : '';

  const head = `
    <div class="sh-head">
      <div>
        <div class="sh-kicker">${currentRole === 'parent' ? '자녀 학습 현황' : '내 학습 현황'}</div>
        <h1 class="page-title">${esc(st.name)}</h1>
      </div>
      ${subjects.length === 1 ? `<span class="sh-subject">${esc(homeSubject)}</span>` : ''}
    </div>
    ${tabs}`;

  const list = sortByDate(mine.filter(s => s.subject === homeSubject));
  if (!homeSubject || list.length === 0) {
    wrap.innerHTML = head + `
      <div class="sh-card sh-empty">
        <div class="sh-empty-title">아직 시험 기록이 없어요</div>
        <div class="sh-empty-sub">${AP_SUBJECTS.includes(homeSubject)
          ? 'AP 모의고사 결과는 아래 AP 탭에서 볼 수 있어요.'
          : '첫 단원 시험을 보면 여기에 점수와 진도가 표시됩니다.'}</div>
      </div>`;
    bindHomeTabs(wrap);
    return;
  }

  const latest   = list[list.length - 1];
  const lp       = pctOf(latest);
  const tier     = getTier(lp);
  const chapters = COURSE_DATA[homeSubject];

  // Best score per chapter → strip colour
  const best = {};
  list.forEach(s => { best[s.chapter] = Math.max(best[s.chapter] ?? 0, pctOf(s)); });
  const passed = chapters.filter(c => (best[c.value] ?? -1) >= 76).length;
  const weak   = chapters.filter(c => best[c.value] != null && best[c.value] < 76);

  // Next step
  let next;
  if (lp >= 76) {
    const i = chapters.findIndex(c => c.value === latest.chapter);
    const nc = chapters[i + 1];
    next = nc ? `${nc.value} ${chapterName(homeSubject, nc.value)} 시작` : '마지막 챕터까지 통과했어요';
  } else if (lp >= 56) {
    next = `다음 챕터 진행 + ${latest.chapter} 보충`;
  } else {
    next = `${latest.chapter} 복습 후 재시험`;
  }

  const avg = Math.round(list.reduce((a, s) => a + pctOf(s), 0) / list.length);

  const strip = chapters.map(c => {
    const b = best[c.value];
    const cls = b == null ? 'none' : getTier(b);
    const tip = `${c.value} ${chapterName(homeSubject, c.value)} · ${b == null ? '미응시' : b + '%'}`;
    return `<span class="sh-seg sh-seg--${cls}" title="${esc(tip)}"></span>`;
  }).join('');

  // Trend (last 12 tests)
  const pts = list.slice(-12);
  const W = 600, H = 150, PX = 14, PY = 14;
  const x = i => pts.length === 1 ? W / 2 : PX + i * (W - 2 * PX) / (pts.length - 1);
  // Zoom the y-axis to the scores shown (always keeping the 76% pass line in view)
  const lo = Math.max(0, Math.floor((Math.min(...pts.map(pctOf), 76) - 10) / 10) * 10);
  const y = v => PY + (100 - v) * (H - 2 * PY) / (100 - lo);
  const line = pts.map((s, i) => `${x(i).toFixed(1)},${y(pctOf(s)).toFixed(1)}`).join(' ');
  // Dots are HTML so they stay round when the SVG line stretches to the card width.
  const dots = pts.map((s, i) =>
    `<span class="sh-dot sh-dot--${getTier(pctOf(s))}" style="left:${(x(i) / W * 100).toFixed(2)}%;top:${(y(pctOf(s)) / H * 100).toFixed(2)}%" title="${esc(s.chapter)} · ${s.date} · ${pctOf(s)}%"></span>`).join('');
  const trend = `
    <div class="sh-trend" role="img" aria-label="최근 ${pts.length}번 시험 점수 추이">
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" x2="${W}" y1="${y(76)}" y2="${y(76)}" class="sh-passline"/>
        ${pts.length > 1 ? `<polyline points="${line}" class="sh-line"/>` : ''}
      </svg>
      ${dots}
    </div>`;

  const recent = [...list].reverse().slice(0, 8).map(s => {
    const p = pctOf(s);
    return `<div class="sh-row">
      <div class="sh-row-main">
        <div class="sh-row-title">${esc(s.chapter)} <span class="sh-row-sub">${esc(chapterName(s.subject, s.chapter))}</span></div>
        <div class="sh-row-meta">${esc(s.date)} · ${s.got}/${s.max}점</div>
      </div>
      <div class="sh-pct sh-pct--${getTier(p)}">${p}%</div>
    </div>`;
  }).join('');

  wrap.innerHTML = head + `
    <div class="sh-grid">
      <div class="sh-card sh-hero">
        <div class="sh-label">최근 시험 · ${esc(latest.chapter)} ${esc(chapterName(homeSubject, latest.chapter))}</div>
        <div class="sh-big sh-big--${tier}">${lp}<span>%</span></div>
        <div class="sh-status sh-status--${tier}"><i class="sh-dot-i"></i>${statusText(lp)}</div>
        <div class="sh-meta">${esc(latest.date)} · ${latest.got}/${latest.max}점</div>
      </div>

      <div class="sh-card">
        <div class="sh-kv"><span>다음 할 일</span><strong>${esc(next)}</strong></div>
        <div class="sh-kv"><span>진도</span><strong>${passed} / ${chapters.length} 챕터 통과</strong></div>
        <div class="sh-strip">${strip}</div>
        <div class="sh-kv"><span>보충할 챕터</span><strong>${weak.length
          ? weak.map(c => `<span class="sh-weak sh-pct--${getTier(best[c.value])}">${esc(c.value)} ${best[c.value]}%</span>`).join('')
          : '없음'}</strong></div>
        <div class="sh-kv"><span>평균</span><strong>${avg}% <span class="sh-muted">· 시험 ${list.length}회</span></strong></div>
      </div>
    </div>

    <div class="sh-card">
      <div class="sh-card-head"><span>점수 추이</span>
        <span class="sh-legend"><i class="sh-lg sh-lg--green"></i>통과 76%+<i class="sh-lg sh-lg--amber"></i>보충 56–75%<i class="sh-lg sh-lg--red"></i>복습 55%-</span>
      </div>
      ${trend}
    </div>

    <div class="sh-card">
      <div class="sh-card-head"><span>최근 시험</span></div>
      ${recent}
    </div>`;
  bindHomeTabs(wrap);
}

function bindHomeTabs(wrap) {
  wrap.querySelectorAll('[data-home-subject]').forEach(b =>
    b.addEventListener('click', () => { homeSubject = b.dataset.homeSubject; renderStudentHome(); }));
}

// ── DASHBOARD ──────────────────────────────────────────────────
function renderDashboard() {
  const isRestricted = (currentRole === 'student' || currentRole === 'parent');

  // Students and parents get their own home; the teacher keeps the overview.
  document.getElementById('student-home').style.display = isRestricted ? '' : 'none';
  document.getElementById('teacher-dash').style.display = isRestricted ? 'none' : '';
  document.getElementById('dash-header').style.display  = isRestricted ? 'none' : '';
  if (isRestricted) { renderStudentHome(); return; }

  if (isRestricted && !currentStudentView) {
    document.getElementById('stat-total-students').textContent = '—';
    document.getElementById('stat-total-tests').textContent    = '—';
    document.getElementById('stat-avg').textContent            = '—';
    document.getElementById('stat-pass').textContent           = '—';
    document.getElementById('recent-tbody').innerHTML = '';
    document.getElementById('recent-empty').style.display = 'block';
    document.getElementById('recent-empty').textContent =
      currentRole === 'parent' ? '연결된 자녀 정보가 없습니다.' : '연결된 학생 정보가 없습니다.';
    document.getElementById('dash-sub').textContent = '—';
    renderStageMap();
    return;
  }

  const filteredScores   = isRestricted
    ? scores.filter(s => s.studentId === currentStudentView) : scores;
  const filteredStudents = isRestricted
    ? students.filter(s => s.id === currentStudentView) : students;

  document.getElementById('stat-total-students').textContent = filteredStudents.length;
  document.getElementById('stat-total-tests').textContent    = filteredScores.length;

  if (filteredScores.length) {
    const avg  = Math.round(filteredScores.reduce((a, s) => a + s.got / s.max * 100, 0) / filteredScores.length);
    const pass = Math.round(filteredScores.filter(s => s.got / s.max >= 0.76).length / filteredScores.length * 100);
    document.getElementById('stat-avg').textContent  = avg + '%';
    document.getElementById('stat-pass').textContent = pass + '%';
  } else {
    document.getElementById('stat-avg').textContent  = '—';
    document.getElementById('stat-pass').textContent = '—';
  }

  const sub = document.getElementById('dash-sub');
  if (isRestricted && currentStudentView) {
    const st = students.find(s => s.id === currentStudentView);
    sub.textContent = st ? st.name + ' 학생 현황' : '학생 현황';
  } else {
    sub.textContent = '전체 학생 현황';
  }

  const tsMs = ts => {
    if (!ts) return 0;
    if (typeof ts === 'string') return Date.parse(ts) || 0;
    if (typeof ts.toMillis === 'function') return ts.toMillis();
    if (ts.seconds != null) return ts.seconds * 1000 + (ts.nanoseconds || 0) / 1e6;
    return 0;
  };
  const recent = [...filteredScores].sort((a, b) => {
    const d = (b.date || '').localeCompare(a.date || '');
    if (d !== 0) return d;
    return tsMs(b.createdAt) - tsMs(a.createdAt);
  }).slice(0, 10);
  const tbody  = document.getElementById('recent-tbody');
  const empty  = document.getElementById('recent-empty');
  if (recent.length === 0) {
    tbody.innerHTML = ''; empty.style.display = 'block';
    empty.textContent = '아직 입력된 점수가 없어요. 점수 입력 탭에서 시작하세요.';
  } else {
    empty.style.display = 'none';
    tbody.innerHTML = recent.map(s => {
      const st   = students.find(x => x.id === s.studentId);
      const pct  = Math.round(s.got / s.max * 100);
      const step = pct >= 76 ? '다음 챕터 진행' : pct >= 56 ? '보충 병행' : '복습 후 진행';
      return `<tr>
        <td data-label="학생">${st ? st.name : '—'}</td>
        <td data-label="챕터">${s.subject ? `<span style="font-size:11px;color:var(--text-3)">${s.subject}</span> ` : ''}${s.chapter}</td>
        <td data-label="날짜">${s.date}</td>
        <td data-label="점수"><strong>${s.got}</strong>/${s.max} <span style="color:var(--text-2);font-size:12px">(${pct}%)</span></td>
        <td data-label="결과"><span class="badge badge-${getTier(pct)}">${pct}%</span></td>
        <td data-label="다음 스텝" style="font-size:13px;color:var(--text-2)">${step}</td>
      </tr>`;
    }).join('');
  }
  renderStageMap();
}

// ══════════════════════════════════════════════════════════════
// ── STAGE MAP ─────────────────────────────────────────────────
// ══════════════════════════════════════════════════════════════
function renderStageMap() {
  const wrap = document.getElementById('stage-map-wrap');
  if (!wrap) return;

  const isTeacher = currentRole === 'teacher';

  // 선생님: 학생 없으면 첫 번째 학생 자동 선택
  if (isTeacher && !currentStudentView && students.length > 0) {
    currentStudentView = students[0].id;
  }
  if (!currentStudentView) { wrap.innerHTML = ''; return; }

  const studentId = currentStudentView;

  // 선생님 모드용 학생 선택 드롭다운 HTML
  const studentPickerHtml = isTeacher && students.length > 1 ? `
    <select id="stage-student-pick" class="stage-student-pick">
      ${students.map(s => `<option value="${s.id}" ${s.id === studentId ? 'selected' : ''}>${s.name}</option>`).join('')}
    </select>` : (isTeacher && students.length === 1
      ? `<span class="stage-map-student-name">${students[0]?.name || ''}</span>`
      : '');

  // 해당 학생 점수 전체
  const stu = scores.filter(s => s.studentId === studentId);

  // 점수 없음 → 안내 문구 (선생님이면 학생 선택 드롭다운은 유지)
  if (stu.length === 0) {
    wrap.innerHTML = `
      <div class="stage-map">
        <div class="stage-map-header">
          <span class="stage-map-title">챕터 진도</span>
          ${studentPickerHtml}
        </div>
        <div class="empty-state" style="padding:1.5rem;text-align:center;font-size:13.5px">
          아직 테스트 기록이 없어요.
        </div>
      </div>`;
    document.getElementById('stage-student-pick')?.addEventListener('change', e => {
      currentStudentView = e.target.value; renderStageMap();
    });
    return;
  }

  // 과목별 섹션 구성
  const sections = [];
  for (const subject of SUBJECTS) {
    const chapters = COURSE_DATA[subject] || [];
    if (!chapters.length) continue;

    const subScores = stu.filter(s => s.subject === subject);

    // 챕터별 스테이지 상태 계산
    const stages = chapters.map((ch, idx) => {
      const chScores = subScores.filter(s => s.chapter === ch.value);
      if (chScores.length === 0) return { ch, status: 'LOCKED', bestPct: null, firstDate: null };
      const bestPct   = Math.max(...chScores.map(s => Math.round(s.got / s.max * 100)));
      const firstDate = [...chScores].sort((a, b) => (a.date||'').localeCompare(b.date||''))[0]?.date || '';
      return { ch, status: bestPct >= 76 ? 'CLEARED' : 'ATTEMPTED', bestPct, firstDate };
    });

    // 테스트한 챕터가 하나도 없으면 이 과목 스킵
    const tested = stages.filter(s => s.status !== 'LOCKED');
    if (tested.length === 0) continue;

    // 정렬: 테스트한 챕터(날짜 오름차순) → 미응시(커리큘럼 순서 유지)
    tested.sort((a, b) => {
      const d = (a.firstDate||'').localeCompare(b.firstDate||'');
      return d !== 0 ? d : a.ch.label.localeCompare(b.ch.label);
    });
    const locked = stages.filter(s => s.status === 'LOCKED');

    const cleared = stages.filter(s => s.status === 'CLEARED').length;
    sections.push({ subject, stages: [...tested, ...locked], cleared, total: stages.length });
  }

  if (sections.length === 0) { wrap.innerHTML = ''; return; }

  // 전체 통계
  const totalCleared = sections.reduce((a, s) => a + s.cleared, 0);
  const totalStages  = sections.reduce((a, s) => a + s.total,   0);
  const pct = totalStages > 0 ? Math.round(totalCleared / totalStages * 100) : 0;
  const multiSubject = sections.length > 1;

  const sectionsHtml = sections.map(({ subject, stages, cleared, total }) => {
    const cardsHtml = stages.map((stage, i) => {
      const { ch, status, bestPct } = stage;
      const icon    = '';
      const pctTxt  = bestPct !== null ? bestPct + '%' : '미응시';
      // 챕터명에서 접두어 제거 후 줄임
      const shortName = ch.label.replace(/^[\w.]+\s*[\d.]*\s*—\s*/i, '').trim();
      const truncated = shortName.length > 20 ? shortName.slice(0, 19) + '…' : shortName;
      const isClickable = status !== 'LOCKED';
      const safeSubject = subject.replace(/'/g, "\\'");
      const attrs = isClickable
        ? `onclick="navigateToStageStats('${safeSubject}','${studentId}')" style="cursor:pointer"`
        : 'style="cursor:default"';
      return `
        <div class="stage-card stage-card--${status === 'ATTEMPTED' && bestPct < 56 ? 'review' : status.toLowerCase()}" ${attrs}>
                    <div class="stage-name">${ch.value}</div>
          <div class="stage-chapter" title="${ch.label}">${truncated}</div>
          <div class="stage-pct">${pctTxt}</div>
        </div>`;
    }).join('');

    return `
      ${multiSubject ? `<div class="stage-subject-hdr">${subject} — ${cleared}/${total} 통과</div>` : ''}
      <div class="stage-cards">${cardsHtml}</div>`;
  }).join('');

  wrap.innerHTML = `
    <div class="stage-map">
      <div class="stage-map-header">
        <div class="stage-map-header-left">
          <span class="stage-map-title">챕터 진도</span>
          ${studentPickerHtml}
        </div>
        <span class="stage-map-summary">${totalCleared} / ${totalStages} 챕터 통과</span>
      </div>
      <div class="stage-progress-bar">
        <div class="stage-progress-fill" style="width:${pct}%"></div>
      </div>
      ${sectionsHtml}
    </div>`;

  // 학생 선택 드롭다운 이벤트 (선생님 전용)
  document.getElementById('stage-student-pick')?.addEventListener('change', e => {
    currentStudentView = e.target.value;
    renderStageMap();
  });
}

window.navigateToStageStats = function(subject, studentId) {
  const studentSel = document.getElementById('stats-student-filter');
  const subjectSel = document.getElementById('stats-subject-filter');
  if (studentSel) studentSel.value = studentId || 'all';
  if (subjectSel) subjectSel.value = subject;
  showView('stats');
};

// ── SCORE FORM — SUBJECT / CHAPTER DROPDOWNS ──────────────────
function populateSubjectDropdowns() {
  const opts = ['<option value="">과목 선택…</option>',
    ...SUBJECTS.map(s => `<option value="${s}">${s}</option>`)
  ].join('');
  document.getElementById('score-subject').innerHTML  = opts;
  document.getElementById('detail-subject').innerHTML = opts;
}

function updateChapterDropdown(subjectVal, chapterSelId) {
  const chapters = COURSE_DATA[subjectVal] || [];
  const sel = document.getElementById(chapterSelId);
  sel.innerHTML = '<option value="">챕터 선택…</option>' +
    chapters.map(c => `<option value="${c.value}">${c.label}</option>`).join('');
}

function filterSubjectsByStudent(studentId) {
  const st = students.find(s => s.id === studentId);
  const allowedSubjects = st?.subjects?.length ? st.subjects : SUBJECTS;
  ['score-subject', 'detail-subject'].forEach(id => {
    const sel = document.getElementById(id);
    sel.innerHTML = '<option value="">과목 선택…</option>' +
      SUBJECTS.filter(s => allowedSubjects.includes(s))
              .map(s => `<option value="${s}">${s}</option>`).join('');
  });
}

// Student selection → filter subject dropdown
document.getElementById('score-student').addEventListener('change', () => {
  filterSubjectsByStudent(document.getElementById('score-student').value);
  document.getElementById('score-chapter').innerHTML = '<option value="">챕터 선택…</option>';
});
document.getElementById('detail-student').addEventListener('change', () => {
  filterSubjectsByStudent(document.getElementById('detail-student').value);
  document.getElementById('detail-chapter').innerHTML = '<option value="">챕터 선택…</option>';
});

// Subject → update chapter dropdown
document.getElementById('score-subject').addEventListener('change', () => {
  activeSubject = document.getElementById('score-subject').value;
  updateChapterDropdown(activeSubject, 'score-chapter');
  // sync detail subject
  document.getElementById('detail-subject').value = activeSubject;
  updateChapterDropdown(activeSubject, 'detail-chapter');
});
document.getElementById('detail-subject').addEventListener('change', () => {
  activeSubject = document.getElementById('detail-subject').value;
  updateChapterDropdown(activeSubject, 'detail-chapter');
  document.getElementById('score-subject').value = activeSubject;
  updateChapterDropdown(activeSubject, 'score-chapter');
  // also re-render detail grid if chapter already selected
  activeChapter = document.getElementById('detail-chapter').value;
  if (activeChapter) renderDetailForm();
});

// Chapter (detail tab) → rebuild MCQ/FRQ grid
document.getElementById('detail-chapter').addEventListener('change', () => {
  activeChapter = document.getElementById('detail-chapter').value;
  document.getElementById('score-chapter').value = activeChapter;
  if (activeChapter && activeSubject) renderDetailForm();
});
document.getElementById('score-chapter').addEventListener('change', () => {
  activeChapter = document.getElementById('score-chapter').value;
  document.getElementById('detail-chapter').value = activeChapter;
});

function populateStudentSelects() {
  const opts = ['<option value="">학생 선택…</option>',
    ...students.map(s => `<option value="${s.id}">${s.name}</option>`)
  ].join('');
  document.getElementById('score-student').innerHTML  = opts;
  document.getElementById('detail-student').innerHTML = opts;
}

function setTodayDates() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('score-date').value   = today;
  document.getElementById('detail-date').value  = today;
}

function updatePreview() {
  const got = parseFloat(document.getElementById('score-got').value);
  const max = parseFloat(document.getElementById('score-max').value);
  const el  = document.getElementById('score-preview');
  if (!isNaN(got) && !isNaN(max) && max > 0) {
    const pct = Math.round(got / max * 100);
    el.textContent = pct + '%';
    const t = getTier(pct);
    el.style.color = t === 'green' ? 'var(--green)' : t === 'amber' ? 'var(--amber)' : 'var(--red)';
  } else { el.textContent = '—'; el.style.color = ''; }
}
document.getElementById('score-got').addEventListener('input', updatePreview);
document.getElementById('score-max').addEventListener('input', updatePreview);

document.getElementById('tab-total').addEventListener('click', () => {
  document.getElementById('tab-total').classList.add('active');
  document.getElementById('tab-detail').classList.remove('active');
  document.getElementById('form-total').style.display  = '';
  document.getElementById('form-detail').style.display = 'none';
});
document.getElementById('tab-detail').addEventListener('click', () => {
  document.getElementById('tab-detail').classList.add('active');
  document.getElementById('tab-total').classList.remove('active');
  document.getElementById('form-total').style.display  = 'none';
  document.getElementById('form-detail').style.display = '';
  renderDetailForm();
});

// ── DETAIL FORM (dynamic MCQ / FRQ) ───────────────────────────
let mcqState = {};
let frqState = {};

function renderDetailForm() {
  const chapterData = getChapterData(activeSubject, activeChapter);
  let mcqCfg, frqCfg;

  if (chapterData) {
    if (chapterData.mcq && chapterData.frq) {
      mcqCfg = chapterData.mcq; frqCfg = chapterData.frq;
    } else {
      ({ mcq: mcqCfg, frq: frqCfg } = generateDefaultConfig(chapterData.sections));
    }
  } else {
    // no chapter selected: show placeholder
    document.getElementById('mcq-grid').innerHTML =
      '<p style="color:var(--text-3);font-size:13px">과목과 챕터를 먼저 선택해주세요.</p>';
    document.getElementById('frq-grid').innerHTML = '';
    document.getElementById('auto-score').textContent = '0';
    document.getElementById('auto-max').textContent   = '0';
    document.getElementById('auto-badge').textContent = '—';
    document.getElementById('auto-badge').className   = 'badge';
    return;
  }

  mcqState = {}; frqState = {};
  mcqCfg.forEach(q => { mcqState[q.q] = null; });
  frqCfg.forEach(q => { frqState[q.q] = 0;    });

  document.getElementById('mcq-grid').innerHTML = mcqCfg.map(q => `
    <div class="q-item" id="qi-${q.q}">
      <div>
        <div class="q-label">${q.q}</div>
        <div style="font-size:11px;color:var(--text-3)">${q.section}</div>
      </div>
      <div class="q-btns">
        <button class="q-btn" data-q="${q.q}" data-v="true"  title="정답">O</button>
        <button class="q-btn" data-q="${q.q}" data-v="false" title="오답">X</button>
      </div>
    </div>`).join('');

  document.querySelectorAll('.q-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const q = btn.dataset.q;
      const v = btn.dataset.v === 'true';
      mcqState[q] = mcqState[q] === v ? null : v;
      document.querySelectorAll(`[data-q="${q}"]`).forEach(b => {
        b.classList.remove('correct', 'wrong');
        if (mcqState[q] === true  && b.dataset.v === 'true')  b.classList.add('correct');
        if (mcqState[q] === false && b.dataset.v === 'false') b.classList.add('wrong');
      });
      updateAutoScore(mcqCfg, frqCfg);
    });
  });

  document.getElementById('frq-grid').innerHTML = frqCfg.map(q => `
    <div class="frq-item">
      <div class="frq-label">
        ${q.q} <span style="font-size:11px;color:var(--text-3)">${q.section}</span>
        <div style="font-size:11px;color:var(--text-3);margin-top:2px">배점: ${q.parts.join(' / ')}</div>
      </div>
      <input class="frq-pts-input" type="number" min="0" max="${q.maxPts}"
        data-frq="${q.q}" data-max="${q.maxPts}" value="0">
      <span class="frq-max">/ ${q.maxPts}</span>
    </div>`).join('');

  document.querySelectorAll('.frq-pts-input').forEach(inp => {
    inp.addEventListener('input', () => {
      frqState[inp.dataset.frq] = Math.min(parseFloat(inp.value) || 0, parseFloat(inp.dataset.max));
      updateAutoScore(mcqCfg, frqCfg);
    });
  });

  updateAutoScore(mcqCfg, frqCfg);
}

function updateAutoScore(mcqCfg, frqCfg) {
  if (!mcqCfg || !frqCfg) return;
  let mcqTotal = 0;
  mcqCfg.forEach(q => { if (mcqState[q.q] === true) mcqTotal += q.pts; });
  let frqTotal = 0;
  frqCfg.forEach(q => { frqTotal += frqState[q.q] || 0; });
  const maxMCQ = mcqCfg.reduce((a, q) => a + q.pts, 0);
  const maxFRQ = frqCfg.reduce((a, q) => a + q.maxPts, 0);
  const got = mcqTotal + frqTotal;
  const max = maxMCQ + maxFRQ;
  document.getElementById('auto-score').textContent = got;
  document.getElementById('auto-max').textContent   = max;
  const pct   = max > 0 ? Math.round(got / max * 100) : 0;
  const badge = document.getElementById('auto-badge');
  badge.textContent = pct + '%';
  badge.className   = 'badge badge-' + getTier(pct);
}

// ── SAVE SCORE ─────────────────────────────────────────────────
document.getElementById('btn-save-score').addEventListener('click', async () => {
  const isDetail = document.getElementById('tab-detail').classList.contains('active');
  const btn      = document.getElementById('btn-save-score');
  let entryData;

  if (!isDetail) {
    const studentId = document.getElementById('score-student').value;
    const subject   = document.getElementById('score-subject').value;
    const chapter   = document.getElementById('score-chapter').value;
    const date      = document.getElementById('score-date').value;
    const got       = parseFloat(document.getElementById('score-got').value);
    const max       = parseFloat(document.getElementById('score-max').value);
    const note      = document.getElementById('score-note').value.trim();
    if (!studentId || !subject || !chapter || !date || isNaN(got) || isNaN(max)) {
      showMsg('모든 필수 항목을 입력해주세요.', 'red'); return;
    }
    entryData = { studentId, subject, chapter, date, got, max, note, mode: 'total', detail: null };
  } else {
    const studentId = document.getElementById('detail-student').value;
    const subject   = document.getElementById('detail-subject').value;
    const chapter   = document.getElementById('detail-chapter').value;
    const date      = document.getElementById('detail-date').value;
    const note      = document.getElementById('detail-note').value.trim();
    if (!studentId || !subject || !chapter || !date) {
      showMsg('학생, 과목, 챕터, 날짜를 선택해주세요.', 'red'); return;
    }
    const chapterData = getChapterData(subject, chapter);
    const { mcq: mcqCfg, frq: frqCfg } = chapterData?.mcq
      ? { mcq: chapterData.mcq, frq: chapterData.frq }
      : generateDefaultConfig(chapterData?.sections || []);
    let got = 0;
    const detailData = { mcq: {}, frq: {} };
    mcqCfg.forEach(q => { detailData.mcq[q.q] = mcqState[q.q]; if (mcqState[q.q] === true) got += q.pts; });
    frqCfg.forEach(q => { detailData.frq[q.q] = frqState[q.q] || 0; got += frqState[q.q] || 0; });
    const max = mcqCfg.reduce((a, q) => a + q.pts, 0) + frqCfg.reduce((a, q) => a + q.maxPts, 0);
    entryData = { studentId, subject, chapter, date, got, max, note, mode: 'detail', detail: detailData };
  }

  btn.textContent = '저장 중...'; btn.disabled = true;
  try {
    await sb(supabase.from('scores').insert({
      ...entryData, createdBy: currentUser.uid
    }));
    const st = students.find(s => s.id === entryData.studentId);
    showResultCard(entryData, st);
    showMsg('저장됐습니다!', 'green');
    document.getElementById('score-got').value           = '';
    document.getElementById('score-note').value          = '';
    document.getElementById('score-preview').textContent = '—';
    document.getElementById('score-preview').style.color = '';
    document.getElementById('detail-note').value         = '';
    if (isDetail) renderDetailForm();
  } catch (err) { showMsg('저장 오류: ' + err.message, 'red'); }
  btn.textContent = '저장'; btn.disabled = false;
});

function showMsg(msg, color) {
  const el = document.getElementById('save-msg');
  el.textContent = msg;
  el.style.color = color === 'red' ? 'var(--red)' : 'var(--green)';
  setTimeout(() => { el.textContent = ''; }, 3000);
}

function showResultCard(entry, st) {
  const pct  = Math.round(entry.got / entry.max * 100);
  const tier = getTier(pct);
  const task = getSelfStudyTask(pct);
  document.getElementById('result-pct').textContent     = pct + '%';
  document.getElementById('result-name').textContent    = st ? st.name : '—';
  document.getElementById('result-chapter').textContent =
    (entry.subject ? entry.subject + ' · ' : '') + entry.chapter + '  ·  ' + entry.got + '/' + entry.max + '점  ·  ' + entry.date;
  const tierEl = document.getElementById('result-tier');
  tierEl.textContent = getTierLabel(pct);
  tierEl.style.color = tier === 'green' ? 'var(--green)' : tier === 'amber' ? 'var(--amber)' : 'var(--red)';
  document.getElementById('result-step').textContent = getNextStep(pct);
  const taskEl = document.getElementById('result-task');
  if (task) { taskEl.textContent = task; taskEl.className = 'result-task task-' + tier; taskEl.style.display = ''; }
  else      { taskEl.style.display = 'none'; }
  document.getElementById('result-card').style.display = '';
}

// ── STUDENTS ───────────────────────────────────────────────────

function initials(name) { return name.slice(0, 2).toUpperCase(); }

function renderStudents() {
  const container = document.getElementById('student-cards');

  if ((currentRole === 'student' || currentRole === 'parent') && !currentStudentView) {
    showUnlinkedMessage(container); return;
  }

  let viewStudents = (currentRole === 'student' || currentRole === 'parent')
    ? students.filter(s => s.id === currentStudentView)
    : students;

  // Subject filter (teacher only)
  const subjectFilter = document.getElementById('students-subject-filter')?.value || 'all';
  if (currentRole === 'teacher' && subjectFilter !== 'all') {
    viewStudents = viewStudents.filter(s => (s.subjects || []).includes(subjectFilter));
  }

  if (viewStudents.length === 0) {
    container.innerHTML = '<p style="color:var(--text-3);font-size:13px;padding:1rem 0">학생이 없습니다. 위에서 추가해주세요.</p>';
    return;
  }

  const SUBJECT_OPTIONS = ['Algebra 1','Algebra 2','Precalculus','AP Precalculus','AP Calculus AB','AP Calculus BC'];
  const GRADE_OPTIONS   = ['G8','G9','G10','G11','G12','College'];

  container.innerHTML = '<div class="student-cards-grid">' +
    viewStudents.map(st => {
      const stScores = scores.filter(s => s.studentId === st.id);
      const avg      = stScores.length
        ? Math.round(stScores.reduce((a, s) => a + s.got / s.max * 100, 0) / stScores.length) : null;
      const last    = [...stScores].sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0];
      const history = [...stScores].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);
      const subjectBadges = (st.subjects || []).map(s =>
        `<span class="subject-badge">${s}</span>`).join('');

      // Edit form (teacher only)
      const editForm = currentRole === 'teacher' ? `
        <div class="student-edit-form" id="edit-${st.id}" style="display:none">
          <div class="edit-row">
            <input type="text"  class="edit-school" placeholder="학교" value="${st.school || ''}">
            <select class="edit-grade">
              <option value="">학년…</option>
              ${GRADE_OPTIONS.map(g => `<option value="${g}"${st.grade===g?' selected':''}>${g}</option>`).join('')}
            </select>
          </div>
          <div class="edit-subject-wrap">
            ${SUBJECT_OPTIONS.map(sub => `
              <label class="subject-check-item">
                <input type="checkbox" value="${sub}"${(st.subjects||[]).includes(sub)?' checked':''}> ${sub}
              </label>`).join('')}
          </div>
          <div class="edit-actions">
            <button class="btn-primary btn-save-edit" data-id="${st.id}" style="font-size:12px;padding:5px 14px">저장</button>
            <button class="btn-secondary btn-cancel-edit" data-id="${st.id}" style="font-size:12px;padding:4px 10px">취소</button>
          </div>
        </div>` : '';

      return `<div class="student-card">
        <div class="student-card-header">
          <div class="avatar">${initials(st.name)}</div>
          <div class="student-name-block">
            <div class="s-name">${st.name}${st.grade ? ` <span class="s-grade">${st.grade}</span>` : ''}</div>
            <div class="s-school">${st.school || '학교 미입력'}</div>
            ${st.linkedEmail ? `<div class="s-email">${st.linkedEmail}</div>` : ''}
            ${subjectBadges ? `<div class="s-subjects">${subjectBadges}</div>` : ''}
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end">
            ${currentRole === 'teacher' ? `<button class="btn-edit teacher-only" data-edit="${st.id}" title="편집">편집</button>` : ''}
            <button class="delete-btn teacher-only" data-del="${st.id}" title="삭제">삭제</button>
          </div>
        </div>
        ${editForm}
        <div class="student-stats">
          <div class="s-stat"><div class="s-stat-num">${stScores.length}</div><div class="s-stat-label">테스트 횟수</div></div>
          <div class="s-stat"><div class="s-stat-num">${avg !== null ? avg + '%' : '—'}</div><div class="s-stat-label">평균 성취도</div></div>
          <div class="s-stat"><div class="s-stat-num">${last ? Math.round(last.got / last.max * 100) + '%' : '—'}</div><div class="s-stat-label">최근 성취도</div></div>
        </div>
        <div class="student-history">
          ${history.length === 0
            ? '<div style="font-size:12px;color:var(--text-3);padding-top:8px">기록 없음</div>'
            : history.map(s => {
                const pct = Math.round(s.got / s.max * 100);
                return `<div class="history-row">
                  <span class="history-chapter">${s.subject ? `<span style="font-size:10px;color:var(--text-3)">${s.subject}</span> ` : ''}${s.chapter}</span>
                  <span style="font-size:12px;color:var(--text-2)">${s.date}</span>
                  <span class="badge badge-${getTier(pct)}">${pct}%</span>
                </div>`;
              }).join('')
          }
        </div>
      </div>`;
    }).join('') + '</div>';

  // Edit button toggle
  document.querySelectorAll('[data-edit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const form = document.getElementById('edit-' + btn.dataset.edit);
      if (form) form.style.display = form.style.display === 'none' ? '' : 'none';
    });
  });

  // Save edit
  document.querySelectorAll('.btn-save-edit').forEach(btn => {
    btn.addEventListener('click', () => saveStudentEdit(btn.dataset.id, btn.closest('.student-card')));
  });

  // Cancel edit
  document.querySelectorAll('.btn-cancel-edit').forEach(btn => {
    btn.addEventListener('click', () => {
      const form = document.getElementById('edit-' + btn.dataset.id);
      if (form) form.style.display = 'none';
    });
  });

  document.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', () => deleteStudent(btn.dataset.del));
  });
  if (currentRole !== 'teacher') {
    document.querySelectorAll('.teacher-only').forEach(el => el.style.display = 'none');
  }
}

async function saveStudentEdit(studentId, card) {
  const school   = card.querySelector('.edit-school').value.trim();
  const grade    = card.querySelector('.edit-grade').value;
  const subjects = Array.from(card.querySelectorAll('.edit-subject-wrap input:checked')).map(cb => cb.value);
  try {
    await sb(supabase.from('students').update({ school, grade, subjects }).eq('id', studentId));
    const form = document.getElementById('edit-' + studentId);
    if (form) form.style.display = 'none';
  } catch (err) { alert('저장 오류: ' + err.message); }
}

async function deleteStudent(studentId) {
  if (!confirm('이 학생과 모든 점수 기록을 삭제할까요?')) return;
  try {
    // scores and apScores rows are removed by ON DELETE CASCADE
    await sb(supabase.from('students').delete().eq('id', studentId));
  } catch (err) { alert('삭제 오류: ' + err.message); }
}

// ── STATS ──────────────────────────────────────────────────────
let chartChapter = null, chartDist = null, chartTrend = null;

function populateStatsFilter() {
  const sel = document.getElementById('stats-student-filter');
  sel.innerHTML = '<option value="all">전체 학생</option>' +
    students.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
}

document.getElementById('stats-student-filter').addEventListener('change', renderStats);
document.getElementById('stats-subject-filter').addEventListener('change', renderStats);
document.getElementById('students-subject-filter').addEventListener('change', renderStudents);

function renderStats() {
  const isRestricted = (currentRole === 'student' || currentRole === 'parent');
  if (isRestricted && !currentStudentView) {
    document.getElementById('all-tbody').innerHTML = '';
    document.getElementById('all-empty').style.display = 'block';
    document.getElementById('all-empty').textContent = '연결된 학생 정보가 없습니다.';
    return;
  }

  const studentFilter = document.getElementById('stats-student-filter').value;
  const subjectFilter = document.getElementById('stats-subject-filter').value;

  let filteredScores = isRestricted
    ? scores.filter(s => s.studentId === currentStudentView)
    : (studentFilter === 'all' ? scores : scores.filter(s => s.studentId === studentFilter));

  if (subjectFilter !== 'all') {
    filteredScores = filteredScores.filter(s => s.subject === subjectFilter);
  }

  const sorted = [...filteredScores].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const tbody  = document.getElementById('all-tbody');
  const empty  = document.getElementById('all-empty');

  if (sorted.length === 0) {
    tbody.innerHTML = ''; empty.style.display = 'block'; empty.textContent = '기록이 없습니다.';
  } else {
    empty.style.display = 'none';
    tbody.innerHTML = sorted.map(s => {
      const st   = students.find(x => x.id === s.studentId);
      const pct  = Math.round(s.got / s.max * 100);
      const step = pct >= 76 ? '다음 챕터' : pct >= 56 ? '보충 병행' : '복습 후 진행';
      const delBtn = currentRole === 'teacher'
        ? `<td class="td-action"><button class="delete-btn" data-del-score="${s.id}">삭제</button></td>`
        : '<td class="td-action"></td>';
      return `<tr>
        <td data-label="학생">${st ? st.name : '—'}</td>
        <td data-label="챕터">${s.subject ? `<span style="font-size:11px;color:var(--text-3)">${s.subject}</span><br>` : ''}${s.chapter}</td>
        <td data-label="날짜">${s.date}</td>
        <td data-label="점수"><strong>${s.got}</strong>/${s.max} <span style="color:var(--text-2);font-size:12px">(${pct}%)</span></td>
        <td data-label="결과"><span class="badge badge-${getTier(pct)}">${pct}%</span></td>
        <td data-label="다음 스텝" style="font-size:13px;color:var(--text-2)">${step}</td>
        ${delBtn}
      </tr>`;
    }).join('');
    document.querySelectorAll('[data-del-score]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('이 점수 기록을 삭제할까요?')) return;
        try { await sb(supabase.from('scores').delete().eq('id', btn.dataset.delScore)); }
        catch (err) { alert('삭제 오류: ' + err.message); }
      });
    });
  }

  // Charts — use currently filtered scores
  const activeSubjectForChart = subjectFilter !== 'all' ? subjectFilter : null;
  const chapterLabels = activeSubjectForChart
    ? (COURSE_DATA[activeSubjectForChart] || []).map(c => c.value)
    : ['Ch.1','Ch.2','Ch.3','Ch.4','Ch.5','Ch.6'];

  const chapterAvgs = chapterLabels.map(ch => {
    const rel = filteredScores.filter(s => s.chapter === ch);
    return rel.length ? Math.round(rel.reduce((a, s) => a + s.got / s.max * 100, 0) / rel.length) : null;
  });
  if (chartChapter) chartChapter.destroy();
  chartChapter = new Chart(document.getElementById('chart-chapter'), {
    type: 'bar',
    data: {
      labels: chapterLabels,
      datasets: [{ label: '평균 성취도 (%)', data: chapterAvgs, borderWidth: 1.5, borderRadius: 5,
        backgroundColor: chapterAvgs.map(v => v == null ? '#e9e9e7' : v >= 76 ? '#1d9e75' : v >= 56 ? '#e8961d' : '#e24b4a'),
        borderColor:     'transparent', borderRadius: 4,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { min: 0, max: 100, ticks: { callback: v => v + '%', font: { size: 12 } }, grid: { color: 'rgba(0,0,0,0.05)' } },
        x: { ticks: { font: { size: 11 }, maxRotation: 45 }, grid: { display: false } }
      }
    }
  });

  const green = filteredScores.filter(s => s.got / s.max >= 0.76).length;
  const amber = filteredScores.filter(s => s.got / s.max >= 0.56 && s.got / s.max < 0.76).length;
  const red   = filteredScores.filter(s => s.got / s.max < 0.56).length;
  if (chartDist) chartDist.destroy();
  chartDist = new Chart(document.getElementById('chart-dist'), {
    type: 'doughnut',
    data: {
      labels: ['76%+ (진행)','56–75% (보충)','~55% (복습)'],
      datasets: [{ data: [green, amber, red], borderWidth: 1.5,
        backgroundColor: ['#1d9e75','#e8961d','#e24b4a'],
        borderColor:     '#ffffff',
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { font: { size: 12 }, padding: 12 } } },
      cutout: '60%'
    }
  });

  const tsMillis = ts => {
    if (!ts) return 0;
    if (typeof ts === 'string') return Date.parse(ts) || 0;
    if (typeof ts.toMillis === 'function') return ts.toMillis();
    if (ts.seconds != null) return ts.seconds * 1000 + (ts.nanoseconds || 0) / 1e6;
    return 0;
  };
  const trendData = [...filteredScores].sort((a, b) => {
    const d = (a.date || '').localeCompare(b.date || '');
    if (d !== 0) return d;
    return tsMillis(a.createdAt) - tsMillis(b.createdAt);
  });
  const multiStudent = studentFilter === 'all' && students.length > 1 && currentRole === 'teacher';
  if (chartTrend) chartTrend.destroy();

  if (multiStudent) {
    const colors   = ['#18181b','#185fa5','#8e8e95','#0f6e56','#854f0b'];
    const datasets = students.map((st, i) => ({
      label: st.name,
      data:  trendData.filter(s => s.studentId === st.id)
                      .map(s => ({ x: s.date, y: Math.round(s.got / s.max * 100) })),
      borderColor: colors[i % colors.length], backgroundColor: 'transparent',
      tension: 0.3, pointRadius: 4, borderWidth: 2,
    }));
    chartTrend = new Chart(document.getElementById('chart-trend'), {
      type: 'line', data: { datasets },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { font: { size: 12 } } } },
        scales: {
          x: { type: 'category', ticks: { font: { size: 11 } }, grid: { display: false } },
          y: { min: 0, max: 100, ticks: { callback: v => v + '%', font: { size: 12 } }, grid: { color: 'rgba(0,0,0,0.05)' } }
        }
      }
    });
  } else {
    chartTrend = new Chart(document.getElementById('chart-trend'), {
      type: 'line',
      data: {
        labels:   trendData.map(s => (s.subject ? s.subject.split(' ')[0] + ' ' : '') + s.chapter + ' ' + s.date),
        datasets: [{ label: '성취도 (%)', data: trendData.map(s => Math.round(s.got / s.max * 100)),
          borderColor: '#1a1917', backgroundColor: 'rgba(26,25,23,0.06)',
          fill: true, tension: 0.3, pointRadius: 5, borderWidth: 2,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { font: { size: 11 }, maxRotation: 30 }, grid: { display: false } },
          y: { min: 0, max: 100, ticks: { callback: v => v + '%', font: { size: 12 } }, grid: { color: 'rgba(0,0,0,0.05)' } }
        }
      }
    });
  }
}

// ══════════════════════════════════════════════════════════════
// ── MATERIALS — 시험 자료실 ────────────────────────────────────
// ══════════════════════════════════════════════════════════════

// ── 학생/학부모 뷰: 허용된 파일 목록 ─────────────────────────────
function renderMaterials() {
  const el = document.getElementById('materials-list');
  if (!el) return;

  if (materials.length === 0) {
    el.innerHTML = `
      <div class="empty-state" style="padding:3rem 1rem">
        
        <div>배포된 시험 파일이 없습니다.</div>
        <div style="font-size:.85rem;color:var(--muted);margin-top:.25rem">선생님이 파일을 배포하면 여기에 표시됩니다.</div>
      </div>`;
    return;
  }

  const sorted = [...materials].sort((a, b) =>
    (a.subject + a.chapter).localeCompare(b.subject + b.chapter));

  el.innerHTML = sorted.map(m => `
    <div class="mat-student-card">
      <div class="mat-student-left">
        <span class="mat-subject-badge">${m.subject}</span>
        <div class="mat-student-info">
          <div class="mat-student-chapter">${m.chapter}</div>
          <div class="mat-student-title">${m.title}</div>
        </div>
      </div>
      <a href="#" onclick="matOpen('${m.id}'); return false;" class="btn-download">
        열기
      </a>
    </div>
  `).join('');
}

// ── 선생님 뷰: 파일 등록 + 권한 관리 ─────────────────────────────
function renderMaterialsAdmin() {
  const el = document.getElementById('materials-admin-list');
  if (!el) return;

  if (materials.length === 0) {
    el.innerHTML = `<div class="empty-state">등록된 파일이 없습니다. 위에서 업로드해주세요.</div>`;
    matAdminFilter = 'all';
    return;
  }

  // ── 과목 필터 버튼 ──────────────────────────────────────────
  const subjects = [...new Set(materials.map(m => m.subject))].sort();

  // 현재 필터가 존재하지 않는 과목이면 'all'로 리셋
  if (matAdminFilter !== 'all' && !subjects.includes(matAdminFilter)) {
    matAdminFilter = 'all';
  }

  const filterBar = `
    <div class="mat-filter-bar">
      <button class="mat-filter-btn ${matAdminFilter === 'all' ? 'active' : ''}"
        onclick="matSetFilter('all')">전체 <span class="mat-filter-count">${materials.length}</span></button>
      ${subjects.map(s => {
        const cnt = materials.filter(m => m.subject === s).length;
        return `<button class="mat-filter-btn ${matAdminFilter === s ? 'active' : ''}"
          onclick="matSetFilter('${s}')">${s} <span class="mat-filter-count">${cnt}</span></button>`;
      }).join('')}
    </div>`;

  // ── 필터 적용 후 정렬 ──────────────────────────────────────
  const visible = (matAdminFilter === 'all'
    ? [...materials]
    : materials.filter(m => m.subject === matAdminFilter)
  ).sort((a, b) => (a.subject + a.chapter).localeCompare(b.subject + b.chapter));

  if (visible.length === 0) {
    el.innerHTML = filterBar + `<div class="empty-state">해당 과목의 파일이 없습니다.</div>`;
    return;
  }

  const cards = visible.map(m => {
    const allowed    = new Set(m.allowedEmails || []);
    const uploadedAt = m.createdAt ? new Date(m.createdAt).toLocaleDateString('ko-KR') : '';

    const studentItems = students.filter(s => s.linkedEmail).map(s => {
      const on = allowed.has(s.linkedEmail.toLowerCase());
      return `
        <div class="access-row">
          <div class="access-row-info">
            <span class="access-name">${s.name}</span>
            <span class="access-email">${s.linkedEmail}</span>
          </div>
          <label class="mat-toggle">
            <input type="checkbox" ${on ? 'checked' : ''}
              onchange="matToggleAccess('${m.id}','${s.linkedEmail.toLowerCase()}',this.checked)">
            <span class="mat-toggle-slider"></span>
          </label>
        </div>`;
    }).join('');

    return `
      <div class="mat-admin-card" id="matcard-${m.id}">
        <div class="mat-admin-header">
          <div class="mat-admin-meta-row">
            <span class="mat-subject-badge">${m.subject}</span>
            <span class="mat-chapter-badge">${m.chapter}</span>
            <span class="mat-upload-date">${uploadedAt}</span>
          </div>
          <div class="mat-admin-title">${m.title}</div>
          <div class="mat-filename">${m.fileName}</div>
          <div class="mat-admin-actions">
            <span class="mat-access-count">${allowed.size}명 접근 허용</span>
            <button class="btn-sm" onclick="matTogglePanel('${m.id}')">접근 설정 ▾</button>
            <button class="btn-sm btn-danger-sm" onclick="matDelete('${m.id}','${(m.storagePath||'').replace(/'/g,"\\'")}')">삭제</button>
          </div>
        </div>
        <div class="mat-access-panel" id="mat-panel-${m.id}" style="display:none">
          ${studentItems || '<div class="empty-sub">회원가입한 학생이 없습니다.</div>'}
        </div>
      </div>`;
  }).join('');

  el.innerHTML = filterBar + cards;
}

// ── 필터 세팅 (전역) ────────────────────────────────────────────
window.matSetFilter = function (subject) {
  matAdminFilter = subject;
  renderMaterialsAdmin();
};

// ── 업로드 폼 초기화 (materials-admin 탭 진입 시) ─────────────────
let _uploadFormReady = false;
function initMaterialsUploadForm() {
  if (_uploadFormReady) return;
  _uploadFormReady = true;

  const subjectSel = document.getElementById('mat-subject');
  const chapterSel = document.getElementById('mat-chapter');
  const titleInput = document.getElementById('mat-title');
  if (!subjectSel) return;

  // 과목 목록 채우기
  subjectSel.innerHTML = SUBJECTS.map(s => `<option value="${s}">${s}</option>`).join('');

  const fillChapters = () => {
    const chs = COURSE_DATA[subjectSel.value] || [];
    chapterSel.innerHTML = chs.map(c =>
      `<option value="${c.value}">${c.label}</option>`).join('');
    autoTitle();
  };

  const autoTitle = () => {
    if (!titleInput.dataset.edited)
      titleInput.value = `${subjectSel.value} ${chapterSel.value} Unit Test`;
  };

  subjectSel.addEventListener('change', fillChapters);
  chapterSel.addEventListener('change', autoTitle);
  titleInput.addEventListener('input', () => { titleInput.dataset.edited = '1'; });

  document.getElementById('mat-file').addEventListener('change', function () {
    document.getElementById('mat-file-name').textContent =
      this.files[0]?.name || '선택된 파일 없음';
  });

  document.getElementById('btn-mat-upload').addEventListener('click', matUpload);

  fillChapters();
}

// ── 파일 업로드 ─────────────────────────────────────────────────
async function matUpload() {
  const subject  = document.getElementById('mat-subject').value;
  const chapter  = document.getElementById('mat-chapter').value;
  const title    = document.getElementById('mat-title').value.trim();
  const fileEl   = document.getElementById('mat-file');
  const file     = fileEl.files[0];
  const msgEl    = document.getElementById('mat-upload-msg');
  const progWrap = document.getElementById('mat-progress-wrap');
  const progBar  = document.getElementById('mat-progress-bar');
  const progText = document.getElementById('mat-progress-text');
  const btn      = document.getElementById('btn-mat-upload');

  msgEl.textContent = '';
  if (!subject || !chapter || !title || !file) {
    msgEl.textContent = '과목, 챕터, 제목, 파일을 모두 입력해주세요.';
    msgEl.className = 'mat-msg error';
    return;
  }
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    msgEl.textContent = 'PDF 파일만 업로드할 수 있습니다.';
    msgEl.className = 'mat-msg error';
    return;
  }

  btn.disabled = true;
  btn.textContent = '업로드 중...';
  progWrap.style.display = 'flex';
  progBar.style.width = '0%';
  progText.textContent = '0%';

  try {
    // Storage keys must be ASCII-safe; the original name is kept in fileName.
    const matId    = crypto.randomUUID();
    const safeName = file.name.replace(/[^A-Za-z0-9._-]/g, '_');
    const spath    = `${matId}/${safeName}`;

    // supabase-js has no upload progress events, so show an indeterminate bar.
    progBar.style.width  = '100%';
    progText.textContent = '…';
    await sb(supabase.storage.from('materials').upload(spath, file, {
      contentType: 'application/pdf'
    }));
    progText.textContent = '100%';

    await sb(supabase.from('materials').insert({
      id: matId,
      title, subject, chapter,
      fileName: file.name,
      storagePath: spath,
      allowedEmails: [],
      createdBy:  currentUser.uid
    }));

    progWrap.style.display = 'none';
    msgEl.textContent = `✓ "${title}" 업로드 완료!`;
    msgEl.className = 'mat-msg success';

    // 폼 리셋
    fileEl.value = '';
    document.getElementById('mat-file-name').textContent = '선택된 파일 없음';
    document.getElementById('mat-title').dataset.edited = '';
    const titleInput = document.getElementById('mat-title');
    titleInput.dataset.edited = '';
    titleInput.value = `${subject} ${chapter} Unit Test`;

    setTimeout(() => { msgEl.textContent = ''; }, 4000);
  } catch (err) {
    progWrap.style.display = 'none';
    msgEl.textContent = '업로드 오류: ' + err.message;
    msgEl.className = 'mat-msg error';
  } finally {
    btn.disabled = false;
    btn.textContent = '업로드';
  }
}

// ── 접근 토글 (전역 — inline onclick에서 호출) ─────────────────────
window.matToggleAccess = async function (materialId, email, checked) {
  try {
    const m = materials.find(x => x.id === materialId);
    const current = new Set(m?.allowedEmails || []);
    if (checked) current.add(email); else current.delete(email);
    await sb(supabase.from('materials')
      .update({ allowedEmails: [...current] }).eq('id', materialId));
  } catch (err) {
    alert('권한 변경 오류: ' + err.message);
  }
};

// ── 접근 패널 열기/닫기 ────────────────────────────────────────
window.matTogglePanel = function (materialId) {
  const panel = document.getElementById('mat-panel-' + materialId);
  if (!panel) return;
  const isOpen = panel.style.display !== 'none';
  panel.style.display = isOpen ? 'none' : 'block';
  // 버튼 텍스트 반영
  const btn = document.querySelector(`#matcard-${materialId} .btn-sm`);
  if (btn) btn.textContent = isOpen ? '접근 설정 ▾' : '접근 설정 ▴';
};

// ── 파일 삭제 ──────────────────────────────────────────────────
window.matDelete = async function (materialId, storagePath) {
  if (!confirm('이 파일을 삭제하면 모든 학생의 접근이 해제됩니다.\n정말 삭제하시겠습니까?')) return;
  try {
    if (storagePath) {
      await supabase.storage.from('materials').remove([storagePath]);
    }
    await sb(supabase.from('materials').delete().eq('id', materialId));
  } catch (err) {
    alert('삭제 오류: ' + err.message);
  }
};

// ── 파일 열기 (비공개 버킷 → 10분짜리 서명 URL) ──────────────────
window.matOpen = async function (materialId) {
  const m = materials.find(x => x.id === materialId);
  if (!m) return;
  const win = window.open('', '_blank');   // open now so popup blockers allow it
  try {
    const data = await sb(supabase.storage.from('materials')
      .createSignedUrl(m.storagePath, 600));
    if (win) win.location.href = data.signedUrl; else location.href = data.signedUrl;
  } catch (err) {
    if (win) win.close();
    alert('파일 열기 오류: ' + err.message);
  }
};


// ══════════════════════════════════════════════════════════════
// ── AP MOCK EXAM ──────────────────────────────────────────────
// ══════════════════════════════════════════════════════════════

const AP_SUBJECTS = ['AP Precalculus', 'AP Calculus AB', 'AP Calculus BC'];

const AP_EXAM_CONFIG = {
  'AP Precalculus': {
    mcq: [
      { id: 'partA', label: 'Part A', note: '계산기 없이 (28문제)', total: 28 },
      { id: 'partB', label: 'Part B', note: '계산기 허용 (12문제)', total: 12 },
    ],
    frq: [
      { num: 1, label: 'FRQ 1', note: '계산기 허용', maxPts: 6 },
      { num: 2, label: 'FRQ 2', note: '계산기 허용', maxPts: 6 },
      { num: 3, label: 'FRQ 3', note: '계산기 없이', maxPts: 6 },
      { num: 4, label: 'FRQ 4', note: '계산기 없이', maxPts: 6 },
    ],
    // (MCQ raw / 40) × 60 + (FRQ raw / 24) × 60 → max 120
    calcComposite: (mcqRaw, frqRaw) =>
      Math.round(((mcqRaw / 40) * 60 + (frqRaw / 24) * 60) * 10) / 10,
    maxComposite: 120,
    mcqWeightNote: '×1.5 → 최대 60점',
    cutoffs: [
      { grade: 5, min: 90 },
      { grade: 4, min: 72 },
      { grade: 3, min: 52 },
      { grade: 2, min: 33 },
      { grade: 1, min: 0  },
    ],
  },
  'AP Calculus AB': {
    mcq: [
      { id: 'partA', label: 'Part A', note: '계산기 없이 (30문제)', total: 30 },
      { id: 'partB', label: 'Part B', note: '계산기 허용 (15문제)', total: 15 },
    ],
    frq: [
      { num: 1, label: 'FRQ 1', note: '계산기 허용', maxPts: 9 },
      { num: 2, label: 'FRQ 2', note: '계산기 허용', maxPts: 9 },
      { num: 3, label: 'FRQ 3', note: '계산기 없이', maxPts: 9 },
      { num: 4, label: 'FRQ 4', note: '계산기 없이', maxPts: 9 },
      { num: 5, label: 'FRQ 5', note: '계산기 없이', maxPts: 9 },
      { num: 6, label: 'FRQ 6', note: '계산기 없이', maxPts: 9 },
    ],
    // MCQ raw × 1.2 + FRQ raw → max 108
    calcComposite: (mcqRaw, frqRaw) =>
      Math.round((mcqRaw * 1.2 + frqRaw) * 10) / 10,
    maxComposite: 108,
    mcqWeightNote: '×1.2 → 최대 54점',
    cutoffs: [
      { grade: 5, min: 71 },
      { grade: 4, min: 52 },
      { grade: 3, min: 39 },
      { grade: 2, min: 27 },
      { grade: 1, min: 0  },
    ],
  },
  'AP Calculus BC': {
    mcq: [
      { id: 'partA', label: 'Part A', note: '계산기 없이 (30문제)', total: 30 },
      { id: 'partB', label: 'Part B', note: '계산기 허용 (15문제)', total: 15 },
    ],
    frq: [
      { num: 1, label: 'FRQ 1', note: '계산기 허용', maxPts: 9 },
      { num: 2, label: 'FRQ 2', note: '계산기 허용', maxPts: 9 },
      { num: 3, label: 'FRQ 3', note: '계산기 없이', maxPts: 9 },
      { num: 4, label: 'FRQ 4', note: '계산기 없이', maxPts: 9 },
      { num: 5, label: 'FRQ 5', note: '계산기 없이', maxPts: 9 },
      { num: 6, label: 'FRQ 6', note: '계산기 없이', maxPts: 9 },
    ],
    calcComposite: (mcqRaw, frqRaw) =>
      Math.round((mcqRaw * 1.2 + frqRaw) * 10) / 10,
    maxComposite: 108,
    mcqWeightNote: '×1.2 → 최대 54점',
    cutoffs: [
      { grade: 5, min: 68 },
      { grade: 4, min: 53 },
      { grade: 3, min: 40 },
      { grade: 2, min: 28 },
      { grade: 1, min: 0  },
    ],
  },
};

// ── AP 등급 계산 헬퍼 ─────────────────────────────────────────
function calcAPGrade(composite, subject) {
  const cfg = AP_EXAM_CONFIG[subject];
  if (!cfg) return null;
  for (const c of cfg.cutoffs) {
    if (composite >= c.min) return c.grade;
  }
  return 1;
}
function apGradeStars(grade) {
  return '';
}
function apGradeColor(grade) {
  if (grade >= 4) return 'var(--green)';
  if (grade === 3) return 'var(--amber)';
  return 'var(--red)';
}
function apGradeBg(grade) {
  if (grade >= 4) return 'var(--green-bg)';
  if (grade === 3) return 'var(--amber-bg)';
  return 'var(--red-bg, #fee2e2)';
}

// ── AP 네비게이션 가시성 ──────────────────────────────────────
function updateApNavVisibility() {
  const navAp = document.getElementById('nav-ap');
  if (!navAp) return;
  if (currentRole === 'teacher') { navAp.style.display = ''; return; }
  // student/parent: show only if enrolled in an AP subject
  if (!currentStudentView) { navAp.style.display = 'none'; return; }
  const st = students.find(s => s.id === currentStudentView);
  const hasAP = (st?.subjects || []).some(s => AP_SUBJECTS.includes(s));
  navAp.style.display = hasAP ? '' : 'none';
}

// ── AP 뷰 진입점 ─────────────────────────────────────────────
function renderApView() {
  const container = document.getElementById('ap-content');
  if (!container) return;
  updateApNavVisibility();

  if (currentRole !== 'teacher') {
    // Student / parent view
    if (!currentStudentView) {
      container.innerHTML = '<div class="unlinked-msg">연결된 학생 정보가 없습니다.</div>';
      return;
    }
    const st = students.find(s => s.id === currentStudentView);
    const apSubs = (st?.subjects || []).filter(s => AP_SUBJECTS.includes(s));
    if (apSubs.length === 0) {
      container.innerHTML = `
        <div class="ap-no-subject">
          수강 중인 AP 과목이 없습니다.<br>
          <small>AP 과목 등록은 선생님에게 문의하세요.</small>
        </div>`;
      return;
    }
    renderApStudentResults(container, currentStudentView);
    return;
  }

  // Teacher view
  renderApTeacherView(container);
}

// ── 선생님: 입력 폼 + 기록 테이블 ────────────────────────────
function renderApTeacherView(container) {
  const today = new Date().toISOString().split('T')[0];
  const studentOpts = ['<option value="">학생 선택…</option>',
    ...students.map(s => `<option value="${s.id}">${s.name}</option>`)
  ].join('');
  const subjectOpts = AP_SUBJECTS.map(s => `<option value="${s}">${s}</option>`).join('');

  container.innerHTML = `
    <div class="form-card">
      <div class="ap-form-header">AP 모의고사 점수 입력</div>

      <div class="field-row">
        <div class="field-group">
          <label class="field-label">학생 <span class="req">*</span></label>
          <select id="ap-student">${studentOpts}</select>
        </div>
        <div class="field-group">
          <label class="field-label">과목 <span class="req">*</span></label>
          <select id="ap-subject">${subjectOpts}</select>
        </div>
      </div>
      <div class="field-row">
        <div class="field-group" style="flex:2">
          <label class="field-label">시험 이름</label>
          <input type="text" id="ap-exam-name" placeholder="예: Mock Exam 1, 학원 모의고사 3월" value="Mock Exam 1">
        </div>
        <div class="field-group">
          <label class="field-label">날짜 <span class="req">*</span></label>
          <input type="date" id="ap-date" value="${today}">
        </div>
      </div>

      <div id="ap-form-sections"></div>

      <div class="ap-composite-bar" id="ap-composite-bar" style="display:none">
        <div class="ap-comp-row">
          <div class="ap-comp-block">
            <div class="ap-comp-label">MCQ 정답 가중치</div>
            <div class="ap-comp-val" id="ap-mcq-weighted">—</div>
          </div>
          <div class="ap-comp-sep">+</div>
          <div class="ap-comp-block">
            <div class="ap-comp-label">FRQ 합산</div>
            <div class="ap-comp-val" id="ap-frq-raw">—</div>
          </div>
          <div class="ap-comp-sep">=</div>
          <div class="ap-comp-block ap-comp-block--main">
            <div class="ap-comp-label">Composite Score</div>
            <div class="ap-comp-val ap-comp-total" id="ap-composite">—</div>
          </div>
        </div>
        <div class="ap-grade-preview" id="ap-grade-preview">
          <div class="ap-grade-label">예상 AP 등급</div>
          <div class="ap-grade-display" id="ap-grade-display">—</div>
          <div class="ap-cutoff-hint" id="ap-cutoff-hint"></div>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn-primary" id="btn-save-ap">저장</button>
        <div class="save-msg" id="ap-save-msg"></div>
      </div>
    </div>

    <div id="ap-results-wrap"></div>
  `;

  renderApFormSections();
  document.getElementById('ap-subject').addEventListener('change', () => {
    renderApFormSections();
  });
  document.getElementById('btn-save-ap').addEventListener('click', saveApScore);
  renderApTeacherResults();
}

// ── MCQ / FRQ 입력 섹션 렌더 ──────────────────────────────────
function renderApFormSections() {
  const subject = document.getElementById('ap-subject')?.value;
  const cfg = AP_EXAM_CONFIG[subject];
  const wrap = document.getElementById('ap-form-sections');
  if (!wrap || !cfg) return;

  const frqMaxTotal = cfg.frq.reduce((a, q) => a + q.maxPts, 0);

  const mcqHtml = cfg.mcq.map(part => `
    <div class="ap-input-row">
      <div class="ap-input-info">
        <span class="ap-input-label">${part.label}</span>
        <span class="ap-input-note">${part.note}</span>
      </div>
      <div class="ap-input-right">
        <input type="number" class="ap-num-input" id="ap-mcq-${part.id}"
          min="0" max="${part.total}" value="0"
          oninput="updateApCompositePreview()">
        <span class="ap-input-max">/ ${part.total} 정답</span>
      </div>
    </div>`).join('');

  const frqHtml = cfg.frq.map(q => `
    <div class="ap-input-row">
      <div class="ap-input-info">
        <span class="ap-input-label">${q.label}</span>
        <span class="ap-input-note">${q.note}</span>
      </div>
      <div class="ap-input-right">
        <input type="number" class="ap-num-input" id="ap-frq-${q.num}"
          min="0" max="${q.maxPts}" value="0"
          oninput="updateApCompositePreview()">
        <span class="ap-input-max">/ ${q.maxPts}점</span>
      </div>
    </div>`).join('');

  wrap.innerHTML = `
    <div class="ap-section-block">
      <div class="ap-section-hdr">
        <span>Section I — MCQ (객관식)</span>
        <span class="ap-section-weight">${cfg.mcqWeightNote}</span>
      </div>
      ${mcqHtml}
    </div>
    <div class="ap-section-block">
      <div class="ap-section-hdr">
        <span>Section II — FRQ (서술형)</span>
        <span class="ap-section-weight">최대 ${frqMaxTotal}점</span>
      </div>
      ${frqHtml}
    </div>
  `;

  document.getElementById('ap-composite-bar').style.display = '';
  updateApCompositePreview();
}

// ── 실시간 Composite / 등급 미리보기 ─────────────────────────
window.updateApCompositePreview = function () {
  const subject = document.getElementById('ap-subject')?.value;
  const cfg = AP_EXAM_CONFIG[subject];
  if (!cfg) return;

  let mcqRaw = 0;
  cfg.mcq.forEach(p => {
    mcqRaw += parseInt(document.getElementById(`ap-mcq-${p.id}`)?.value || 0, 10);
  });
  let frqRaw = 0;
  cfg.frq.forEach(q => {
    frqRaw += parseInt(document.getElementById(`ap-frq-${q.num}`)?.value || 0, 10);
  });

  const composite  = cfg.calcComposite(mcqRaw, frqRaw);
  const grade      = calcAPGrade(composite, subject);
  const mcqWeighted = subject === 'AP Precalculus'
    ? Math.round((mcqRaw / 40) * 60 * 10) / 10
    : Math.round(mcqRaw * 1.2 * 10) / 10;

  document.getElementById('ap-mcq-weighted').textContent = mcqWeighted.toFixed(1);
  document.getElementById('ap-frq-raw').textContent      = frqRaw;
  document.getElementById('ap-composite').textContent    = composite.toFixed(1) + ' / ' + cfg.maxComposite;

  const displayEl = document.getElementById('ap-grade-display');
  const hintEl    = document.getElementById('ap-cutoff-hint');
  if (grade) {
    displayEl.innerHTML =
      `<span class="ap-grade-num-big" style="color:${apGradeColor(grade)}">${grade}점</span>` +
      `<span class="ap-grade-stars" style="color:${apGradeColor(grade)}">${apGradeStars(grade)}</span>`;
    // Next grade threshold hint
    const nextCutoff = cfg.cutoffs.find(c => c.grade === grade + 1);
    if (nextCutoff) {
      const diff = (nextCutoff.min - composite).toFixed(1);
      hintEl.textContent = `다음 등급(${grade + 1}점)까지 +${diff}점`;
    } else {
      hintEl.textContent = grade === 5 ? '최고 등급' : '';
    }
  } else {
    displayEl.textContent = '—';
    hintEl.textContent = '';
  }
};

// ── AP 점수 저장 ─────────────────────────────────────────────
async function saveApScore() {
  const studentId = document.getElementById('ap-student')?.value;
  const subject   = document.getElementById('ap-subject')?.value;
  const examName  = (document.getElementById('ap-exam-name')?.value || '').trim() || 'Mock Exam';
  const date      = document.getElementById('ap-date')?.value;

  if (!studentId) { showApMsg('학생을 선택해주세요.', 'red'); return; }
  if (!date)      { showApMsg('날짜를 입력해주세요.', 'red'); return; }
  const cfg = AP_EXAM_CONFIG[subject];
  if (!cfg)       { showApMsg('지원하지 않는 과목입니다.', 'red'); return; }

  const mcqRaw = {};
  let mcqTotal = 0;
  cfg.mcq.forEach(p => {
    const v = Math.min(Math.max(parseInt(document.getElementById(`ap-mcq-${p.id}`)?.value || 0, 10), 0), p.total);
    mcqRaw[p.id] = v;
    mcqTotal += v;
  });

  const frqRaw = [];
  let frqTotal = 0;
  cfg.frq.forEach(q => {
    const v = Math.min(Math.max(parseInt(document.getElementById(`ap-frq-${q.num}`)?.value || 0, 10), 0), q.maxPts);
    frqRaw.push(v);
    frqTotal += v;
  });

  const composite = cfg.calcComposite(mcqTotal, frqTotal);
  const apGrade   = calcAPGrade(composite, subject);

  const btn = document.getElementById('btn-save-ap');
  btn.textContent = '저장 중…'; btn.disabled = true;

  try {
    await sb(supabase.from('apScores').insert({
      studentId, subject, examName, date,
      mcqRaw, frqRaw, mcqTotal, frqTotal,
      compositeScore: composite,
      apGrade,
      createdBy: currentUser.uid,
    }));
    showApMsg('저장됐습니다!', 'green');
    // Reset inputs to 0
    cfg.mcq.forEach(p => { const el = document.getElementById(`ap-mcq-${p.id}`); if (el) el.value = 0; });
    cfg.frq.forEach(q => { const el = document.getElementById(`ap-frq-${q.num}`);  if (el) el.value = 0; });
    updateApCompositePreview();
  } catch (err) {
    showApMsg('저장 오류: ' + err.message, 'red');
  }
  btn.textContent = '저장'; btn.disabled = false;
}

function showApMsg(msg, color) {
  const el = document.getElementById('ap-save-msg');
  if (!el) return;
  el.textContent = msg;
  el.style.color = color === 'red' ? 'var(--red)' : 'var(--green)';
  setTimeout(() => { el.textContent = ''; }, 3000);
}

// ── AP 점수 삭제 ─────────────────────────────────────────────
window.deleteApScore = async function (id) {
  if (!confirm('이 AP 모의고사 기록을 삭제할까요?')) return;
  try {
    await sb(supabase.from('apScores').delete().eq('id', id));
  } catch (err) { alert('삭제 오류: ' + err.message); }
};

// ── 선생님: 기록 테이블 ───────────────────────────────────────
function renderApTeacherResults() {
  const wrap = document.getElementById('ap-results-wrap');
  if (!wrap) return;

  if (apScores.length === 0) {
    wrap.innerHTML = `
      <div class="section-title" style="margin-top:2rem">AP 모의고사 기록</div>
      <div class="empty-state">저장된 AP 모의고사 기록이 없습니다.</div>`;
    return;
  }

  const sorted = [...apScores].sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const rows = sorted.map(r => {
    const st      = students.find(s => s.id === r.studentId);
    const cfg     = AP_EXAM_CONFIG[r.subject];
    const grade   = r.apGrade;
    const comp    = typeof r.compositeScore === 'number' ? r.compositeScore.toFixed(1) : '—';
    const maxComp = cfg?.maxComposite ?? '—';

    // MCQ breakdown string
    const mcqBreakdown = cfg ? cfg.mcq.map(p =>
      `${p.label}: ${r.mcqRaw?.[p.id] ?? '—'}/${p.total}`
    ).join(' · ') : '';
    // FRQ breakdown string
    const frqBreakdown = cfg ? cfg.frq.map((q, i) =>
      `Q${q.num}: ${r.frqRaw?.[i] ?? '—'}/${q.maxPts}`
    ).join(' · ') : '';

    return `
      <tr>
        <td data-label="학생">${st ? st.name : '—'}</td>
        <td data-label="과목"><span class="ap-subject-tag">${r.subject}</span></td>
        <td data-label="시험명">${r.examName || '—'}</td>
        <td data-label="날짜">${r.date || '—'}</td>
        <td data-label="Composite">
          <strong style="font-variant-numeric:tabular-nums">${comp}</strong>
          <span style="color:var(--text-3);font-size:11px"> /${maxComp}</span>
          <div style="font-size:10px;color:var(--text-3);margin-top:2px">${mcqBreakdown}</div>
          <div style="font-size:10px;color:var(--text-3)">${frqBreakdown}</div>
        </td>
        <td data-label="AP 등급">
          <span class="ap-grade-badge" style="background:${apGradeBg(grade)};color:${apGradeColor(grade)}">
            ${grade}점
          </span>
        </td>
        <td class="td-action">
          <button class="btn-sm btn-danger-sm" onclick="deleteApScore('${r.id}')">삭제</button>
        </td>
      </tr>`;
  }).join('');

  wrap.innerHTML = `
    <div class="section-title" style="margin-top:2rem">AP 모의고사 기록</div>
    <div class="table-wrap">
      <table>
        <thead><tr>
          <th>학생</th><th>과목</th><th>시험명</th><th>날짜</th>
          <th>Composite / 세부</th><th>AP 등급</th><th></th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

// ── 학생: AP 결과 카드 뷰 ─────────────────────────────────────
function renderApStudentResults(container, studentId) {
  const myScores = apScores
    .filter(r => r.studentId === studentId)
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  if (myScores.length === 0) {
    container.innerHTML = `
      <div class="section-title">내 AP 모의고사 결과</div>
      <div class="empty-state">
        아직 AP 모의고사 기록이 없습니다.<br>
        <span style="font-size:13px;color:var(--text-3)">선생님이 점수를 입력하면 여기에 표시됩니다.</span>
      </div>`;
    return;
  }

  // Group by subject
  const bySubject = {};
  myScores.forEach(r => {
    if (!bySubject[r.subject]) bySubject[r.subject] = [];
    bySubject[r.subject].push(r);
  });

  let html = '<div class="section-title">내 AP 모의고사 결과</div>';

  for (const subject of AP_SUBJECTS) {
    const rows = bySubject[subject];
    if (!rows || rows.length === 0) continue;
    const cfg = AP_EXAM_CONFIG[subject];

    const cards = rows.map(r => {
      const grade = r.apGrade;
      const comp  = typeof r.compositeScore === 'number' ? r.compositeScore.toFixed(1) : '—';
      return `
        <div class="ap-result-card" style="border-color:${apGradeColor(grade)}20">
          <div class="ap-rc-head">
            <div>
              <div class="ap-rc-name">${r.examName || '—'}</div>
              <div class="ap-rc-date">${r.date || '—'}</div>
            </div>
            <div class="ap-rc-grade" style="background:${apGradeBg(grade)};color:${apGradeColor(grade)}">
              <span class="ap-rc-grade-num">${grade}점</span>
              <span class="ap-rc-stars">${apGradeStars(grade)}</span>
            </div>
          </div>
          <div class="ap-rc-body">
            <div class="ap-rc-comp">
              <span class="ap-rc-comp-label">Composite</span>
              <span class="ap-rc-comp-val">${comp}<span style="color:var(--text-3);font-size:11px"> /${cfg?.maxComposite}</span></span>
            </div>
            <div class="ap-rc-detail">
              <span>MCQ ${r.mcqTotal ?? '—'}점</span>
              <span style="color:var(--text-3)">·</span>
              <span>FRQ ${r.frqTotal ?? '—'}점</span>
            </div>
          </div>
        </div>`;
    }).join('');

    html += `
      <div class="ap-subject-section">
        <div class="ap-subject-hdr">${subject}</div>
        <div class="ap-result-grid">${cards}</div>
      </div>`;
  }

  container.innerHTML = html;
}
