import styles from './Skills.module.css'

const skillGroups = [
  {
    title: '게임 개발',
    description: 'Unreal Engine, UMG, Blueprint, C++',
  },
  {
    title: '캐릭터와 모션',
    description: 'ALS, Unreal Lyra, 캐릭터 이동과 특수 모션',
  },
  {
    title: 'UI와 그래픽',
    description: 'Flash, ActionScript, ScaleForm, Photoshop',
  },
  {
    title: '웹 개발',
    description: 'HTML5, CSS, JavaScript',
  },
  {
    title: '협업 도구',
    description: 'Git, Perforce, JIRA, Confluence, SVN',
  },
]

export default function Skills() {
  return (
    <section className={styles.container}>
      <h1 className={styles.title}>기술 스택</h1>

      <div className={styles.grid}>
        {skillGroups.map((skill) => (
          <article key={skill.title} className={styles.card}>
            <h2>{skill.title}</h2>
            <p>{skill.description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
