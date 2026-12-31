import styles from './Projects.module.css'

const gameProjects = [
  {
    name: '벨라토레스 (Velatores) · 앤유',
    description:
      '액션 RPG 프로젝트에서 캐릭터 이동과 특수 모션, 인게임 UI를 개발했습니다. ALS와 Unreal Lyra를 참고해 이동 상태를 구성했고, UMG로 캐릭터 정보창과 인벤토리 같은 화면을 만들었습니다.',
  },
  {
    name: 'Football Manager Online · 세가 퍼블리싱 코리아',
    description:
      '온라인 축구 매니지먼트 게임의 UI를 담당했습니다. Flash와 ScaleForm으로 선수 정보, 포지션 설정, 상점, 구단시설 관리 화면을 만들었고 한국과 중국 런칭 작업에 참여했습니다.',
  },
]

const otherProjects = [
  {
    name: 'E-Book 교과서 개발 · 아이스캔디',
    description:
      'HTML5, CSS, JavaScript를 사용해 초등 교과서 콘텐츠를 개발했습니다. 기존 콘텐츠를 유지보수하고 고객 요청에 따라 화면과 기능을 수정했습니다.',
  },
]

function ProjectList({ projects }) {
  return (
    <ul className={styles.list}>
      {projects.map((project) => (
        <li key={project.name} className={styles.item}>
          <div className={styles.projectVisual} aria-hidden="true">{project.name.slice(0, 2)}</div>
          <h4 className={styles.projectName}>{project.name}</h4>
          <p className={styles.description}>{project.description}</p>
        </li>
      ))}
    </ul>
  )
}

export default function Projects() {
  return (
    <section className={styles.container}>
      <h1 className={styles.title}>참여 프로젝트</h1>

      <h2 className={styles.subtitle}>게임 프로젝트</h2>
      <ProjectList projects={gameProjects} />

      <h2 className={styles.subtitle}>웹 프로젝트</h2>
      <ProjectList projects={otherProjects} />
    </section>
  )
}
