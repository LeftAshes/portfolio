import styles from './Career.module.css'

export default function Career() {
  return (
    <section className={styles.container}>
      <h1 className={styles.title}>경력사항</h1>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>게임 개발 경력</h2>

        <article className={styles.job}>
          <h3 className={styles.company}>앤유 프로그램팀 선임연구원</h3>
          <p className={styles.period}>2019. 01 ~ 2024. 04 · 5년 4개월</p>
          <ul className={styles.responsibilities}>
            <li>ALS와 Unreal Lyra를 바탕으로 캐릭터 이동 시스템을 구현했습니다.</li>
            <li>점프, 낙하, 슬라이딩, 포복, 구르기, 전력질주 등 특수 모션을 연결했습니다.</li>
            <li>UMG로 캐릭터 정보창, 숙련창, 인벤토리, 네임플레이트를 만들었습니다.</li>
            <li>기획과 아트팀의 요청을 반영하면서 UI와 캐릭터 동작을 수정하고 유지보수했습니다.</li>
            <li>Perforce, Git, JIRA, Confluence를 사용해 작업물을 관리했습니다.</li>
          </ul>
        </article>

        <article className={styles.job}>
          <h3 className={styles.company}>세가 퍼블리싱 코리아 프로그램팀 사원</h3>
          <p className={styles.period}>2014. 10 ~ 2016. 10 · 2년</p>
          <ul className={styles.responsibilities}>
            <li>Adobe Flash와 Autodesk ScaleForm을 사용해 Football Manager Online UI를 개발했습니다.</li>
            <li>선수 정보창, 포지션 설정창, 상점, 구단시설 관리창, 이벤트 배너를 담당했습니다.</li>
            <li>한국 서비스와 중국 서비스 런칭 작업에 참여했습니다.</li>
            <li>Perforce, Git, JIRA, Confluence로 버전과 작업 내역을 관리했습니다.</li>
          </ul>
        </article>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>웹 개발 경력</h2>

        <article className={styles.job}>
          <h3 className={styles.company}>아이스캔디 개발팀 사원</h3>
          <p className={styles.period}>2017. 04 ~ 2019. 01 · 1년 10개월</p>
          <ul className={styles.responsibilities}>
            <li>HTML5, CSS, JavaScript를 사용해 초등 교과서와 E-Book을 개발했습니다.</li>
            <li>기존 콘텐츠를 유지보수하고 고객 요청에 맞춰 기능을 수정했습니다.</li>
            <li>웹 화면과 콘텐츠 동작을 구현하고 배포 전 오류를 확인했습니다.</li>
          </ul>
        </article>
      </section>

      <section className={styles.overseas}>
        <h2 className={styles.sectionTitle}>해외 경험</h2>
        <p className={styles.period}>2016. 04 · 2주</p>
        <p>Football Manager Online 중국 런칭 지원을 위해 DALE사에 출장 근무했습니다.</p>
      </section>
    </section>
  )
}
