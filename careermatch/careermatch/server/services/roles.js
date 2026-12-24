// Skills are matched as whole words, so "java" does not match "javascript"
const SKILLS = {
  HTML: 'html5?', CSS: 'css3?', JavaScript: 'javascript', TypeScript: 'typescript',
  React: 'react(\\.?js)?', 'Node.js': 'node(\\.?js)?', Express: 'express(\\.?js)?',
  MongoDB: 'mongo ?db', SQL: 'sql|mysql|postgresql', Python: 'python', Java: 'java',
  'C++': 'c\\+\\+', Git: 'git|github', 'REST APIs': 'rest(ful)? apis?|rest(ful)?',
  'Machine Learning': 'machine learning', 'Deep Learning': 'deep learning',
  Pandas: 'pandas', NumPy: 'numpy', 'scikit-learn': 'scikit[- ]learn|sklearn',
  TensorFlow: 'tensorflow', PyTorch: 'pytorch', Statistics: 'statistics',
  Excel: 'excel', 'Power BI': 'power ?bi', AWS: 'aws', Docker: 'docker',
};

const ROLES = {
  'Frontend Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Git'],
  'Backend Developer': ['Node.js', 'Express', 'MongoDB', 'SQL', 'REST APIs', 'Git'],
  'Full Stack Developer': ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'HTML', 'CSS', 'Git'],
  'Python Developer': ['Python', 'SQL', 'REST APIs', 'Git', 'Docker'],
  'Java Developer': ['Java', 'SQL', 'REST APIs', 'Git'],
  'Data Analyst': ['SQL', 'Excel', 'Python', 'Power BI', 'Statistics', 'Pandas'],
  'Machine Learning Engineer': ['Python', 'Machine Learning', 'Deep Learning', 'NumPy', 'Pandas', 'scikit-learn', 'TensorFlow', 'PyTorch'],
  'Cloud / DevOps Engineer': ['AWS', 'Docker', 'Git', 'Python'],
  'Web Developer': ['HTML', 'CSS', 'JavaScript', 'Git'],
    'Web Developer': ['HTML', 'CSS', 'JavaScript', 'Git'],
  'MERN Stack Developer': ['MongoDB', 'Express', 'React', 'Node.js', 'JavaScript'],
  'React Developer': ['React', 'JavaScript', 'HTML', 'CSS', 'REST APIs'],
  'Data Scientist': ['Python', 'Statistics', 'Machine Learning', 'Pandas', 'NumPy', 'SQL'],
  'AI Engineer': ['Python', 'Deep Learning', 'TensorFlow', 'PyTorch', 'REST APIs', 'Docker'],
  'Business Analyst': ['Excel', 'SQL', 'Power BI', 'Statistics'],
  'Database Developer': ['SQL', 'MongoDB', 'Python', 'Git'],
  'Software Engineer': ['Java', 'C++', 'Python', 'SQL', 'Git'],
};

const findSkills = (text) => Object.keys(SKILLS).filter((skill) =>
  new RegExp(`(?<![a-z0-9+#])(${SKILLS[skill]})(?![a-z0-9+#])`, 'i').test(text));

function matchRoles(skills) {
  const roles = Object.entries(ROLES)
    .map(([role, needed]) => {
      const have = needed.filter((s) => skills.includes(s));
      return { role, have, missing: needed.filter((s) => !skills.includes(s)), score: Math.round((have.length / needed.length) * 100) };
    })
    .filter((r) => r.have.length >= 2)
    .sort((a, b) => b.score - a.score || b.have.length - a.have.length)
    .slice(0, 4);
  return { skills, roles };
}

const recommend = (text) => matchRoles(findSkills(text));

module.exports = { recommend, matchRoles };
